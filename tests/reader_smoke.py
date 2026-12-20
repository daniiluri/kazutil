"""End-to-end checks against a running *demo-mode* KazUtil (optional Playwright)."""
import os

from playwright.sync_api import expect, sync_playwright

BASE = os.environ.get("KAZUTIL_TEST_URL", "http://127.0.0.1:8000")
SAMPLE = "Мен мектептен үйге келдім."

def main():
    with sync_playwright() as playwright:
        browser = playwright.chromium.launch(executable_path=os.environ.get("CHROMIUM_PATH") or None)
        page = browser.new_page(viewport={"width": 1365, "height": 950})
        posts, exceptions = [], []
        page.on("request", lambda r: posts.append(r.post_data_json) if r.url.endswith("/explain") and r.method == "POST" else None)
        page.on("pageerror", lambda e: exceptions.append(str(e)))
        try:
            page.goto(BASE)
            expect(page.get_by_text("Curated demo", exact=True)).to_be_visible()
            reader = page.get_by_role("textbox", name="Your passage")
            explain = page.get_by_role("button", name="Explain", exact=True)
            expect(explain).to_be_disabled()
            reader.fill("Күн жылы. " + SAMPLE + " Сабақ аяқталды.")
            # Select by keyboard as a reader would, not by calling app code.
            reader.press("Control+Home")
            for _ in "Күн жылы. Мен ":
                reader.press("ArrowRight")
            for _ in "мектептен":
                reader.press("Shift+ArrowRight")
            expect(explain).to_be_enabled()
            assert not posts, "Selecting text must never send it automatically"
            explain.click()
            expect(page.get_by_role("heading", name="из школы", exact=True)).to_be_visible()
            assert posts[-1] == {"language":"ru","selection":"мектептен","context":SAMPLE}, posts[-1]
            page.get_by_role("button", name="Explain in English").click()
            explain.click()
            expect(page.get_by_role("heading", name="from school", exact=True)).to_be_visible()
            reader.fill("Алма қызыл.")
            reader.press("Control+Home")
            for _ in "Алма":
                reader.press("Shift+ArrowRight")
            explain.click()
            expect(page.get_by_role("alert")).to_contain_text("demo")
            page.get_by_role("button", name="Load sample").click()
            page.set_viewport_size({"width":390, "height":844})
            page.get_by_role("button",name="келдім",exact=True).click()
            explain.click()
            expect(page.get_by_role("heading", name="I came", exact=True)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            assert not exceptions, exceptions
            print("PASS: keyboard selection, context-only payload, RU/EN, unavailable demo, mobile layout")
        finally:
            browser.close()

if __name__ == "__main__":
    main()
