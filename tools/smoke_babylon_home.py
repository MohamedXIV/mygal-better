"""Exercise the opt-in live floor via the ordinary game UI and browser input."""
from argparse import ArgumentParser
from pathlib import Path

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import expect, sync_playwright

from smoke_build import ROOT, wait_world

STATE = "MYGAL_TEST.getState()"
FLOOR = "MYGAL_HOME_FLOOR.inspect()"


def walk_to(page, x, depth, *, touch=False):
    canvas = page.locator("canvas")
    screen = page.evaluate("([x, depth]) => MYGAL_HOME_FLOOR.project(x, depth)", [x, depth])
    rect = canvas.bounding_box()
    point = rect["x"] + screen["u"] * rect["width"], rect["y"] + screen["v"] * rect["height"]
    if touch:
        page.touchscreen.tap(*point)
    else:
        page.mouse.click(*point)
    page.wait_for_function(
        f"([x, depth]) => Math.hypot({FLOOR}.point.x-x, {FLOOR}.point.depth-depth) < .18",
        arg=[x, depth],
    )


def start_game(page, url, ar=False):
    page.goto(url, wait_until="load")
    if ar:
        page.locator("#btn-title-lang").click()
        expect(page.locator("html")).to_have_attribute("dir", "rtl")
    expect(page.locator("#engine-badge")).to_contain_text("Babylon.js")
    page.locator("#btn-new-game").click()
    page.evaluate("""() => {
        for (let i=0;i<60&&!document.querySelector('.vn-choice-btn');i++) MYGAL_TEST.advance();
    }""")
    page.locator(".vn-choice-btn").first.click()
    page.evaluate("""() => {
        for (let i=0;i<60&&!document.querySelector('#vn-overlay').classList.contains('hidden');i++) MYGAL_TEST.advance();
    }""")
    expect(page.locator("#vn-overlay")).to_be_hidden()
    page.wait_for_function(f"{FLOOR}.zone === 'living'")
    assert page.locator("canvas").evaluate("c => !!c.getContext('webgl2') && !window.Phaser")


def capture(page, path):
    page.locator("canvas").screenshot(path=path)
    return Image.open(path).convert("RGB")


def pixel_difference(first, second):
    return max(ImageStat.Stat(ImageChops.difference(first, second)).mean)


