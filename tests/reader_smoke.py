"""End-to-end checks against a running *demo-mode* KazUtil (optional Playwright)."""
import os
import re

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
            expect(page.locator("#provider-status")).to_be_visible()
            expect(page.locator("html")).to_have_attribute("lang","ru")
            expect(page.locator("#ui-language")).to_have_value("ru")
            reader = page.get_by_role("textbox", name="Ваш текст")
            explain = page.locator("#explain")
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
            page.locator("#ui-language").select_option("en")
            expect(page.locator("html")).to_have_attribute("lang","en")
            expect(page.locator("#answer-language")).to_have_value("ru")
            reader = page.locator("#passage")
            page.locator("#answer-language").select_option("en")
            explain.click()
            expect(page.get_by_role("heading", name="from school", exact=True)).to_be_visible()
            reader.fill("Алма қызыл.")
            reader.press("Control+Home")
            for _ in "Алма":
                reader.press("Shift+ArrowRight")
            explain.click()
            expect(page.get_by_role("alert")).to_contain_text(re.compile("demo", re.I))
            page.locator("#load-sample").click()
            page.set_viewport_size({"width":390, "height":844})
            page.get_by_role("button",name="келдім",exact=True).click()
            explain.click()
            expect(page.get_by_role("heading", name="I came", exact=True)).to_be_visible()
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.locator("#ui-language").select_option("ru")
            expect(page.locator("#answer-language")).to_have_value("en")
            expect(page.locator("html")).to_have_attribute("lang","ru")
            assert page.evaluate("document.documentElement.scrollWidth <= innerWidth")
            page.locator("#provider-help > summary").click()
            expect(page.locator("#provider-guide")).to_have_attribute("href", re.compile(r"FREE_API\.md"))
            if os.environ.get("KAZUTIL_SCREENSHOTS"):
                from pathlib import Path
                out = Path(os.environ["KAZUTIL_SCREENSHOTS"])
                out.mkdir(parents=True,exist_ok=True)
                page.locator("#provider-help > summary").click()
                page.locator("#answer-language").select_option("ru")
                page.get_by_role("button",name="мектептен",exact=True).click()
                explain.click()
                expect(page.get_by_role("heading",name="из школы",exact=True)).to_be_visible()
                page.screenshot(path=str(out/"mobile-ru.png"),full_page=True)
                page.set_viewport_size({"width":1365,"height":950})
                page.screenshot(path=str(out/"reader-ru.png"),full_page=True)
            assert not exceptions, exceptions
            print("PASS: keyboard selection, context-only payload, RU/EN, unavailable demo, mobile layout")
        finally:
            browser.close()

if __name__ == "__main__":
    main()
