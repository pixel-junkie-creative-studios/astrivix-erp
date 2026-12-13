import asyncio
from playwright.async_api import async_playwright

async def verify_finance():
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
        await page.wait_for_timeout(2000)

        # Directly navigate active tab via evaluate
        await page.evaluate("""() => {
            // Find sidebar button for finance or trigger state
            const btns = Array.from(document.querySelectorAll('button'));
            const finBtn = btns.find(b => b.textContent && b.textContent.includes('Finance'));
            if (finBtn) finBtn.click();
        }""")
        await page.wait_for_timeout(1500)

        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_finance_view.png')
        print('Captured codexr_v2_finance_view.png')

        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_finance())