def desktop(browser, url, evidence, has_bake, has_model):
    page = browser.new_page(viewport={"width": 940, "height": 720}, offline=True)
    errors, requests = [], []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("request", lambda req: requests.append(req.url) if req.url.startswith(("http:", "https:")) else None)
    start_game(page, url)

    if has_model:
        page.wait_for_function(f"{FLOOR}.usingModel && {FLOOR}.model === 'ready'")
    if has_bake:
        page.wait_for_function(f"{FLOOR}.baked")
    print("Initial live room", page.evaluate(FLOOR), flush=True)
    morning = capture(page, evidence / "mygal-home-morning.png")
    walk_to(page, .95, 2.22)
    walk_to(page, 2.34, 1.22)
    assert page.evaluate(f"{FLOOR}.zone") == "kitchenette"
    expect(page.locator("#interact-pill")).to_contain_text("Kitchen & Fridge")
    page.keyboard.press("KeyE")
    expect(page.locator("#modal-backdrop")).to_be_visible()
    expect(page.locator("#modal-panel")).to_contain_text("Kitchen")
    before = page.evaluate(f"{STATE}.world.miloX")
    page.keyboard.down("ArrowRight")
    page.wait_for_timeout(200)
    page.keyboard.up("ArrowRight")
    assert page.evaluate(f"{STATE}.world.miloX") == before
    page.locator("#m-close").click()
    walk_to(page, 2.64, 1.63)
    page.keyboard.down("ArrowRight")
    try:
        page.wait_for_timeout(500)
    finally:
        page.keyboard.up("ArrowRight")
    assert page.evaluate(f"{FLOOR}.point.x") < 2.83, "Player crossed the solid counter"

    walk_to(page, 1.11, .89)
    expect(page.locator("#interact-pill")).to_contain_text("Toggle Floor Lamp")
    minutes = page.evaluate(f"{STATE}.clock.minutes")
    for size in (180, 60, 30):
        while (count := 1080 - minutes) >= size:
            wait_world(page, size)
            minutes = page.evaluate(f"{STATE}.clock.minutes")
    assert 1050 < minutes <= 1080
    page.wait_for_function(f"{FLOOR}.clock === {minutes}")
    dusk = capture(page, evidence / "mygal-home-dusk.png")
    assert pixel_difference(morning, dusk) > 2

    wait_world(page, 180)
    page.wait_for_function(f"{FLOOR}.sun === 0 && {FLOOR}.lamp")
    lamp = capture(page, evidence / "mygal-home-night.png")
    page.keyboard.press("KeyE")
    page.wait_for_function(f"{FLOOR}.lamp === false")
    dark = capture(page, evidence / "mygal-home-night-lamp-off.png")
    assert pixel_difference(lamp, dark) > .4
    snapshot = page.evaluate(f"({{...{STATE}.clock, ...{STATE}.world}})")
    page.locator("#hud-save-btn").click()
    page.locator('[data-save="1"]').click()
    page.reload(wait_until="load")
    page.locator("#btn-title-load").click()
    page.locator('[data-load="1"]').click()
    page.wait_for_function(f"{FLOOR}.clock === {snapshot['minutes']} && {FLOOR}.lamp === false")
    assert page.evaluate(f"({{...{STATE}.clock, ...{STATE}.world}})") == snapshot
    walk_to(page, 0, 4.24)
    expect(page.locator("#interact-pill")).to_contain_text("Front Garden")
    page.keyboard.press("KeyE")
    page.wait_for_function(f"{STATE}.world.room === 'apartment_hall'")
    page.wait_for_function("document.querySelector('canvas').width === 640")
    expect(page.locator("#interact-pill")).to_contain_text("Living Room")
    page.keyboard.press("KeyE")
    page.wait_for_function(f"{STATE}.world.room === 'apartment_living' && {FLOOR}.point.depth > 4.1")
    page.wait_for_function("document.querySelector('canvas').width === 480")
    assert not errors and not requests, (errors, requests)
    page.close()


def mobile(browser, url, evidence):
    page = browser.new_page(viewport={"width": 430, "height": 820}, has_touch=True, is_mobile=True, offline=True)
    start_game(page, url, ar=True)
    page.locator("#hud-menu-btn").tap()
    page.locator("#set-floor-quality").select_option("low")
    page.locator("#m-close").tap()
    page.wait_for_function(f"{FLOOR}.shadow === 0")
    assert page.locator("canvas").evaluate("c => [c.width, c.height]") == [320, 180]
    walk_to(page, 2.34, 1.22, touch=True)
    expect(page.locator("#interact-pill")).to_contain_text("المطبخ")
    capture(page, evidence / "mygal-home-ar-mobile.png")
    page.locator("#interact-pill").tap()
    expect(page.locator("#modal-backdrop")).to_be_visible()
    page.close()


def main():
    parser = ArgumentParser()
    parser.add_argument("--evidence-dir", type=Path, default=ROOT / "dist" / "babylon-home-evidence")
    parser.add_argument("--baked", action="store_true")
    parser.add_argument("--vroid", action="store_true")
    args = parser.parse_args()
    args.evidence_dir.mkdir(parents=True, exist_ok=True)
    url = (ROOT / "dist" / "mygal-babylon-home.html").resolve(strict=True).as_uri()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--enable-unsafe-swiftshader"])
        desktop(browser, url, args.evidence_dir, args.baked, args.vroid)
        mobile(browser, url, args.evidence_dir)
    print("Babylon live home smoke passed", flush=True)


if __name__ == "__main__":
    main()
