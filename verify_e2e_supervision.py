import asyncio
from playwright.async_api import async_playwright

async def main():
    async with async_playwright() as p:
        browser = await p.chromium.launch()
        page = await browser.new_page(viewport={"width": 1440, "height": 950})

        await page.goto("http://localhost:3000", wait_until="networkidle")

        # 1. Navigate to Interns & Team
        sup_btn = page.locator("button:has-text('Interns & Team')").first
        assert await sup_btn.count() > 0, "Missing Interns & Team nav button"
        await sup_btn.click()
        await page.wait_for_timeout(400)

        # Verify Akshay is Head of Growth and Jithin is Sales
        content = await page.inner_text("body")
        assert "Head of Growth" in content, "Akshay should be Head of Growth"
        assert "Sales & Outreach Executive" in content, "Jithin should be Sales & Outreach Executive"
        assert "Ananya Nair" in content, "Intern Ananya Nair should be present"
        assert "Rahul Menon" in content, "Marketing Exec Rahul Menon should be present"

        # 2. Add a new member under Akshay
        add_btn = page.locator("button:has-text('+ Add Team Member')").first
        await add_btn.click()
        await page.wait_for_timeout(200)
        await page.fill("input[placeholder='e.g., Priya Nair']", "Meera Thomas")
        await page.fill("input[placeholder='priya@astrivix.in']", "meera.intern@astrivix.in")
        await page.click("button:has-text('Create Member')")
        await page.wait_for_timeout(400)

        assert "Meera Thomas" in await page.inner_text("body"), "Added member Meera Thomas not visible"
        await page.screenshot(path=r"C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\supervision_roster.png")

        # 3. Reload and verify persistence
        await page.reload(wait_until="networkidle")
        await page.locator("button:has-text('Interns & Team')").first.click()
        await page.wait_for_timeout(400)
        assert "Meera Thomas" in await page.inner_text("body"), "Added member did not persist across reload"

        # 4. Switch to Intern Ananya Nair via Switch / Log In
        await page.locator("button:has-text('Switch / Log In')").first.click()
        await page.wait_for_timeout(200)
        await page.locator("button:has-text('Ananya Nair')").first.click()
        await page.wait_for_timeout(400)

        # Open Intern & Exec Workspace
        await page.locator("button:has-text('Intern & Exec Workspace')").first.click()
        await page.wait_for_timeout(300)

        # Submit a deliverable & send a chat message
        await page.fill("input[placeholder*='Deliverable title']", "25 Audited Dubai Clinic Leads")
        await page.click("button:has-text('Submit to Supervisor')")
        await page.wait_for_timeout(300)

        await page.fill("input[placeholder*='Message as Ananya Nair']", "Uploaded 25 clinic leads for Akshay review!")
        await page.locator("form button[type='submit']").last.click()
        await page.wait_for_timeout(400)
        await page.screenshot(path=r"C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\intern_workspace.png")

        # 5. Switch back to Romy Roy and approve submission
        await page.locator("button:has-text('Switch / Log In')").first.click()
        await page.wait_for_timeout(200)
        await page.locator("button:has-text('Romy Roy')").first.click()
        await page.wait_for_timeout(300)
        await page.locator("button:has-text('Supervision & Roster')").first.click()
        await page.wait_for_timeout(300)

        approve_btn = page.locator("button:has-text('Approve')").first
        assert await approve_btn.count() > 0, "Expected pending submission to approve"
        await approve_btn.click()
        await page.wait_for_timeout(300)

        # Reload and verify submission stays approved
        await page.reload(wait_until="networkidle")
        await page.locator("button:has-text('Interns & Team')").first.click()
        await page.wait_for_timeout(400)
        assert "25 Audited Dubai Clinic Leads" in await page.inner_text("body"), "Submission did not persist"
        assert "approved" in await page.inner_text("body"), "Approval status did not persist"

        await browser.close()
        print("[OK] E2E Supervision, Hierarchy, Intern Workspace & Persistence verified!")

if __name__ == "__main__":
    asyncio.run(main())
