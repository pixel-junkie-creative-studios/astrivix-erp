import asyncio
from playwright.async_api import async_playwright

async def verify_tabs():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page = await context.new_page()

        await page.goto('http://localhost:3000')
        await page.evaluate("""() => {
            localStorage.setItem('astrivix_v5_is_authenticated', 'true');
            localStorage.setItem('astrivix_v5_current_user_id', 'user-founder');
        }""")
        await page.reload()
        await page.wait_for_timeout(2500)

        # Expand sidebar first to click Moderation
        expand_btn = page.locator('button[title="Expand"]').first
        if await expand_btn.is_visible():
            await expand_btn.click()
            await page.wait_for_timeout(600)

        # Click Moderation
        mod_btn = page.locator('text=Moderation').first
        await mod_btn.click()
        await page.wait_for_timeout(1500)

        collapse_btn = page.locator('button[title="Collapse"]').first
        if await collapse_btn.is_visible():
            await collapse_btn.click()
            await page.wait_for_timeout(600)

        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_moderation_view.png')
        print('Captured codexr_v2_moderation_view.png')

        # Expand again and click Finance
        if await expand_btn.is_visible():
            await expand_btn.click()
            await page.wait_for_timeout(600)

        fin_btn = page.locator('text=Finance').first
        await fin_btn.click()
        await page.wait_for_timeout(1500)

        if await collapse_btn.is_visible():
            await collapse_btn.click()
            await page.wait_for_timeout(600)

        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_finance_view.png')
        print('Captured codexr_v2_finance_view.png')

        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_tabs())
