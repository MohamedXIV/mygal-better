"""Verify rendered Babylon frames and real gameplay in the isolated HTML builds."""
from argparse import ArgumentParser
from io import BytesIO
from pathlib import Path

from PIL import Image, ImageChops, ImageStat
from playwright.sync_api import expect, sync_playwright

from smoke_build import ROOT, verify_mobile_controls, verify_ordinary_digital_day, verify_reset_opening


def renderer(page):
    backend = page.locator("canvas").evaluate("""canvas => {
        const gl = canvas.getContext('webgl2');
        const debug = gl?.getExtension('WEBGL_debug_renderer_info');
        return {webgl2: !!gl, phaser: !!window.Phaser,
            device: debug ? gl.getParameter(debug.UNMASKED_RENDERER_WEBGL) : null};
    }""")
    assert backend["webgl2"] and not backend["phaser"], backend
    return backend


def capture(canvas, path):
    return Image.open(BytesIO(canvas.screenshot(path=path))).convert("RGB")


def verify_live_room(browser, url, evidence):
    page = browser.new_page(viewport={"width": 850, "height": 780}, offline=True)
    errors = []
    page.on("pageerror", lambda error: errors.append(str(error)))
    page.on("console", lambda message: errors.append(message.text) if message.type == "error" else None)
    page.goto(url, wait_until="load")
    canvas = page.locator("#stage")
    inspect = "window.MYGAL_BABYLON_LAB.inspect()"
    expect(page.locator("#stats")).to_contain_text("draw calls")
    assert page.locator("#error").inner_text() == ""
    print("Room renderer:", renderer(page), flush=True)
    page.locator("#lamp").uncheck()
    page.wait_for_timeout(450)
    enclosed = capture(canvas, evidence / "babylon-day.png")
    assert page.evaluate(f"{inspect}.blockers")
    page.locator("#roof").uncheck()
    page.wait_for_timeout(450)
    open_sky = capture(canvas, evidence / "babylon-roof-disabled.png")
    assert not page.evaluate(f"{inspect}.blockers")
    assert max(ImageStat.Stat(ImageChops.difference(enclosed, open_sky)).mean) > 0.5, "Hidden casters must affect the rendered frame"
    page.locator("#roof").check()
    page.locator("#night").check()
    page.wait_for_timeout(400)
    night = capture(canvas, evidence / "babylon-night.png")
    page.locator("#lamp").check()
    page.wait_for_timeout(400)
    lamp = capture(canvas, evidence / "babylon-night-lamp.png")
    assert max(ImageStat.Stat(ImageChops.difference(night, lamp)).mean) > 1, "The indoor lamp must change the rendered frame"
    page.locator("#night").uncheck()

    # Walk into the sightline behind the real TV. Movement uses the imported
    # colliders and changes the directional frame, with no pose injected.
    canvas.click()
    for key, ready in [("KeyW", f"{inspect}.y < 2.92"), ("KeyD", f"{inspect}.x > -0.55")]:
        page.keyboard.down(key)
        try:
            page.wait_for_function(ready)
        finally:
            page.keyboard.up(key)
    assert 8 <= page.evaluate(f"{inspect}.frame") < 12
    capture(canvas, evidence / "babylon-tv-occlusion.png")

    for tier, dimensions, shadow in [("low", [320, 180], 0), ("balanced", [480, 270], 512), ("high", [640, 360], 1024)]:
        page.locator("#quality").select_option(tier)
        assert canvas.evaluate("(el) => [el.width, el.height]") == dimensions
        assert page.evaluate(f"{inspect}.shadowSize") == shadow
        page.wait_for_timeout(1000)
        timing = page.evaluate("""() => new Promise(resolve => {
            const intervals = [];
            let first, last;
            function frame(now) {
                if (last !== undefined) intervals.push(now - last);
                first ??= now;
                last = now;
                if (now - first < 4000) return requestAnimationFrame(frame);
                intervals.sort((a,b) => a-b);
                const p95 = intervals[Math.floor((intervals.length-1)*0.95)];
                resolve({frames: intervals.length, fps: intervals.length*1000/(now-first),
                    p95, drawCalls: window.MYGAL_BABYLON_LAB.inspect().drawCalls});
            }
            requestAnimationFrame(frame);
        })""")
        print(f"{tier} stationary room, 4 s sample: {timing}", flush=True)
        if tier == "low":
            capture(canvas, evidence / "babylon-low.png")
    assert not errors, errors
    page.close()


def verify_rendered_game(browser, url, evidence):
    page = browser.new_page(viewport={"width": 360, "height": 740}, has_touch=True, is_mobile=True, offline=True)
    page.goto(url, wait_until="load")
    expect(page.locator("#engine-badge")).to_contain_text("Babylon.js")
    print("Compatibility renderer:", renderer(page), flush=True)
    page.locator("#btn-new-game").tap()
    page.evaluate("""() => {
        for (let i=0;i<60&&!document.querySelector('.vn-choice-btn');i++) window.MYGAL_TEST.advance();
    }""")
    page.locator(".vn-choice-btn").first.tap()
    page.evaluate("""() => {
        for (let i=0;i<60&&!document.querySelector('#vn-overlay').classList.contains('hidden');i++) window.MYGAL_TEST.advance();
    }""")
    expect(page.locator("#vn-overlay")).to_be_hidden()
    canvas = page.locator("canvas")
    page.wait_for_timeout(300)
    frame = capture(canvas, evidence / "babylon-game-touch.png")
    lower_half = frame.crop((0, frame.height // 2, frame.width, frame.height))
    assert sum(ImageStat.Stat(lower_half).mean) / 3 > 70, "Compatibility scene must draw the baked room"
    box = canvas.bounding_box()
    page.touchscreen.tap(box["x"] + box["width"] * 372 / 640, box["y"] + box["height"] * 298 / 360)
    page.wait_for_function("window.MYGAL_TEST.getState().world.miloY >= 285")
    assert abs(page.evaluate("window.MYGAL_TEST.getState().world.miloX") - 372) < 8
    page.locator("#hud-phone-btn").tap()
    expect(page.locator("#modal-backdrop")).to_be_visible()
    before = page.evaluate("window.MYGAL_TEST.getState().world.miloY")
    page.keyboard.down("ArrowDown")
    try:
        page.wait_for_timeout(250)
        assert page.evaluate("window.MYGAL_TEST.getState().world.miloY") == before
    finally:
        page.keyboard.up("ArrowDown")
    page.close()


def main():
    parser = ArgumentParser()
    parser.add_argument("--evidence-dir", type=Path, default=ROOT / "dist" / "babylon-evidence")
    args = parser.parse_args()
    args.evidence_dir.mkdir(parents=True, exist_ok=True)
    game = (ROOT / "dist" / "mygal-babylon.html").resolve(strict=True).as_uri()
    room = (ROOT / "dist" / "mygal-babylon-room.html").resolve(strict=True).as_uri()
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(args=["--enable-unsafe-swiftshader"])
        verify_live_room(browser, room, args.evidence_dir)
        verify_rendered_game(browser, game, args.evidence_dir)
        verify_ordinary_digital_day(browser, game)
        verify_reset_opening(browser, game, "en", ordinary=True, late=True)
        verify_reset_opening(browser, game, "ar", ordinary=True)
        verify_mobile_controls(browser, game, {"width": 360, "height": 740}, lang="en")
        verify_mobile_controls(browser, game, {"width": 740, "height": 360}, lang="ar")
    print("Babylon smoke passed", flush=True)


if __name__ == "__main__":
    main()
