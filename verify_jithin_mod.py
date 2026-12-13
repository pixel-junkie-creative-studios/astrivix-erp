import asyncio
from playwright.async_api import async_playwright

async def verify_jithin():
    async with async_playwright() as p:
        browser = await p.chromium.launch(headless=True)
        context = await browser.new_context(viewport={'width': 1440, 'height': 900})
        page = await context.new_page()

        await page.goto('http://localhost:3000')
        await page.evaluate("""() => {
            const jithinUser = {
                id: 'user-jithin',
                employeeId: 'AX-008',
                name: 'Jithin Raj V P',
                email: 'jithin.dme@astrivix.in',
                role: 'marketer',
                designation: 'Digital Marketing Executive (008)',
                avatarIcon: 'User',
                status: 'approved',
                joinedAt: '2026-10-15',
                clockedIn: true,
                department: 'Digital Marketing'
            };
            localStorage.setItem('astrivix_v5_is_authenticated', 'true');
            localStorage.setItem('astrivix_v5_current_user', JSON.stringify(jithinUser));
        }""")
        await page.reload()
        await page.wait_for_timeout(2000)

        # Click Moderation
        await page.click('button[title="Moderation"]')
        await page.wait_for_timeout(1500)
        await page.screenshot(path=r'C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\codexr_v2_jithin_moderation_verified.png')
        print('Captured codexr_v2_jithin_moderation_verified.png')
        await browser.close()

if __name__ == '__main__':
    asyncio.run(verify_jithin())
