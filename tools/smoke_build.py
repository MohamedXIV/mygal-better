"""Smoke test the freshly built game via local HTTP with external requests blocked."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from subprocess import run
from sys import executable
from threading import Thread
from playwright.sync_api import sync_playwright, expect, TimeoutError as PlaywrightTimeout

ROOT = Path(__file__).resolve().parents[1]
ROOMS = {"apartment_living", "apartment_bedroom", "cafe", "fast_food_diner", "corner_mart"}


def wait_world(page, minutes):
    page.locator("#hud-wait-btn").click()
    page.locator(f'[data-wait="{minutes}"]').click()


def verify_ordinary_digital_day(browser, url):
    page = browser.new_page()
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://**/*", lambda route: route.abort())
    page.goto(url, wait_until="load")
    page.locator("#btn-new-game").click()
    page.evaluate("""() => {
        for (let n=0; n<60 && !document.querySelector('.vn-choice-btn'); n++) window.MYGAL_TEST.advance();
    }""")
    page.locator(".vn-choice-btn").first.click()
    page.evaluate("""() => {
        for (let n=0; n<60 && !document.querySelector('#vn-overlay').classList.contains('hidden'); n++) window.MYGAL_TEST.advance();
    }""")
    expect(page.locator("#vn-overlay")).to_be_hidden()
    wait_world(page, 180)
    wait_world(page, 30)
    page.locator("#hud-phone-btn").click()
    expect(page.locator('[data-sms-presence="roxy"]')).to_contain_text("Busy")
    page.locator('[data-sms-choice="sms.roxy.day"]').click()
    expect(page.locator('[data-sms-phase="roxy"]')).to_have_attribute("data-phase", "waiting")
    pending = page.evaluate("""() => window.MYGAL_TEST.getState().conversations
        .find(c=>c.id==='sms:roxy:catch-up').pending.id""")
    page.locator("#m-close").click()
    page.reload(wait_until="load")
    page.locator("#btn-continue").click()
    assert page.evaluate("""id => window.MYGAL_TEST.getState().conversations
        .some(c=>c.pending?.id===id)""", pending)
    # Use the world Wait action with Phone closed.
    wait_world(page, 180)
    assert page.evaluate("""id => {
        const s=window.MYGAL_TEST.getState();
        return s.phone.unread===1 && s.phone.threads.roxy.filter(m=>m.id===id).length===1;
    }""", pending)
    page.locator("#hud-phone-btn").click()
    page.locator('[data-sms-choice="sms.roxy.share"]').click()
    expect(page.locator('[data-sms-phase="roxy"]')).to_have_attribute("data-phase", "queued")
    wait = page.locator('[data-sms-action="wait"][data-sms-contact="roxy"]')
    wait.click()
    page.locator('[data-sms-choice="sms.roxy.later"]').click()
    wait.click()
    assert page.evaluate("""() => {
        const s=window.MYGAL_TEST.getState();
        return s.conversations.find(c=>c.id==='sms:roxy:catch-up').owner===null &&
            s.relationships.roxy.affection===71 &&
            s.socialMemory.events.filter(e=>e.assertion?.key==='milo.said_working_for_rent').length===1;
    }""")
    page.locator("#m-close").click()
    wait_world(page, 60)
    assert page.evaluate("""() => {
        const s=window.MYGAL_TEST.getState();
        return s.phone.unread===1 && s.phone.threads.luca.filter(m=>m.intentId==='sms.luca.outreach.plan').length===1;
    }""")
    page.locator("#hud-phone-btn").click()
    expect(page.get_by_text("I’m at the café for a bit.", exact=False)).to_be_visible()
    expect(page.locator('[data-sms-choice="sms.luca.share"]')).to_be_visible()
    page.locator("#m-close").click()
    wait_world(page, 60)
    page.evaluate("window.MYGAL_TEST.openComputer()")
    page.locator("#maxos-boot").click()
    page.locator('[data-preply="knock.checkin"]').click()
    page.locator("#knock-wait").click()
    expect(page.locator(".os-knock-msg").filter(has_text="You said you were working for rent")).to_have_count(1)
    assert page.evaluate("""() => {
        const s=window.MYGAL_TEST.getState();
        return !s.maxos.chats.roxy.msgs.some(m=>m.id?.startsWith('sms:')) &&
            !s.socialMemory.beliefs.some(b=>b.observer==='mira' && b.key==='milo.said_working_for_rent') &&
            !Object.hasOwn(s.phone.threads,'lumi');
    }""")
    assert not errors, errors
    page.close()


def verify_reset_opening(browser, url, lang, *, fixture=False, ordinary=False, late=False, viewport=None):
    options = {"viewport": viewport or {"width": 430, "height": 860}, "has_touch": True, "is_mobile": True} if fixture else {}
    page = browser.new_page(**options)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://**/*", lambda route: route.abort())
    page.goto(url, wait_until="load")
    if lang == "ar":
        page.locator("#btn-title-lang").click()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
    page.locator("#btn-new-game").click()
    overlay = page.locator("#vn-overlay")
    choice = page.locator(".vn-choice-btn").first
    illustration = page.locator("#story-illustration")
    skip = page.locator("#story-illustration-skip")
    fixture_label = page.locator("#story-illustration-fixture")
    save_expression = "JSON.parse(localStorage.getItem('mygal_save_v2_auto'))"

    def advance_until(expression):
        page.evaluate("""condition => {
            const ready = new Function('return (' + condition + ')');
            for (let i = 0; i < 60 && !ready(); i++) window.MYGAL_TEST.advance();
            if (!ready()) throw new Error('Opening did not reach: ' + condition);
        }""", expression)

    def finish_scene():
        advance_until("document.querySelector('#vn-overlay').classList.contains('hidden')")

    def walk(key, stop):
        page.keyboard.down(key)
        try:
            page.wait_for_function(stop)
        finally:
            page.keyboard.up(key)

    def check_spoiler(hidden):
        page.locator("#hud-journal-btn").click()
        identity = "لومي فضائية بالغة" if lang == "ar" else "Lumi is an adult extraterrestrial shapeshifter"
        item = page.get_by_text(identity, exact=False)
        expect(item).to_have_count(0 if hidden else 1)
        page.locator("#m-close").click()

    advance_until("document.querySelector('.vn-choice-btn')")
    choice.click()
    finish_scene()
    check_spoiler(True)
    if fixture:
        wait_world(page, 180)
        wait_world(page, 30)
        page.locator("#hud-phone-btn").click()
        page.locator('[data-sms-choice="sms.roxy.day"]').tap()
        expect(page.locator('[data-sms-phase="roxy"]')).to_have_attribute("data-phase", "waiting")
        page.locator("#m-close").tap()
    page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
    expect(overlay).to_be_hidden()
    # Walk out through the existing garden door using the world controls.
    walk("ArrowDown", "window.MYGAL_TEST.getState().world.miloY >= 310")
    walk("ArrowLeft", "window.MYGAL_TEST.getState().world.miloX <= 330")
    page.keyboard.press("KeyE")
    page.wait_for_function("window.MYGAL_TEST.getState().world.room === 'apartment_hall'")
    page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
    expect(overlay).to_be_visible()
    if fixture:
        expect(illustration).to_have_attribute("data-illustration", "rainy-garden")
        expect(fixture_label).to_have_text("صورة اختبار")
        expect(page.locator(".vn-stage")).to_be_hidden()
        assert page.locator("#game-hud").evaluate("(hud) => hud.inert")
        saved = page.evaluate(save_expression)
        assert saved["scene"]["illustration"] == {"seen": ["rainy-garden"], "active": "rainy-garden"}
        pending = next(c["pending"] for c in saved["state"]["conversations"] if c["id"] == "sms:roxy:catch-up")
        assert pending is not None
        page.evaluate("window.MYGAL_TEST.startBeat('inspect_tv')")
        assert page.evaluate(save_expression)["scene"]["ink"] == saved["scene"]["ink"]
        page.reload(wait_until="load")
        page.locator("#btn-continue").click()
        expect(illustration).to_have_attribute("data-illustration", "rainy-garden")
        page.locator("#story-illustration-next").tap()
        expect(illustration).to_be_hidden()
        expect(page.locator("#vn-text")).to_have_text(saved["scene"]["presenter"]["text"])
        resumed = page.evaluate(save_expression)
        assert resumed["scene"]["illustration"]["active"] is None
        assert resumed["state"]["clock"] == saved["state"]["clock"]
        assert next(c["pending"] for c in resumed["state"]["conversations"] if c["id"] == "sms:roxy:catch-up") == pending
    else:
        expect(illustration).to_be_hidden()
    advance_until("document.querySelector('.vn-choice-btn')")
    choice.click()
    finish_scene()
    assert page.evaluate("""() => {
        const s = window.MYGAL_TEST.getState();
        return s.facts.lumi_sheltered && !s.beliefs.milo.knows_alien &&
            s.narrative.lumiArrivalDay === s.clock.day && s.relationships.lumi.affection === 0;
    }""")
    page.reload(wait_until="load")
    page.locator("#btn-continue").click()
    assert page.evaluate("window.MYGAL_TEST.getState().world.room") == "apartment_hall"
    check_spoiler(True)
    page.keyboard.press("KeyE")
    page.wait_for_function("window.MYGAL_TEST.getState().world.room === 'apartment_living'")
    page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
    advance_until("document.querySelector('.vn-choice-btn')")
    choice.click()
    finish_scene()
    page.evaluate("window.MYGAL_TEST.startBeat('a1_4_private_reveal')")
    expect(overlay).to_be_hidden()
    page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
    expect(overlay).to_be_hidden()
    expect(page.locator('[data-mtopic="casual"]')).to_be_visible()
    expect(page.locator('[data-mtopic="heart"]')).to_have_count(0)
    expect(page.locator("#mc-physical")).to_have_count(0)
    expect(page.locator("#mc-gift")).to_have_count(0)
    page.locator("#m-close").click()
    if ordinary:
        sleep_until_morning(page)
        home_room(page, "apartment_living")
        interact(page, "lumi")
    else:
        page.evaluate("""() => {
            const game = window.MYGAL_TEST;
            game.advanceMinutes(24 * 60 - game.getState().clock.minutes + 8 * 60);
            game.interactWithNpc('lumi');
        }""")
    expect(overlay).to_be_visible()
    advance_until("window.MYGAL_TEST.getState().beliefs.milo.knows_alien")
    checkpoint = page.evaluate("JSON.parse(localStorage.getItem('mygal_save_v2_auto'))")
    assert checkpoint["scene"]["ink"]["knotId"] == "a1_4_private_reveal"
    assert all(not checkpoint["state"]["beliefs"][npc]["knows_alien"] for npc in ("mira", "roxy", "luca"))
    if fixture:
        expect(illustration).to_have_attribute("data-illustration", "private-revelation")
        expect(page.locator(".vn-stage")).to_be_visible()
        assert checkpoint["scene"]["illustration"]["active"] == "private-revelation"
    page.reload(wait_until="load")
    page.locator("#btn-continue").click()
    expect(overlay).to_be_visible()
    if fixture:
        expect(illustration).to_have_attribute("data-illustration", "private-revelation")
        expect(skip).to_have_text("تخطّي الصورة")
        skip.tap()
        expect(illustration).to_be_hidden()
        assert page.evaluate(save_expression)["scene"]["illustration"]["active"] is None
        expect(page.locator("#vn-text")).to_have_text(checkpoint["scene"]["presenter"]["text"])
    advance_until("document.querySelector('.vn-choice-btn')")
    choice.click()
    finish_scene()
    check_spoiler(False)
    assert page.evaluate("""() => {
        const s = window.MYGAL_TEST.getState();
        return s.narrative.completedEvents.filter(id => id === 'a1_4_private_reveal').length === 1 &&
            s.clock.act === 2 && s.lumi.state === 'light' && s.beliefs.milo.knows_alien &&
            !Object.hasOwn(s.phone.threads, 'lumi');
    }""")
    if ordinary:
        verify_shared_morning(page, lang, advance_until, finish_scene)
    if late:
        verify_late_game(page, lang, advance_until, finish_scene, start_pilot=lang=="en")
    if fixture:
        # Use the existing Act IV beat with a deliberately corrupt embedded asset.
        page.evaluate("""() => {
            const game = window.MYGAL_TEST;
            game.getState().narrative.completedEvents.push(
                'a2_1_mira_arrival', 'a2_2_mira_lumi_friendship', 'a2_3_luca_visit',
                'a2_4_mira_leaves', 'mira_interlude_1', 'a3_1_roxy_returns',
                'a3_2_same_couch', 'a3_3_fire_in_living_room', 'a3_4_conflicting_claims',
                'mira_interlude_2', 'a3_5_breathing_room'
            );
            game.startBeat('a4_1_definitions_of_love');
        }""")
        page.wait_for_function("""() => {
            const cue = JSON.parse(localStorage.getItem('mygal_save_v2_auto')).scene?.illustration;
            return cue?.seen.includes('act-four') && cue.active === null;
        }""")
        expect(illustration).to_be_hidden()
        finish_scene()
        assert page.evaluate("window.MYGAL_TEST.getState().narrative.completedEvents.includes('a4_1_definitions_of_love')")
    assert not errors, errors
    page.close()


def interact(page, actor):
    page.evaluate("actor => window.MYGAL_TEST.interactWithNpc(actor)", actor)


def home_room(page, room):
    if page.evaluate("window.MYGAL_TEST.getState().world.room") == room:
        return
    page.locator("#hud-travel-btn").click()
    page.locator('[data-node="apartment"]').click()
    page.locator(f'[data-homeroom="{room}"]').click()


def sleep_until_morning(page):
    home_room(page, "apartment_bedroom")
    page.evaluate("window.MYGAL_TEST.interactWithObject('bed')")
    page.locator("#sl-morning").click()
    assert page.evaluate("window.MYGAL_TEST.getState().clock.minutes") == 480


def verify_shared_morning(page, lang, advance_until, finish_scene):
    state = "window.MYGAL_TEST.getState()"
    scene = "JSON.parse(localStorage.getItem('mygal_save_v2_auto')).scene"
    first_choice = page.locator(".vn-choice-btn").first
    overlay = page.locator("#vn-overlay")
    interact(page, "mira")
    advance_until("document.querySelector('.vn-choice-btn')")
    first_choice.click()
    finish_scene()
    wait_world(page, 60)
    assert page.evaluate("window.MYGAL_TEST.readActivity('roxy').activity") == "engaged"
    page.locator("#hud-phone-btn").click()
    page.locator('[data-sms-choice="sms.roxy.day"]').click()
    expect(page.locator('[data-sms-phase="roxy"]')).to_have_attribute("data-phase", "waiting")
    pending = page.evaluate(f"{state}.conversations.find(c=>c.id==='sms:roxy:catch-up').pending.id")
    page.locator("#m-close").click()
    page.reload(wait_until="load")
    page.locator("#btn-continue").click()
    assert page.evaluate(f"{state}.conversations.find(c=>c.id==='sms:roxy:catch-up').pending.id") == pending

    page.locator("#hud-travel-btn").click()
    page.locator('[data-node="park"]').click()
    page.locator("#town-go-btn").click()
    interact(page, "mira")
    expect(overlay).to_be_visible()
    finish_scene()
    assert page.evaluate(f"{state}.narrative.completedEvents.includes('a2_2_mira_lumi_friendship')")
    assert page.evaluate("window.MYGAL_TEST.readActivity('mira').activity") == "photography"
    assert page.evaluate("window.MYGAL_TEST.readActivity('lumi').location") == "apartment_living"
    # Leave the park through the normal map and let the overnight simulation advance.
    page.locator("#hud-travel-btn").click()
    page.locator('[data-node="apartment"]').click()
    page.locator("#town-go-btn").click()
    sleep_until_morning(page)
    delivery = page.evaluate("""id => {
        const s=window.MYGAL_TEST.getState();
        return {messages:s.phone.threads.roxy.filter(m=>m.id===id), unread:s.phone.unread,
            now:(s.clock.day-1)*1440+s.clock.minutes,
            session:s.conversations.find(c=>c.id==='sms:roxy:catch-up')};
    }""", pending)
    assert len(delivery["messages"]) == 1 and delivery["unread"] > 0, delivery
    assert delivery["session"]["history"][-1]["at"] < delivery["now"], delivery
    assert page.evaluate("window.MYGAL_TEST.readActivity('mira').activity") == "visit"
    assert page.evaluate("window.MYGAL_TEST.readActivity('luca').location") == "cafe"
    home_room(page, "apartment_living")
    page.evaluate("window.MYGAL_TEST.interactWithObject('kitchen')")
    page.locator("#k-cook").click()
    page.evaluate("window.MYGAL_TEST.interactWithObject('kitchen')")
    page.locator("#k-tea").click()
    for _ in range(5):
        wait_world(page, 30)
        try:
            expect(overlay).to_be_visible(timeout=400)
            break
        except AssertionError:
            pass
    assert overlay.is_visible(), page.evaluate("""() => {
        const game=window.MYGAL_TEST, s=game.getState();
        return {clock:s.clock, world:s.world, lumi:game.readActivity('lumi'), mira:game.readActivity('mira'),
            facet:s.lumi.state, events:s.narrative.completedEvents,
            ambient:s.conversations.filter(c=>c.channel==='in_person'), storylets:s.storylets};
    }""")
    assert page.evaluate(f"{scene}.ink.knotId") == "storylet_morning_sounds"
    advance_until("document.querySelector('.vn-choice-btn')")
    first_choice.click()
    finish_scene()

    relationships = page.evaluate(f"{state}.relationships")
    interact(page, "lumi")
    page.locator("#mc-ambient").click()
    page.locator('[data-ambient-choice="ambient.compare"]').click()
    expect(page.locator('#ambient-transcript [data-speaker="lumi"]')).to_have_count(2)
    page.locator("#m-close").click()
    group = f"{state}.conversations.find(c=>c.topic==='kettle-sound')"
    assert page.evaluate(f"{group}.paused")
    page.reload(wait_until="load")
    page.locator("#btn-continue").click()
    assert page.evaluate(f"{group}.paused")
    interact(page, "mira")
    page.locator("#mc-ambient").click()
    page.locator('[data-ambient-choice="ambient.finish"]').click()
    assert page.evaluate(f"{group}.owner") is None
    page.locator("#m-close").click()
    wait_world(page, 30)
    expect(overlay).to_be_visible()
    assert page.evaluate(f"{scene}.ink.knotId") == "storylet_shared_kettle"
    advance_until("document.querySelector('.vn-choice-btn')")
    page.reload(wait_until="load")
    page.locator("#btn-continue").click()
    expect(first_choice).to_be_visible()
    first_choice.click()
    finish_scene()
    assert page.evaluate(f"{state}.relationships") == relationships
    assert page.evaluate("""id => {
        const s = window.MYGAL_TEST.getState();
        const conversation = s.conversations.find(c => c.topic === 'kettle-sound');
        const heard = s.socialMemory.events.filter(e=>e.id===conversation.id+':heard');
        return heard.length===1 && [...heard[0].witnesses].sort().join(',')==='lumi,milo,mira' &&
            s.storylets.history.filter(scene=>scene.id==='shared-kettle').length===1 &&
            s.phone.threads.roxy.filter(m=>m.id===id).length===1 &&
            !s.beliefs.mira.knows_alien && !s.beliefs.luca.knows_alien && !s.beliefs.roxy.knows_alien &&
            !Object.hasOwn(s.phone.threads,'lumi') && !s.narrative.completedEvents.includes('a2_3_luca_visit');
    }""", pending)
    print(f"Ordinary day passed ({lang}): deferred SMS, park friendship, witnessed kitchen callback and checkpoints", flush=True)

def travel_to(page, node):
    page.locator("#hud-travel-btn").click()
    page.locator(f'[data-node="{node}"]').click()
    page.locator("#town-go-btn").click()


def verify_late_game(page, lang, advance_until, finish_scene, *, start_pilot):
    state = "window.MYGAL_TEST.getState()"
    overlay = page.locator("#vn-overlay")

    def finish_optional_window():
        # The café break can naturally dispatch as Milo returns from the
        # interlude. Let that optional storylet yield back to town controls.
        if page.evaluate(f"{state}.world.room") != "cafe":
            return
        try:
            page.wait_for_function("""()=> {
                const game=window.MYGAL_TEST;
                const r=game.readActivity('luca');
                return r.activity!=='coffee'||game.getState().storylets.active?.id==='luca-coffee-break'||
                    game.getState().storylets.history.some(h=>h.id==='luca-coffee-break');
            }""", timeout=1500)
        except PlaywrightTimeout:
            return
        if page.evaluate(f"{state}.storylets.active?.id") == "luca-coffee-break":
            advance_until("document.querySelector('.vn-choice-btn')")
            page.locator(".vn-choice-btn").last.click()
            finish_scene()

    def story(actor, knot, selected=0):
        interact(page, actor)
        expect(overlay).to_be_visible()
        assert page.evaluate("JSON.parse(localStorage.getItem('mygal_save_v2_auto')).scene.ink.knotId") == knot
        advance_until("document.querySelector('.vn-choice-btn') || document.querySelector('#vn-overlay').classList.contains('hidden')")
        choices = page.locator(".vn-choice-btn")
        if choices.count():
            choices.nth(selected).click()
            finish_scene()
        assert page.evaluate(f"{state}.narrative.completedEvents.includes('{knot}')") or knot == "a4_2_decision_about_truth"

    travel_to(page, "cafe")
    story("luca", "a2_3_luca_visit", selected=1)
    assert not page.evaluate(f"{state}.beliefs.luca.knows_alien")
    home_room(page, "apartment_living")
    story("mira", "a2_4_mira_leaves")
    assert page.evaluate(f"{state}.world.activePov") == "mira"
    expect(page.locator("#hud-phone-btn")).to_be_disabled()
    expect(page.locator("#phone-badge")).to_be_hidden()
    assert page.locator("#hud-lumi-state").get_attribute("data-state") is None
    story("luca", "mira_interlude_1")
    assert page.evaluate(f"{state}.world.activePov") == "milo"
    finish_optional_window()
    home_room(page, "apartment_living")
    story("roxy", "a3_1_roxy_returns", selected=1)
    story("roxy", "a3_2_same_couch")
    story("lumi", "a3_3_fire_in_living_room")
    story("roxy", "a3_4_conflicting_claims", selected=1)
    assert not page.evaluate(f"{state}.beliefs.roxy.knows_alien")
    assert page.evaluate(f"{state}.world.activePov") == "mira"
    if start_pilot:
        verify_natural_pilot(page)
        home_room(page, "apartment_living")
        page.evaluate("window.MYGAL_TEST.interactWithObject('kitchen')")
        page.locator("#k-cook").click()
        page.evaluate("window.MYGAL_TEST.interactWithObject('kitchen')")
        page.locator("#k-tea").click()
        home_room(page, "apartment_bedroom")
        page.evaluate("window.MYGAL_TEST.interactWithObject('bed')")
        page.locator("#sl-morning").click()
    if page.evaluate(f"{state}.world.room") != "park":
        travel_to(page, "park")
    story("luca", "mira_interlude_2", selected=1)
    assert page.evaluate(f"{state}.world.activePov") == "milo"
    home_room(page, "apartment_living")
    page.evaluate("window.MYGAL_TEST.interactWithObject('kitchen')")
    page.locator("#k-tea").click()
    home_room(page, "apartment_bedroom")
    page.evaluate("window.MYGAL_TEST.interactWithObject('bed')")
    page.locator("#sl-morning").click()
    travel_to(page, "cafe")
    story("roxy", "a3_5_breathing_room")
    assert not page.evaluate(f"{state}.facts.roxy_date_kept")
    home_room(page, "apartment_living")
    story("lumi", "a4_1_definitions_of_love")
    story("roxy", "a4_2_decision_about_truth", selected=2)
    assert page.evaluate(f"{state}.narrative.completedEvents.includes('a4_3_resolution')")
    assert "chosen_family" in page.evaluate("window.MYGAL_TEST.getMeta().unlockedEndings")
    print(f"Fresh-game ending route passed ({lang}): both POV handoffs and Chosen Family", flush=True)


def verify_natural_pilot(page):
    state = "window.MYGAL_TEST.getState()"
    home_room(page, "apartment_hall")
    # Remain away from the living room and let the characters' real schedules
    # run. Record the evening contact and the first morning recovery window.
    def advance_to(day, hour):
        target = (day - 1) * 1440 + hour * 60
        while True:
            now = page.evaluate(f"({state}.clock.day-1)*1440+{state}.clock.minutes")
            left = target - now
            if left < 30:
                break
            wait_world(page, 180 if left >= 180 else 60 if left >= 60 else 30)

    first = page.evaluate(f"{state}.clock.day")
    expected = ['quiet-company', 'n3-space', 'n3-release', 'n3-offer', 'n3-check-in', 'n3-quiet-recall']
    for index, topic in enumerate(expected):
        day = first + index + 1
        if topic == 'n3-space':
            # In the living room, Mira cannot observe or trigger this private pair route.
            home_room(page, "apartment_living")
            advance_to(day, 19)
            home_room(page, "apartment_hall")
        advance_to(day, 20 if topic == 'n3-space' else 10)
        read = page.evaluate(f"{state}.conversations.filter(c=>c.id.startsWith('ambient:roxy-lumi:'))")
        assert any(c["topic"] == topic for c in read), page.evaluate(f"({{clock:{state}.clock, needs:{state}.npcNeeds, conversations:{state}.conversations.filter(c=>c.id.startsWith('ambient:roxy-lumi:')).map(c=>c.topic)}})")
        if topic == 'n3-space':
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            assert page.evaluate(f"{state}.world.activePov") == "mira"
    assert page.evaluate("""() => {
        const s=window.MYGAL_TEST.getState();
        const events=s.socialMemory.events.filter(e=>e.kind==='relationship_exchange');
        return events.length===5 && new Set(events.map(e=>e.id)).size===5 &&
            events.every(e=>[...e.witnesses].sort().join(',')==='lumi,roxy');
    }""")
    print("Act III N3 passed: scheduled offscreen request, recovery, check-in and private witnesses", flush=True)


def verify_mobile_controls(browser, url, viewport, *, lang):
    page = browser.new_page(viewport=viewport, has_touch=True, is_mobile=True, device_scale_factor=1)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.route("https://**/*", lambda route: route.abort())
    page.goto(url, wait_until="load")
    if lang == "ar":
        page.locator("#btn-title-lang").tap()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
    page.locator("#btn-new-game").tap()
    choose = page.locator(".vn-choice-btn").first
    card = page.locator("#vn-text")
    overlay = page.locator("#vn-overlay")
    for _ in range(25):
        if choose.is_visible():
            choose.tap()
        elif overlay.is_visible():
            card.tap()
        else:
            break
    expect(overlay).to_be_hidden()
    page.locator("#hud-phone-btn").tap()
    page.locator('[data-sms-choice="sms.roxy.day"]').tap()
    expect(page.locator('[data-sms-phase="roxy"]')).to_have_attribute("data-phase", "queued")
    page.locator("#m-close").tap()
    page.locator("#hud-travel-btn").tap()
    page.locator('[data-node="apartment"]').tap()
    page.locator('[data-homeroom="apartment_bedroom"]').tap()
    page.evaluate("window.MYGAL_TEST.interactWithObject('pc')")
    expect(page.locator("#maxos-boot")).to_be_visible()
    page.keyboard.press("Escape")
    expect(page.locator("#maxos-overlay")).to_be_hidden()
    expect(page.locator("#modal-backdrop")).to_be_hidden()
    page.evaluate("window.MYGAL_TEST.interactWithObject('pc')")
    page.locator("#maxos-boot").tap()
    page.locator(".maxos-wbtn.cls").first.tap(timeout=4000)
    page.locator("#maxos-start-btn").tap()
    page.locator('[data-smapp="knock"]').tap()
    page.locator("#maxos-start-btn").tap()
    page.locator("#maxos-stand-up").tap()
    expect(page.locator("#maxos-overlay")).to_be_hidden()
    expect(page.locator("#modal-backdrop")).to_be_hidden()
    page.locator("#hud-save-btn").tap()
    page.locator('[data-save="1"]').tap()
    expect(page.locator('[data-load="1"]')).to_be_visible()
    page.reload(wait_until="load")
    page.locator("#btn-title-load").tap()
    page.locator('[data-load="1"]').tap()
    assert page.evaluate("window.MYGAL_TEST.getState().world.room") == "apartment_bedroom"
    assert page.evaluate("""() => {
        const s=window.MYGAL_TEST.getState();
        return s.conversations.some(c=>c.id==='sms:roxy:catch-up' && c.pending);
    }""")
    assert not errors, errors
    print(f"Touch controls passed ({lang} {viewport['width']}×{viewport['height']})", flush=True)
    page.close()


def main():
    output = ROOT / "dist" / "mygal.html"
    assert output.is_file(), "Run npm run build first"
    run([executable, str(ROOT / "tools/build_canvas_html.py"), "--illustration-fixtures"], cwd=ROOT, check=True)
    handler = partial(SimpleHTTPRequestHandler, directory=str(output.parent))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            url = f"http://127.0.0.1:{server.server_port}/mygal.html"
            verify_ordinary_digital_day(browser, url)
            for lang in ("en", "ar"):
                verify_reset_opening(browser, url, lang, ordinary=True, late=True)
            for width, height, lang in ((360,740,"en"), (740,360,"ar")):
                verify_mobile_controls(browser, url, {"width":width,"height":height}, lang=lang)
            fixture_url = f"http://127.0.0.1:{server.server_port}/mygal-illustration-fixture.html"
            verify_reset_opening(browser, fixture_url, "ar", fixture=True)
            verify_reset_opening(browser, fixture_url, "ar", fixture=True, viewport={"width":740,"height":360})
            page = browser.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.route("https://**/*", lambda route: route.abort())
            page.goto(f"http://127.0.0.1:{server.server_port}/mygal.html", wait_until="load")
            page.wait_for_function("window.MYGAL_TEST && document.querySelector('#engine-badge').textContent.includes('inkjs')")
            assert page.evaluate("typeof window.Phaser !== 'undefined' && typeof window.inkjs.Compiler === 'function'")
            assert set(page.evaluate("Object.keys(window.MYGAL_MODULAR.rooms)")) == ROOMS
            assert page.evaluate("typeof window.MYGAL_INK_SOURCES === 'undefined'")
            for lang in ("en", "ar"):
                assert page.evaluate("(lang) => !!new window.inkjs.Story(JSON.stringify(window.MYGAL_INK_COMPILED.stories[lang].story))", lang)
            expect(page.locator("#btn-new-game")).to_be_visible()
            page.locator("#btn-title-lang").click()
            expect(page.locator("html")).to_have_attribute("dir", "rtl")
            page.locator("#btn-title-lang").click()
            expect(page.locator("html")).to_have_attribute("dir", "ltr")
            page.locator("#btn-new-game").click()
            expect(page.locator("#game-hud")).to_be_visible()
            expect(page.locator("canvas").first).to_be_visible()
            assert page.evaluate("!!JSON.parse(localStorage.getItem('mygal_save_v2_auto')).state")
            # Advance synchronously through typewriter lines to the first pending choice.
            page.evaluate("""() => {
                for(let i=0;i<40 && !document.querySelector('.vn-choice-btn');i++) window.MYGAL_TEST.advance();
            }""")
            expect(page.locator(".vn-choice-btn").first).to_be_visible()
            saved = page.evaluate("JSON.parse(localStorage.getItem('mygal_save_v2_auto'))")
            assert len(saved["scene"]["presenter"]["choices"]) == 2
            page.reload(wait_until="load")
            expect(page.locator("#btn-continue")).to_be_visible()
            page.locator("#btn-continue").click()
            expect(page.locator(".vn-choice-btn").first).to_be_visible()
            assert page.evaluate("window.MYGAL_TEST.getState().narrative.backlog.length") == len(saved["state"]["narrative"]["backlog"])
            page.locator(".vn-choice-btn").first.click()
            # Some Ink steps carry tags separately from text. Stop after both relationship effects.
            page.evaluate("""() => {
                for(let i=0;i<20 && window.MYGAL_TEST.getState().relationships.roxy.trust < 64;i++) window.MYGAL_TEST.advance();
            }""")
            after = page.evaluate("JSON.parse(localStorage.getItem('mygal_save_v2_auto'))")
            assert after["state"]["relationships"]["roxy"]["affection"] == 71
            assert after["state"]["relationships"]["roxy"]["trust"] == 64
            assert after["scene"]["presenter"]["choices"] == []
            page.reload(wait_until="load")
            expect(page.locator("#btn-continue")).to_be_visible()
            page.locator("#btn-continue").click()
            expect(page.locator("#vn-overlay")).to_be_visible()
            assert page.evaluate("window.MYGAL_TEST.getState().relationships.roxy.affection") == 71
            assert page.evaluate("window.MYGAL_TEST.getState().narrative.backlog.length") == len(after["state"]["narrative"]["backlog"])
            page.evaluate("""() => {
                for(let i=0;i<60 && !document.querySelector('#vn-overlay').classList.contains('hidden');i++) window.MYGAL_TEST.advance();
            }""")
            expect(page.locator("#vn-overlay")).to_be_hidden()
            finished = page.evaluate("JSON.parse(localStorage.getItem('mygal_save_v2_auto'))")
            assert "scene" not in finished
            assert "a1_1_ordinary_day" in finished["state"]["narrative"]["completedEvents"]
            assert finished["state"]["relationships"]["roxy"]["affection"] == 71
            # Exercise the actual renamed desktop and phone UI.
            page.evaluate("window.MYGAL_TEST.openComputer()")
            expect(page.locator("#maxos-overlay")).to_be_visible()
            page.locator("#maxos-boot").click()
            expect(page.locator(".maxos-win-title").filter(has_text="Knock Messenger")).to_be_visible()
            page.locator("#maxos-start-btn").click()
            expect(page.locator(".maxos-sm-hdr")).to_contain_text("MaxOS")
            expect(page.locator('[data-smapp="horizon"]')).to_contain_text("Horizon")
            expect(page.locator('[data-smapp="postdesk"]')).to_contain_text("PostDesk")
            page.locator('[data-smapp="postdesk"]').click()
            postdesk = page.locator(".maxos-win").filter(has=page.locator(".maxos-win-title").filter(has_text="PostDesk"))
            expect(postdesk).to_be_visible()
            postdesk.locator(".maxos-wbtn.min").click()
            expect(postdesk).to_have_count(0)
            page.locator(".maxos-tbtn").filter(has_text="PostDesk").click()
            expect(postdesk).to_be_visible()
            postdesk.locator(".maxos-wbtn.cls").click()
            expect(postdesk).to_have_count(0)
            expect(page.locator(".maxos-win-title").filter(has_text="Knock Messenger")).to_be_visible()
            assert not page.locator('[data-pbud="lumi"]').count()
            page.locator("#maxos-start-btn").click()
            page.locator("#maxos-stand-up").click()
            expect(page.locator("#maxos-overlay")).to_be_hidden()
            page.evaluate("window.MYGAL_TEST.openComputer()")
            expect(page.locator(".maxos-win-title").filter(has_text="Knock Messenger")).to_be_visible()
            page.locator("#maxos-start-btn").click()
            page.locator('[data-smapp="notepad"]').click()
            note = "A < B &amp; C\nحفظ"
            page.locator("#np-ta").fill(note)
            page.locator("#np-save").click()
            saved_note = page.evaluate("""() => JSON.parse(localStorage.getItem('mygal_save_v2_auto'))
                .state.maxos.vm.fs['C:/Users/Milo/Desktop/rent_note.txt']""")
            assert saved_note == note
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.openComputer()")
            page.locator("#maxos-start-btn").click()
            page.locator('[data-smapp="notepad"]').click()
            expect(page.locator("#np-ta")).to_have_value(note)
            page.locator("#maxos-start-btn").click()
            page.locator("#maxos-shutdown").click()
            expect(page.locator("#maxos-overlay")).to_be_hidden()
            page.evaluate("window.MYGAL_TEST.openComputer()")
            page.locator("#maxos-boot").click()
            expect(page.locator("#np-ta")).to_have_count(0)
            expect(page.locator(".maxos-win-title").filter(has_text="Knock Messenger")).to_be_visible()
            page.locator("#maxos-start-btn").click()
            page.locator("#maxos-stand-up").click()
            page.locator("#hud-phone-btn").click()
            assert not page.locator(".msg-sender").filter(has_text="Lumi").count()
            assert page.evaluate("!Object.hasOwn(window.MYGAL_TEST.getState().phone.threads,'lumi')")
            reply = page.locator('[data-phc="luca"][data-phm="l1"][data-phr="l1_a"]')
            expect(reply).to_have_count(1)
            reply.click()
            expect(reply).to_have_count(0)
            page.locator('[data-phc="mira"][data-phm="m1"][data-phr="m1_a"]').click()
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                return ['l1_r','m1_r'].every(id=>s.conversations.some(c=>c.pending?.id===id))
                    && !s.phone.threads.luca.some(m=>m.id==='l1_r')
                    && !s.phone.threads.mira.some(m=>m.id==='m1_r');
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            events = page.evaluate("""() => window.MYGAL_TEST.getState().socialMemory.events
                .filter(e => e.id === 'phone-reply:l1')""")
            assert len(events) == 1
            assert events[0]["kind"] == "sms_sent"
            assert events[0]["witnesses"] == ["milo"]
            page.evaluate("window.MYGAL_TEST.advanceMinutes(7)")
            page.locator("#hud-phone-btn").click()
            for actor, mid, prefix in [("luca","l1","luca.coffee."),("mira","m1","mira.welcome.")]:
                msg = page.evaluate("""([actor,mid]) => window.MYGAL_TEST.getState().phone.threads[actor].find(m=>m.id===mid+'_r')""", [actor,mid])
                assert msg["intentId"].startswith(prefix)
                expect(page.locator(".msg-bubble").filter(has_text=msg["en"])).to_have_count(1)
            page.locator("#m-close").click()
            # Roxy's first outreach is already due after the ordinary-day scene at breakfast.
            page.locator("#hud-phone-btn").click()
            work_reply = page.locator('[data-phc="roxy"][data-phm="r_init1"][data-phr="ri1_b"]')
            expect(work_reply).to_have_count(1)
            work_reply.click()
            assert page.evaluate("""() => {
                const s = window.MYGAL_TEST.getState();
                return s.conversations.some(c=>c.pending?.id === 'r_init1_r')
                    && !s.phone.threads.roxy.some(m => m.id === 'r_init1_r');
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            expect(work_reply).to_have_count(0)
            page.evaluate("window.MYGAL_TEST.advanceMinutes(5)")
            assert page.evaluate("window.MYGAL_TEST.getState().phone.unread === 1")
            page.locator("#hud-phone-btn").click()
            roxy = page.evaluate("""() => window.MYGAL_TEST.getState().phone.threads.roxy
                .find(m => m.id === 'r_init1_r')""")
            assert roxy["intentId"].startswith("roxy.work.")
            expect(page.locator(".msg-bubble").filter(has_text=roxy["en"])).to_have_count(1)
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            expect(page.locator(".msg-bubble").filter(has_text=roxy["ar"])).to_have_count(1)
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.locator("#hud-phone-btn").click()
            expect(page.locator(".msg-bubble").filter(has_text=roxy["ar"])).to_have_count(1)
            expect(work_reply).to_have_count(0)
            page.locator("#m-close").click()

            def open_knock():
                page.evaluate("window.MYGAL_TEST.openComputer()")
                if page.locator("#maxos-boot").is_visible():
                    page.locator("#maxos-boot").click()
                if not page.locator('[data-pbud="roxy"]').count():
                    page.locator("#maxos-start-btn").click()
                    page.locator('[data-smapp="knock"]').click()
                expect(page.locator('[data-pbud="roxy"]')).to_be_visible()

            open_knock()
            page.locator('[data-preply="knock.checkin"]').click()
            expect(page.locator("#knock-wait")).to_be_visible()
            expect(page.locator("#knock-reply-status")).to_have_attribute("data-phase","waiting")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                window.MYGAL_TEST.advanceMinutes(9*60-s.clock.minutes);
            }""")
            open_knock()
            expect(page.locator("#knock-reply-status")).to_have_attribute("data-phase","composing")
            expect(page.locator(".os-knock-msg").filter(has_text="قلت إنك بتشتغل عشان الإيجار")).to_have_count(0)
            page.locator("#knock-wait").click()
            expect(page.locator(".os-knock-msg").filter(has_text="قلت إنك بتشتغل عشان الإيجار")).to_have_count(1)
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            open_knock()
            expect(page.locator(".os-knock-msg").filter(has_text="You said you were working for rent")).to_have_count(1)
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            open_knock()
            page.locator('[data-preply="knock.bye"]').click()
            page.locator("#knock-wait").click()
            expect(page.locator(".os-knock-msg").filter(has_text="روح خلّص اللي وراك")).to_have_count(1)
            expect(page.locator("#knock-wait")).to_have_count(0)
            assert page.evaluate("""() => {
                const knock=window.MYGAL_TEST.getState().conversations.find(s=>s.channel==='knock');
                return knock.history.length===4 && knock.owner===null;
            }""")
            # The completed session does not lock out a subsequent conversation.
            assert page.locator('[data-preply="knock.checkin"]').count() == 0
            page.locator('[data-preply="knock.day"]').click()
            expect(page.locator('#knock-reply-status')).to_have_attribute('data-phase','composing')
            expect(page.locator('#knock-reply-status')).to_contain_text('روكسي بتكتب رد')
            page.locator("#knock-wait").click()
            expect(page.locator('#knock-reply-status')).to_have_count(0)
            before_social = page.evaluate("window.MYGAL_TEST.getState().npcNeeds.roxy.social")
            page.locator('[data-preply="knock.stay"]').click()
            assert page.evaluate("window.MYGAL_TEST.getState().npcNeeds.roxy.social") == before_social
            page.locator("#knock-wait").click()
            after_social = page.evaluate("window.MYGAL_TEST.getState().npcNeeds.roxy.social")
            # Net recovery includes a small world-time decay once #55 is integrated.
            assert 4.5 <= after_social - before_social <= 5.01
            page.locator('[data-preply="knock.more"]').click()
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.advanceMinutes(5)")
            open_knock()
            assert page.evaluate("""() => {
                const sessions=window.MYGAL_TEST.getState().conversations.filter(s=>s.channel==='knock');
                return sessions.length===2 && sessions[0].history.length===4 &&
                    sessions[1].history.length===6 && sessions.every(s=>s.owner===null)
                    && new Set(sessions.flatMap(s=>s.history.map(t=>t.id))).size===10;
            }""")
            expect(page.locator('[data-preply="knock.day"]')).to_be_visible()
            expect(page.locator("#knock-wait")).to_have_count(0)
            # Presence changes even within a single day. This is Roxy's travel schedule.
            page.evaluate("""() => {
                const now=window.MYGAL_TEST.getState().clock.minutes;
                window.MYGAL_TEST.advanceMinutes(12*60-now);
            }""")
            open_knock()
            expect(page.locator('[data-pbud="roxy"]')).to_contain_text("غير متصلة")
            # Ordinary elapsed time, not a fabricated need fixture, creates the goal.
            # Close the desktop before the available afternoon interval.
            page.locator("#maxos-start-btn").click()
            page.locator("#maxos-stand-up").click()
            expect(page.locator("#maxos-overlay")).to_be_hidden()
            page.evaluate("""() => {
                const now=window.MYGAL_TEST.getState().clock.minutes;
                window.MYGAL_TEST.advanceMinutes(17*60-now);
            }""")
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                const outreach=s.conversations.filter(c=>c.channel==='knock' && c.initialOwner==='roxy');
                return s.npcNeeds.roxy.social<45 && outreach.length===1
                    && outreach[0].history[0].contentId==='knock.roxy.outreach.company'
                    && s.maxos.chats.roxy.unread>0;
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            open_knock()
            expect(page.locator('[data-pbud="roxy"]')).to_contain_text("متاحة")
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                const outreach=s.conversations.filter(c=>c.channel==='knock' && c.initialOwner==='roxy');
                return outreach.length===1 && s.maxos.chats.roxy.msgs.filter(m=>m.id===outreach[0].history[0].id).length===1;
            }""")
            expect(page.locator(".os-knock-msg").filter(has_text="هاي، إنت موجود؟ نفسي في شوية ونس.")).to_have_count(1)
            page.locator('[data-preply="knock.bye"]').click()
            page.locator("#knock-wait").click()
            expect(page.locator('[data-preply="knock.day"]')).to_be_visible()
            # Separate reachability from willingness through a real browser exchange.
            page.evaluate("""() => {
                const key='mygal_save_v2_auto';
                const save=JSON.parse(localStorage.getItem(key));
                save.state.relationships.roxy.suspicion=70;
                localStorage.setItem(key,JSON.stringify(save));
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            open_knock()
            expect(page.locator('[data-pbud="roxy"]')).to_contain_text("متاحة")
            page.locator('[data-preply="knock.day"]').click()
            expect(page.locator('#knock-reply-status')).to_have_attribute('data-phase','composing')
            page.locator("#knock-wait").click()
            assert page.evaluate("""() => {
                const c=window.MYGAL_TEST.getState().conversations.filter(s=>s.channel==='knock').at(-1);
                return c.owner===null && c.history.at(-1).contentId.startsWith('knock.roxy.boundary.space');
            }""")
            expect(page.locator('#knock-reply-status')).to_have_count(0)
            expect(page.locator('[data-pbud="roxy"]')).to_contain_text("متاحة")
            # Verify explicit deferral on a fresh real exchange without a fabricated goodbye.
            page.evaluate("""() => { window.MYGAL_TEST.getState().relationships.roxy.suspicion=15; }""")
            page.locator('[data-preply="knock.day"]').click()
            page.locator("#knock-wait").click()
            expect(page.locator("#knock-defer")).to_be_visible()
            page.locator("#knock-defer").click()
            expect(page.locator("#knock-closure-status")).to_be_visible()
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            open_knock()
            expect(page.locator("#knock-closure-status")).to_be_visible()
            expect(page.locator('[data-preply="knock.day"]')).to_be_visible()
            assert page.evaluate("""() => {
                const c=window.MYGAL_TEST.getState().conversations.filter(s=>s.channel==='knock').at(-1);
                return c.owner===null && c.closure?.reason==='player-deferred' && c.history.length===2;
            }""")
            # Mira uses an independent contextual session and three available minutes.
            page.locator('[data-pbud="mira"]').click()
            expect(page.locator('[data-pbud="mira"]')).to_contain_text("متاحة")
            page.locator('[data-preply="knock.mira.photos"]').click()
            expect(page.locator('#knock-reply-status')).to_have_attribute('data-phase','composing')
            expect(page.locator('#knock-reply-status')).to_contain_text('ميرا بتكتب رد')
            expect(page.locator('#knock-wait')).to_contain_text('3')
            page.locator("#knock-wait").click()
            expect(page.locator('[data-preply="knock.mira.stay"]')).to_be_visible()
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                const c=s.conversations.find(c=>c.channel==='knock' && c.participants.includes('mira'));
                return c.history.length===2 && c.history[1].actor==='mira'
                    && c.history[1].contentId==='knock.mira.photos.reply'
                    && s.maxos.chats.mira.msgs.filter(m=>m.id===c.history[1].id).length===1
                    && !s.maxos.chats.roxy.msgs.some(m=>m.id===c.history[1].id);
            }""")
            page.locator('[data-preply="knock.mira.bye"]').click()
            page.locator("#knock-wait").click()
            # Luca is away at the cafe, unlike the two available contacts.
            page.locator('[data-pbud="luca"]').click()
            expect(page.locator('[data-pbud="luca"]')).to_contain_text("بعيد")
            page.locator('[data-preply="knock.luca.study"]').click()
            expect(page.locator('#knock-reply-status')).to_have_attribute('data-phase','waiting')
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                window.MYGAL_TEST.advanceMinutes(20*60-s.clock.minutes);
            }""")
            open_knock()
            page.locator('[data-pbud="luca"]').click()
            expect(page.locator('[data-pbud="luca"]')).to_contain_text("متاح")
            expect(page.locator('#knock-reply-status')).to_have_attribute('data-phase','composing')
            expect(page.locator('#knock-reply-status')).to_contain_text('لوكا بيكتب رد')
            expect(page.locator('#knock-wait')).to_contain_text('7')
            page.locator("#knock-wait").click()
            expect(page.locator('[data-preply="knock.luca.stay"]')).to_be_visible()
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                const c=s.conversations.find(c=>c.channel==='knock' && c.participants.includes('luca'));
                return c.history.length===2 && c.history[1].contentId==='knock.luca.study.reply'
                    && c.history[1].audience.join(',')==='milo'
                    && s.maxos.chats.luca.msgs.filter(m=>m.id===c.history[1].id).length===1
                    && ['mira','roxy'].every(a=>!s.maxos.chats[a].msgs.some(m=>m.id===c.history[1].id));
            }""")
            page.locator("#knock-defer").click()
            page.locator('[data-pbud="roxy"]').click()
            # Set up the authored post-reunion apartment state without replaying every Ink chapter.
            page.evaluate("""() => {
                const key='mygal_save_v2_auto';
                const save=JSON.parse(localStorage.getItem(key));
                save.state.relationships.roxy.suspicion=15;
                Object.assign(save.state.facts,{lumi_sheltered:true,roxy_returned:true,mira_visiting:false});
                Object.assign(save.state.world,{room:'apartment_living',activePov:'milo'});
                save.state.clock.minutes=17*60; // Both Roxy and Lumi are physically present during the evening visit.
                save.state.narrative.completedEvents=[
                    'a1_1_ordinary_day','a1_2_lumi_arrival','a1_3_house_rules','a1_4_private_reveal','a2_1_mira_arrival',
                    'a2_2_mira_lumi_friendship','a2_3_luca_visit','a2_4_mira_leaves','mira_interlude_1',
                    'a3_1_roxy_returns','a3_2_same_couch','a3_3_fire_in_living_room','a3_4_conflicting_claims'
                ];
                localStorage.setItem(key,JSON.stringify(save));
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.interactWithNpc('roxy')")
            page.locator("#mc-group").click()
            expect(page.locator("#group-transcript [data-speaker=roxy]")).to_have_count(1)
            expect(page.locator("#group-transcript [data-speaker=lumi]")).to_contain_text("وقت الغروب")
            expect(page.locator("#group-transcript")).not_to_contain_text("الإيجار")
            page.locator("#m-close").click()
            assert page.evaluate("window.MYGAL_TEST.getState().conversations.find(s=>s.channel==='in_person').paused")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
            page.locator("#mc-group").click()
            expect(page.locator("#group-transcript p")).to_have_count(2)
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            expect(page.locator("#group-transcript [data-speaker=lumi]")).to_contain_text("at dusk")
            page.locator('[data-group-choice="group.silent"]').click()
            expect(page.locator("#group-transcript")).to_contain_text("Milo keeps listening.")
            expect(page.locator("#group-transcript")).to_contain_text("We can just sit for a minute.")
            expect(page.locator("#group-choices button")).to_have_count(0)
            comfort = page.evaluate("window.MYGAL_TEST.getState().relationships.lumi.comfort")
            page.evaluate("""() => {
                const {clock}=window.MYGAL_TEST.getState();
                window.MYGAL_TEST.advanceMinutes(5);
            }""")
            expect(page.locator("#vn-overlay")).to_be_hidden()
            page.locator("#m-close").click()
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                return s.storylets.active?.knot === 'storylet_dusk_window';
            }"""), page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                return {clock:s.clock,facet:s.lumi.state,world:s.world,facts:s.facts,storylets:s.storylets,
                    group:s.conversations.find(x=>x.channel==='in_person')};
            }""")
            expect(page.locator("#vn-overlay")).to_be_visible()
            page.evaluate("""() => {
                for(let i=0;i<24&&!document.querySelector('.vn-choice-btn');i++) window.MYGAL_TEST.advance();
            }""")
            expect(page.locator(".vn-choice-btn").first).to_contain_text("Stay and watch with Lumi")
            page.locator(".vn-choice-btn").first.click()
            page.evaluate("""() => {
                const game=window.MYGAL_TEST, start=game.getState().relationships.lumi.comfort;
                for(let i=0;i<24&&game.getState().relationships.lumi.comfort===start;i++) game.advance();
            }""")
            assert page.evaluate("window.MYGAL_TEST.getState().relationships.lumi.comfort") == comfort + 2
            assert page.evaluate("JSON.parse(localStorage.getItem('mygal_save_v2_auto')).scene.ink.knotId") == "storylet_dusk_window"
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            expect(page.locator("#vn-overlay")).to_be_visible()
            page.evaluate("""() => {
                for(let i=0;i<24&&!document.querySelector('#vn-overlay').classList.contains('hidden');i++) window.MYGAL_TEST.advance();
            }""")
            expect(page.locator("#vn-overlay")).to_be_hidden()
            assert page.evaluate("window.MYGAL_TEST.getState().relationships.lumi.comfort") == comfort + 2
            assert page.evaluate("window.MYGAL_TEST.getState().storylets.history.filter(s=>s.id==='dusk-window').length") == 1
            page.evaluate("window.MYGAL_TEST.advanceMinutes(10)")
            expect(page.locator("#vn-overlay")).to_be_hidden()
            # Verify the autonomous NPC exchange through the real chat UI,
            # without altering the earlier group/storylet acceptance scenario.
            page.evaluate("""() => {
                const key='mygal_save_v2_auto', save=JSON.parse(localStorage.getItem(key));
                save.state.clock.minutes=18*60;
                Object.assign(save.state.facts,{lumi_sheltered:true,roxy_returned:true,mira_visiting:false});
                Object.assign(save.state.world,{room:'apartment_living',activePov:'milo'});
                save.state.npcNeeds.roxy={energy:80,hunger:80,social:20,curiosity:70};
                save.state.npcNeeds.lumi={energy:80,hunger:80,social:20,curiosity:70};
                save.state.lumiActivityPlan=null;
                // Reset both halves of the synthetic fixture, not production history.
                // A previous ambient exchange may already have committed its event.
                save.state.conversations=save.state.conversations.filter(c=>!c.id.startsWith('ambient:')&&c.owner===null);
                const removed=new Set(save.state.socialMemory.events.filter(e=>e.kind==='ambient_conversation').map(e=>e.id));
                save.state.socialMemory.events=save.state.socialMemory.events.filter(e=>!removed.has(e.id));
                save.state.socialMemory.beliefs=save.state.socialMemory.beliefs.filter(b=>!removed.has(b.eventId));
                save.scene=null;
                localStorage.setItem(key,JSON.stringify(save));
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.advanceMinutes(1)")
            assert page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                const c=s.conversations.find(c=>c.id.startsWith('ambient:roxy-lumi:'));
                return c?.history.length===2 && c.participants.includes('milo') && c.topic==='quiet-company';
            }"""), page.evaluate("""() => {
                const s=window.MYGAL_TEST.getState();
                return {clock:s.clock,world:s.world,facts:s.facts,needs:s.npcNeeds,plans:s.npcActivityPlans,
                    completed:s.narrative.completedEvents,conversations:s.conversations.map(c=>({id:c.id,owner:c.owner})),
                    ambientEvents:s.socialMemory.events.filter(e=>e.kind==='ambient_conversation'),
                    activeStorylet:s.storylets.active,vnHidden:document.querySelector('#vn-overlay').classList.contains('hidden')};
            }""")
            page.evaluate("window.MYGAL_TEST.interactWithNpc('roxy')")
            page.locator("#mc-ambient").click()
            expect(page.locator("#ambient-transcript [data-speaker=roxy]")).to_have_count(1)
            expect(page.locator("#ambient-transcript [data-speaker=lumi]")).to_have_count(1)
            expect(page.locator("#ambient-transcript [data-speaker=milo]")).to_have_count(0)
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            expect(page.locator("#ambient-transcript [data-speaker=roxy]")).to_contain_text("بتحبي")
            page.locator('[data-ambient-choice="ambient.comment"]').click()
            expect(page.locator("#ambient-transcript [data-speaker=milo]")).to_have_count(1)
            expect(page.locator("#ambient-transcript [data-speaker=lumi][data-addressee=roxy]")).to_have_count(2)
            expect(page.locator("#ambient-choices button")).to_have_count(0)
            page.locator("#m-close").click()
            # Independent synthetic trio fixture: keep story flags explicit,
            # reset both session and memory records and leave authored schedule intact.
            page.evaluate("""() => {
                const key='mygal_save_v2_auto', save=JSON.parse(localStorage.getItem(key));
                save.state.clock.minutes=18*60;
                Object.assign(save.state.facts,{lumi_sheltered:true,roxy_returned:true,mira_visiting:true,mira_voluntarily_left:false});
                Object.assign(save.state.world,{room:'apartment_living',activePov:'milo'});
                for(const actor of ['mira','roxy','lumi'])
                    save.state.npcNeeds[actor]={energy:80,hunger:80,social:actor==='mira'?10:80,curiosity:80};
                save.state.lumiActivityPlan=null;
                save.state.conversations=save.state.conversations.filter(c=>!c.id.startsWith('ambient:')&&!c.id.startsWith('followup:ambient:')&&c.owner===null);
                const removed=new Set(save.state.socialMemory.events.filter(e=>['ambient_conversation','ambient_followup'].includes(e.kind)).map(e=>e.id));
                save.state.socialMemory.events=save.state.socialMemory.events.filter(e=>!removed.has(e.id));
                save.state.socialMemory.beliefs=save.state.socialMemory.beliefs.filter(b=>!removed.has(b.eventId));
                save.scene=null;
                localStorage.setItem(key,JSON.stringify(save));
            }""")
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.advanceMinutes(1)")
            page.evaluate("window.MYGAL_TEST.interactWithNpc('roxy')")
            page.locator("#mc-ambient").click()
            expect(page.locator("#ambient-transcript p")).to_have_count(3)
            page.locator('[data-ambient-choice="ambient.ask.lumi"]').click()
            expect(page.locator("#ambient-transcript p")).to_have_count(6)
            expect(page.locator("#ambient-transcript [data-speaker=milo][data-addressee=lumi]")).to_have_count(1)
            expect(page.locator("#ambient-transcript [data-speaker=mira][data-addressee=lumi]")).to_have_count(1)
            expect(page.locator("#ambient-choices button")).to_have_count(0)
            page.locator("#m-close").click()
            # Independent Act II fixture from the earlier real-game save. Only
            # setup is synthetic: all conversation actions use actual UI buttons.
            page.evaluate("""save => {
                const s=save.state;
                s.narrative.completedEvents=['a1_1_ordinary_day','a1_2_lumi_arrival','a1_3_house_rules','a1_4_private_reveal',
                    'a2_1_mira_arrival','a2_2_mira_lumi_friendship'];
                s.beliefs.milo.knows_alien=true;
                Object.assign(s.facts,{lumi_sheltered:true,mira_visiting:true,mira_voluntarily_left:false,roxy_returned:false});
                Object.assign(s.clock,{act:2,minutes:13*60,period:'afternoon'});
                Object.assign(s.world,{room:'apartment_living',activePov:'milo'});
                Object.assign(s.lumi,{state:'light',restraint:80,stability:80});
                s.npcNeeds.lumi={energy:80,hunger:40,social:80,curiosity:80};
                s.lumiActivityPlan=null;s.npcActivityPlans={};
                s.storylets={queue:[],history:[],active:null};
                delete save.scene;
                localStorage.setItem('mygal_save_v2_auto',JSON.stringify(save));
            }""", finished)
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            expect(page.locator("#vn-overlay")).to_be_hidden()
            if page.locator("html").get_attribute("lang") == "ar":
                page.evaluate("window.MYGAL_TEST.toggleLang()")
            page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
            page.locator("#mc-physical").click()
            expect(page.locator("#lumi-physical-transcript p")).to_have_count(1)
            expect(page.locator("#lumi-physical-transcript")).to_contain_text("first meal breakfast")
            rel_before = page.evaluate("window.MYGAL_TEST.getState().relationships.lumi")
            page.locator('[data-physical-choice="physical.lumi.answer"]').click()
            expect(page.locator("#lumi-physical-transcript p")).to_have_count(3)
            expect(page.locator('[data-physical-choice="physical.lumi.answer"]')).to_have_count(0)
            assert page.evaluate("window.MYGAL_TEST.getState().relationships.lumi") == rel_before
            first_id = page.evaluate("""() => window.MYGAL_TEST.getState().conversations.find(c=>c.id.startsWith('physical:lumi:')).id""")
            page.locator("#m-close").click()
            assert page.evaluate("""id => {
                const s=JSON.parse(localStorage.getItem('mygal_save_v2_auto')).state;
                const c=s.conversations.find(c=>c.id===id);
                return c.paused&&c.history.length===3&&c.owner==='milo';
            }""", first_id)
            page.reload(wait_until="load")
            page.locator("#btn-continue").click()
            page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
            expect(page.locator("#mc-physical")).to_contain_text("Continue conversation")
            page.locator("#mc-physical").click()
            expect(page.locator("#lumi-physical-transcript p")).to_have_count(3)
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            expect(page.locator("html")).to_have_attribute("dir", "rtl")
            expect(page.locator("#lumi-physical-transcript [data-speaker=milo]")).to_contain_text("عادة مش قانون")
            page.locator('[data-physical-choice="physical.lumi.bye"]').click()
            expect(page.locator("#lumi-physical-transcript p")).to_have_count(5)
            expect(page.locator("#lumi-physical-choices button")).to_have_count(0)
            page.locator("#m-close").click()
            assert page.evaluate("""id => {
                const s=window.MYGAL_TEST.getState();
                const c=s.conversations.find(c=>c.id===id), events=s.socialMemory.events.filter(e=>e.kind==='physical_explanation');
                return c.owner===null&&c.history.length===5&&events.length===1&&events[0].id===id+':answer'&&
                    events[0].witnesses.length===2&&['milo','lumi'].every(a=>events[0].witnesses.includes(a))&&
                    s.socialMemory.beliefs.filter(b=>b.eventId===events[0].id).length===2;
            }""", first_id)
            page.evaluate("window.MYGAL_TEST.advanceMinutes(61)")
            page.evaluate("window.MYGAL_TEST.interactWithNpc('lumi')")
            page.locator("#mc-physical").click()
            expect(page.locator("#lumi-physical-transcript p")).to_have_count(1)
            expect(page.locator('[data-physical-choice="physical.lumi.recall.answer"]')).to_be_visible()
            page.evaluate("window.MYGAL_TEST.toggleLang()")
            expect(page.locator("#lumi-physical-transcript")).to_contain_text("routine, not a rule")
            page.locator('[data-physical-choice="physical.lumi.recall.answer"]').click()
            expect(page.locator("#lumi-physical-transcript p")).to_have_count(3)
            page.locator('[data-physical-choice="physical.lumi.bye"]').click()
            page.locator("#m-close").click()
            assert page.evaluate("""id => {
                const s=window.MYGAL_TEST.getState(), sessions=s.conversations.filter(c=>c.id.startsWith('physical:lumi:'));
                return sessions.length===2&&sessions[0].id===id&&sessions[1].id!==id&&sessions.every(c=>c.owner===null)&&
                    sessions[1].history[0].contentId==='physical.lumi.breakfast.recall-open.light'&&
                    s.socialMemory.events.filter(e=>e.kind==='physical_explanation').length===1;
            }""", first_id)
            assert not errors, errors
            broken = browser.new_page()
            broken.route("https://**/*", lambda route: route.abort())
            broken.add_init_script("Object.defineProperty(window, 'MYGAL_INK_COMPILED', {get: () => undefined, set: () => {}})")
            broken.goto(f"http://127.0.0.1:{server.server_port}/mygal.html", wait_until="load")
            expect(broken.locator("#engine-badge")).to_contain_text("Narrative unavailable")
            expect(broken.locator("#btn-new-game")).to_be_disabled()
            broken.close()
            lab = browser.new_page()
            lab.route("http://**/*", lambda route: route.abort())
            lab.route("https://**/*", lambda route: route.abort())
            lab.add_init_script("""for (const name of ['localStorage','sessionStorage']) {
                Object.defineProperty(window,name,{get:()=>{throw Error('Lab accessed game storage');}});
            }""")
            lab.goto((ROOT / "dist" / "dialogue-lab.html").as_uri(), wait_until="load")
            expect(lab.locator("#status")).to_contain_text("Replay complete")
            lab.locator('select[name="groupFacet"]').select_option("fire")
            expect(lab.locator("#status")).to_contain_text("Replay complete")
            lab.locator("details summary").click()
            expect(lab.locator("details")).to_contain_text("I’m not asking the sun to wait for you.")
            lab.locator('select[name="groupFacet"]').select_option("light")
            expect(lab.locator("#timeline [data-event='storylet.complete']")).to_have_count(1)
            expect(lab.locator("#ink-preview [lang='ar']")).to_contain_text("آخر خيط نور")
            expect(lab.locator("#observer-memory")).not_to_contain_text("milo.said_working_for_rent")
            lab.locator('[name="observer"]').select_option("roxy")
            expect(lab.locator("#observer-memory")).to_contain_text("milo.said_working_for_rent")
            lab.locator('[name="mode"]').select_option("recall")
            expect(lab.locator("#candidates")).to_contain_text("knock.roxy.work")
            lab.locator('[name="evidence"]').select_option("unread")
            expect(lab.locator("#candidates")).to_contain_text("knowledge")
            lab.locator('[name="facet"]').select_option("fire")
            expect(lab.locator("#ink-preview")).to_contain_text("Blocked: prerequisite")
            lab.close()
            browser.close()
        print("Browser smoke passed: ordinary-day background SMS, pending reload, autonomous café outreach and scoped Knock recall, fullscreen illustration and dialogue overlay, touch controls, illustration reload and corrupt-asset fallback, rainy garden encounter, first-day privacy, later revelation and reload, bundled runtimes, five modular rooms, EN/AR precompiled stories, title, RTL, new game, canvas, choice/line reload, effect non-replay, completed-scene save, MaxOS/Knock/PostDesk desktop, bilingual Roxy SMS sent after pending save/reload with Phone closed, SMS to two-turn Knock with a private claim, no Lumi phone contact, paused and resumed apartment group conversation, eligible dusk Ink storylet with saved effect, witnessed pair/trio ambient dialogue, Lumi physical answer/pause/reload/recall in EN/AR, standalone offline Dialogue Lab controls")
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
