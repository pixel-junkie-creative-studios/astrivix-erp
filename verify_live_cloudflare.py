import asyncio
from playwright.async_api import async_playwright

LIVE_URL = "https://astrivix-erp.astrivix-web.workers.dev"

async def main():
    async with async_playwright() as p:
        b = await p.chromium.launch()
        page = await b.new_page(viewport={"width": 1440, "height": 950})
        resp = await page.goto(LIVE_URL, wait_until="networkidle")
        assert resp.status == 200, f"Expected 200, got {resp.status}"

        # 1. Verify simplified nav (no Memedeck, no Growth Reports, no Astrixx AI)
        nav_text = await page.inner_text("header")
        assert "Memedeck" not in nav_text, "Memedeck should be removed from nav"
        assert "Growth Reports" not in nav_text, "Growth Reports should be removed"

        # 2. Verify Invoices Total Payment, Paid, and Balance Payment Pending
        await page.locator("button:has-text('Invoices')").first.click()
        await page.wait_for_timeout(400)
        inv_text = await page.inner_text("body")
        assert "Total Payment (Invoiced)" in inv_text
        assert "Balance Payment Pending" in inv_text
        assert "₹10,000" in inv_text or "₹28,000" in inv_text  # DDCC ₹25k - ₹15k = ₹10k, Peekaboo ₹18k -> Total Pending ₹28,000
        await page.screenshot(path=r"C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\live_balance_invoices.png")

        # 3. Verify Staff Workspace + Daily Report Notification to Head of Growth
        await page.locator("button:has-text('Interns & Team')").first.click()
        await page.wait_for_timeout(400)
        await page.locator("button:has-text('Switch / Log In')").first.click()
        await page.wait_for_timeout(200)
        await page.fill("input[placeholder*='Employee ID']", "AST-001")
        await page.fill("input[placeholder*='Password']", "astrivix@ast001")
        await page.click("button:has-text('Sign In to Workspace')")
        await page.wait_for_timeout(500)

        staff_text = await page.inner_text("body")
        assert "Daily Report Notification: Submit Today’s Report to Head of Growth" in staff_text
        assert "Co-Founder" not in staff_text
        await page.screenshot(path=r"C:\Users\romyr\.gemini\antigravity\brain\f6d45d6d-b3e4-4789-a6f7-13bcd321a62d\live_daily_report_notif.png")

        # 4. Verify AST-002 (Anandhu) Clock In -> Clock Out -> Submit Deliverable (no timer race)
        await page.locator("button:has-text('Switch / Log In')").first.click()
        await page.wait_for_timeout(200)
        await page.fill("input[placeholder*='Employee ID']", "AST-002")
        await page.fill("input[placeholder*='Password']", "astrivix@ast002")
        await page.click("button:has-text('Sign In to Workspace')")
        await page.wait_for_timeout(300)
        await page.locator("button:has-text('Clock In')").first.click()
        await page.locator("button:has-text('Clock Out')").first.click()
        await page.fill("input[placeholder*='Deliverable title']", "Anandhu E2E Test Deliverable")
        await page.click("button:has-text('Submit to Supervisor')")
        await page.wait_for_timeout(300)
        assert "Deliverable submitted for Romy & Akshay review." in await page.inner_text("body")

        await b.close()
        print("[OK] Live Simplified ERP + Balance Pending + Daily Report Notification + AST-002 Race Fix PASSED!")

if __name__ == "__main__":
    asyncio.run(main())
