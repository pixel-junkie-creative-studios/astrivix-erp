import asyncio
from playwright.async_api import async_playwright

async def verify():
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

        # 1. Overview Dashboard
        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\overview_exact_codexr.png')
        print('Captured overview_exact_codexr.png')

        # 2. Moderation
        await page.click('button[title="Moderation"]')
        await page.wait_for_timeout(1500)
        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\moderation_exact_codexr.png')
        print('Captured moderation_exact_codexr.png')

        # 3. Finance
        await page.click('button[title="Finance"]')
        await page.wait_for_timeout(1500)
        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\finance_exact_codexr.png')
        print('Captured finance_exact_codexr.png')

        # 4. Expand Sidebar
        await page.click('button[title="Dashboard"]')
        await page.wait_for_timeout(1000)
        await page.click('button[title="Expand"]')
        await page.wait_for_timeout(800)
        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\sidebar_exact_codexr.png')
        print('Captured sidebar_exact_codexr.png')

        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify())
