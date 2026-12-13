import asyncio
from playwright.async_api import async_playwright

async def verify():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page = await context.new_page()

        # Set authenticated state in localStorage
        await page.goto('http://localhost:3000')
        await page.evaluate("""() => {
            localStorage.setItem('astrivix_v5_is_authenticated', 'true');
            localStorage.setItem('astrivix_v5_current_user_id', 'user-founder');
        }""")
        await page.reload()
        await page.wait_for_timeout(2500)

        # 1. Capture Overview Dashboard
        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_dashboard_overview.png', full_page=False)
        print('Captured codexr_v2_dashboard_overview.png')

        # 2. Click Moderation
        mod_btn = page.locator('text=Moderation').first
        if await mod_btn.is_visible():
            await mod_btn.click()
            await page.wait_for_timeout(1500)
            await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_moderation.png', full_page=False)
            print('Captured codexr_v2_moderation.png')

        # 3. Click Finance
        fin_btn = page.locator('text=Finance').first
        if await fin_btn.is_visible():
            await fin_btn.click()
            await page.wait_for_timeout(1500)
            await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_finance.png', full_page=False)
            print('Captured codexr_v2_finance.png')

        # 4. Expand Sidebar
        expand_btn = page.locator('button[title="Expand"]').first
        if await expand_btn.is_visible():
            await expand_btn.click()
            await page.wait_for_timeout(800)
            await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_sidebar_expanded.png', full_page=False)
            print('Captured codexr_v2_sidebar_expanded.png')

        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify())
