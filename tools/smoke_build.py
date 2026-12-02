"""Smoke test the freshly built game via local HTTP with external requests blocked."""
from functools import partial
from http.server import SimpleHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
from threading import Thread
from playwright.sync_api import sync_playwright, expect

ROOT = Path(__file__).resolve().parents[1]
ROOMS = {"apartment_living", "apartment_bedroom", "cafe", "fast_food_diner", "corner_mart"}


def main():
    output = ROOT / "dist" / "mygal.html"
    assert output.is_file(), "Run npm run build first"
    handler = partial(SimpleHTTPRequestHandler, directory=str(output.parent))
    server = ThreadingHTTPServer(("127.0.0.1", 0), handler)
    Thread(target=server.serve_forever, daemon=True).start()
    try:
        with sync_playwright() as p:
            browser = p.chromium.launch()
            page = browser.new_page()
            errors = []
            page.on("pageerror", lambda error: errors.append(str(error)))
            page.route("https://**/*", lambda route: route.abort())
            page.goto(f"http://127.0.0.1:{server.server_port}/mygal.html", wait_until="load")
            page.wait_for_function("window.MYGAL_TEST && document.querySelector('#engine-badge').textContent.includes('inkjs')")
            assert page.evaluate("typeof window.Phaser !== 'undefined' && typeof window.inkjs.Compiler === 'function'")
            assert set(page.evaluate("Object.keys(window.MYGAL_MODULAR.rooms)")) == ROOMS
            for lang in ("en", "ar"):
                assert page.evaluate("(lang) => !!new window.inkjs.Compiler(window.MYGAL_INK_SOURCES[lang]).Compile()", lang)
            expect(page.locator("#btn-new-game")).to_be_visible()
            page.locator("#btn-title-lang").click()
            expect(page.locator("html")).to_have_attribute("dir", "rtl")
            page.locator("#btn-title-lang").click()
            expect(page.locator("html")).to_have_attribute("dir", "ltr")
            page.locator("#btn-new-game").click()
            expect(page.locator("#game-hud")).to_be_visible()
            expect(page.locator("canvas").first).to_be_visible()
            assert page.evaluate("!!JSON.parse(localStorage.getItem('mygal_save_v1_auto')).state")
            assert not errors, errors
            browser.close()
        print("Browser smoke passed: bundled runtimes, five modular rooms, EN/AR compilation, title, RTL, new game, canvas, autosave")
    finally:
        server.shutdown()
        server.server_close()


if __name__ == "__main__":
    main()
