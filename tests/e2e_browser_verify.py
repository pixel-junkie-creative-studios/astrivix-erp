from __future__ import annotations

import json
import os
import sys
import tempfile
import time
from contextlib import contextmanager
from dataclasses import dataclass, field
from pathlib import Path
from typing import Iterator

from playwright.sync_api import Browser, BrowserContext, Page, Response, sync_playwright

BASE_URL = os.environ.get("ASTRIVIX_BASE_URL", "http://127.0.0.1:8787").rstrip("/")

FORBIDDEN_NEON_RGBS = {
    "rgb(0, 0, 0)",
    "rgb(12, 13, 20)",
    "rgb(13, 15, 23)",
    "rgb(20, 23, 31)",
    "rgb(17, 18, 29)",
    "rgb(17, 22, 34)",
    "rgb(163, 230, 53)",
    "rgb(0, 255, 0)",
}


@dataclass
class TelemetryTracker:
    page_errors: list[str] = field(default_factory=list)
    console_errors: list[str] = field(default_factory=list)
    failed_requests: list[str] = field(default_factory=list)
    allow_unauth_me_401: bool = False
    probe_mode: bool = False
    clock_out_probe_mode: bool = False

    def attach(self, page: Page, label: str) -> None:
        def on_pageerror(err: Exception) -> None:
            self.page_errors.append(f"[{label}] pageerror: {err}")

        def on_console(msg) -> None:
            if msg.type != "error":
                return
            text = msg.text
            if "Failed to load resource: the server responded with a status of" in text:
                if self.probe_mode:
                    return
                if self.allow_unauth_me_401 and "401" in text:
                    return
                if self.clock_out_probe_mode and "409" in text:
                    return
            self.console_errors.append(f"[{label}] console.error: {text}")

        def on_response(res: Response) -> None:
            status = res.status
            if status < 400:
                return
            url = res.url
            if self.probe_mode:
                return
            if self.allow_unauth_me_401 and url.endswith("/api/auth/me") and status == 401:
                return
            if self.clock_out_probe_mode and url.endswith("/api/attendance/clock-out") and status == 409:
                return
            self.failed_requests.append(f"[{label}] HTTP {status} {res.request.method} {url}")

        page.on("pageerror", on_pageerror)
        page.on("console", on_console)
        page.on("response", on_response)

    @contextmanager
    def allow_probes(self) -> Iterator[None]:
        prev = self.probe_mode
        self.probe_mode = True
        try:
            yield
        finally:
            self.probe_mode = prev

    @contextmanager
    def allow_clockout_409(self) -> Iterator[None]:
        prev = self.clock_out_probe_mode
        self.clock_out_probe_mode = True
        try:
            yield
        finally:
            self.clock_out_probe_mode = prev

    @contextmanager
    def allow_unauth_boot(self) -> Iterator[None]:
        prev = self.allow_unauth_me_401
        self.allow_unauth_me_401 = True
        try:
            yield
        finally:
            self.allow_unauth_me_401 = prev

    def assert_clean(self) -> None:
        problems = self.page_errors + self.console_errors + self.failed_requests
        if problems:
            raise AssertionError("Browser telemetry violations:\n" + "\n".join(problems))


def login_via_ui(page: Page, tracker: TelemetryTracker, identifier: str, password: str, expect_founder: bool) -> None:
    with tracker.allow_unauth_boot():
        page.goto(f"{BASE_URL}/", wait_until="networkidle")
    page.wait_for_selector("#astrivix-identifier", timeout=15000)
    page.fill("#astrivix-identifier", identifier)
    page.fill("#astrivix-password", password)
    page.click('button[type="submit"]:has-text("Sign In to Workspace")')
    if expect_founder:
        page.wait_for_selector('header:has-text("Management")', timeout=15000)
    else:
        page.wait_for_selector('header:has-text("Staff Workspace")', timeout=15000)


def logout_via_ui(page: Page, tracker: TelemetryTracker) -> None:
    with tracker.allow_unauth_boot():
        page.click('button[aria-label="Session Menu"]')
        page.click('button:has-text("Sign Out")')
        page.wait_for_selector("#astrivix-identifier", timeout=15000)


def check_ceramic_palette(page: Page, label: str) -> None:
    audit = page.evaluate(
        """(forbiddenList) => {
            const forbidden = new Set(forbiddenList);
            const bodyStyle = getComputedStyle(document.body);
            const bodyBg = bodyStyle.backgroundColor;
            const bodyColor = bodyStyle.color;
            const overflowX = document.documentElement.scrollWidth - window.innerWidth;

            const badNodes = [];
            const cards = [];
            const shells = [];
            const hasDarkHtmlClass = document.documentElement.classList.contains('dark');
            const elements = [document.body, ...document.body.querySelectorAll('*')];
            for (const el of elements) {
                const cs = getComputedStyle(el);
                if (cs.display === 'none' || cs.visibility === 'hidden') continue;
                const bg = cs.backgroundColor;
                const fg = cs.color;
                if (forbidden.has(bg) || forbidden.has(fg)) {
                    badNodes.push({ tag: el.tagName, cls: String(el.className).slice(0, 60), bg, fg });
                }
                if (bg === 'rgb(255, 255, 255)') cards.push(1);
                if (bg === 'rgb(248, 250, 252)') shells.push(1);
            }
            return { hasDarkHtmlClass, bodyBg, bodyColor, overflowX, badNodes: badNodes.slice(0, 5), cardsCount: cards.length, shellsCount: shells.length };
        }""",
        list(FORBIDDEN_NEON_RGBS),
    )
    assert not audit["hasDarkHtmlClass"], f"[{label}] <html> still has dark class!"
    assert audit["bodyBg"] == "rgb(234, 237, 242)", f"[{label}] Expected #eaedf2 bodyBg, got {audit['bodyBg']}"
    assert audit["bodyColor"] == "rgb(15, 23, 42)", f"[{label}] Expected #0f172a bodyColor, got {audit['bodyColor']}"
    assert audit["cardsCount"] > 0, f"[{label}] Expected #ffffff ceramic cards"
    assert not audit["badNodes"], f"[{label}] Forbidden dark/neon colors rendered: {audit['badNodes']}"
    assert audit["overflowX"] <= 2, f"[{label}] Horizontal overflow detected: {audit['overflowX']}px"


def run_all_tests() -> dict[str, object]:
    results: dict[str, object] = {"baseUrl": BASE_URL, "tests": []}
    tracker = TelemetryTracker()

    with sync_playwright() as p:
        browser: Browser = p.chromium.launch(headless=True)
        try:
            # ------------------------------------------------------------------
            # TEST 1: Unauthenticated Gate & Legacy Route Hardening
            # ------------------------------------------------------------------
            ctx1: BrowserContext = browser.new_context(viewport={"width": 1440, "height": 900})
            p1 = ctx1.new_page()
            tracker.attach(p1, "Test1-Gate")

            with tracker.allow_unauth_boot():
                p1.goto(f"{BASE_URL}/", wait_until="networkidle")
            p1.wait_for_selector("#astrivix-identifier", timeout=15000)
            assert p1.locator("svg").first.is_visible(), "AstrivixMark SVG must be visible on login portal"
            body_text = p1.inner_text("body")
            for forbidden_text in ["Login as Founder", "pixeljunkiestudios", "Dwaiiypayan", "Binil", "Jithin"]:
                assert forbidden_text.lower() not in body_text.lower(), f"Found legacy/bypass text: {forbidden_text}"

            check_ceramic_palette(p1, "LoginPortal-Desktop")

            with tracker.allow_probes():
                unauth_status = p1.evaluate("async () => (await fetch('/api/workspace/state')).status")
                assert unauth_status == 401, f"Expected 401 on unauthenticated /api/workspace/state, got {unauth_status}"

            for legacy_route in ["/romy", "/akshay", "/binil", "/jithin", "/founder"]:
                with tracker.allow_unauth_boot():
                    p1.goto(f"{BASE_URL}{legacy_route}", wait_until="networkidle")
                txt = p1.inner_text("body")
                assert "Team Hierarchy" not in txt and "Invoices, Payments" not in txt, (
                    f"Legacy route {legacy_route} exposed dashboard!"
                )
                assert p1.locator("#astrivix-identifier").count() == 1, (
                    f"Legacy route {legacy_route} did not fall back to login gate"
                )

            results["tests"].append({"name": "Test 1: Unauthenticated Gate & Legacy Routes", "status": "PASS"})
            print("PASS Test 1: Unauthenticated Gate & Legacy Routes")

            # ------------------------------------------------------------------
            # TEST 2: Founder Login (007 Romy Roy & 003 Akshay Kamal)
            # ------------------------------------------------------------------
            login_via_ui(p1, tracker, "007", "astrivix@007", expect_founder=True)
            nav_text_007 = p1.locator("header nav").inner_text()
            for tab in ["Management", "Deal Pipeline", "Customers", "Invoices", "Team & Interns"]:
                assert tab in nav_text_007, f"Founder 007 missing nav tab: {tab}"
            logout_via_ui(p1, tracker)

            login_via_ui(p1, tracker, "003", "astrivix@003", expect_founder=True)
            assert "Akshay Kamal" in (p1.locator('button[aria-label="Session Menu"]').get_attribute("title") or "")
            results["tests"].append({"name": "Test 2: Founder Login (007 & 003)", "status": "PASS"})
            print("PASS Test 2: Founder Login (007 & 003)")

            # ------------------------------------------------------------------
            # TEST 3: Cross-Session CEO-to-Staff Round-Trip (Isolated Contexts)
            # ------------------------------------------------------------------
            # Context A (Founder 003): create AST-004, assign Objective to AST-001, create Customer + Invoice
            p1.click('header nav button:has-text("Team & Interns")')
            p1.wait_for_selector('h2:has-text("Team Hierarchy & Member Management")', timeout=15000)

            p1.click('button:has-text("Add Team Member")')
            p1.fill('input[placeholder="e.g., AST-004"]', "AST-004")
            p1.fill('input[placeholder="e.g., Priya Nair"]', "Diya Nair")
            p1.fill('input[placeholder="priya@astrivix.in"]', "ast004@astrivix.in")
            p1.fill('input[type="password"]', "astrivix@ast004")
            p1.click('button[type="submit"]:has-text("Create Member")')
            p1.wait_for_selector('text=Diya Nair', timeout=15000)

            # Assign objective to AST-001
            obj_title = f"E2E DDCC Clinic Ad Audit {int(time.time())}"
            obj_card = p1.locator('div:has(> div > h3:has-text("Assign Objective to Staff"))')
            obj_card.locator("select").select_option("user-ast-001")
            obj_card.locator('input[placeholder*="Audit 20 local clinic leads"]').fill(obj_title)
            obj_card.locator("textarea").fill("Verify 10 clinic ad hooks and upload brief PDF.")
            obj_card.locator('button[type="submit"]:has-text("Assign Objective")').click()
            p1.wait_for_selector('text=Objective assigned to', timeout=15000)

            # Create Customer
            p1.click('header nav button:has-text("Customers")')
            p1.wait_for_selector('h1:has-text("Customer Directory")', timeout=15000)
            p1.click('button:has-text("New Customer")')
            cust_name = f"Zenith Wellness E2E {int(time.time())}"
            p1.fill('input[placeholder*="Client / Company Name"]', cust_name)
            p1.fill('input[placeholder="Contact Person"]', "Asha Menon")
            p1.fill('input[placeholder*="Retainer"]', "₹30,000")
            p1.fill('textarea[placeholder*="Work scope"]', "Meta Lead Gen Retainer")
            p1.click('button[type="submit"]:has-text("Add Customer")')
            p1.wait_for_selector(f'text={cust_name}', timeout=15000)

            # Create Invoice
            p1.click('header nav button:has-text("Invoices")')
            p1.wait_for_selector('h2:has-text("Invoices, Payments & Balance Pending")', timeout=15000)
            p1.click('button:has-text("Create Invoice")')
            inv_company = f"Apex Studio E2E {int(time.time())}"
            p1.fill('input[placeholder*="Client Name"]', inv_company)
            p1.fill('input[placeholder="e.g., ₹25,000"]', "₹40,000")
            p1.fill('input[placeholder="e.g., ₹15,000"]', "₹20,000")
            p1.locator('form button[type="submit"]:has-text("Create Invoice")').click()
            p1.wait_for_selector(f'text={inv_company}', timeout=15000)

            # Return Context A to Team & Interns for observing Staff actions
            p1.click('header nav button:has-text("Team & Interns")')
            p1.wait_for_selector('h2:has-text("Team Hierarchy & Member Management")', timeout=15000)

            # Context B (Staff AST-001 Munavar Ali PM)
            ctx2: BrowserContext = browser.new_context(viewport={"width": 1440, "height": 900})
            p2 = ctx2.new_page()
            tracker.attach(p2, "Test3-Staff-AST001")
            login_via_ui(p2, tracker, "AST-001", "astrivix@ast001", expect_founder=False)

            p2.wait_for_selector(f'text={obj_title}', timeout=15000)
            # Verify persistence across full page reload
            p2.reload(wait_until="networkidle")
            p2.wait_for_selector(f'text={obj_title}', timeout=15000)

            # Clock In & verify Clock-Out lock (409 needs_report)
            if p2.locator('button:has-text("Clock In")').count() > 0:
                p2.click('button:has-text("Clock In")')
                p2.wait_for_selector('button:has-text("Clock Out")', timeout=15000)

            with tracker.allow_clockout_409():
                p2.click('button:has-text("Clock Out")')
                p2.wait_for_selector('text=Standard Clock-Out Locked', timeout=15000)
            p2.click('button[aria-label="Close modal"]')

            # Upload real PDF file & submit deliverable linked to new Objective
            obj_row = p2.locator(f'div.rounded-2xl.p-4:has-text("{obj_title}")').first
            obj_row.locator('button:has-text("Attach Work")').first.click()

            with tempfile.NamedTemporaryFile(suffix=".pdf", delete=False) as tf:
                tf.write(b"%PDF-1.4\n1 0 obj\n<<>>\nendobj\ntrailer\n<<>>\n%%EOF\n")
                tmp_pdf_path = tf.name
            try:
                p2.set_input_files('input[type="file"]', tmp_pdf_path)
                p2.wait_for_selector('text=Attached D1 file:', timeout=15000)
            finally:
                Path(tmp_pdf_path).unlink(missing_ok=True)

            p2.fill('textarea[placeholder*="Summary of work completed"]', "Uploaded E2E deliverable PDF for DDCC.")
            p2.click('button[type="submit"]:has-text("Submit to Supervisor")')
            p2.wait_for_selector('text=Uploaded E2E deliverable PDF for DDCC.', timeout=15000)

            # Submit Daily Report
            p2.click('button:has-text("Submit Daily Report")')
            p2.fill('textarea[placeholder*="List completed tasks"]', "Completed E2E DDCC Clinic Ad Audit deliverable.")
            p2.fill('input[placeholder="None, or specify blocker"]', "None")
            p2.fill('input[placeholder="Next day priorities..."]', "Review approved deliverables.")
            p2.click('button[type="submit"]:has-text("Submit Daily Report")')
            p2.wait_for_selector('text=Today’s Daily Report Submitted (UTC)', timeout=15000)

            # Clock Out now succeeds cleanly
            p2.click('button:has-text("Clock Out")')
            p2.wait_for_selector('button:has-text("Clock In")', timeout=15000)

            # Submit Leave & Expense requests
            leave_reason = f"E2E Planned Leave {int(time.time())}"
            p2.fill('input[placeholder="Reason for leave request..."]', leave_reason)
            p2.click('button[type="submit"]:has-text("Request Leave")')
            p2.wait_for_selector(f'text={leave_reason}', timeout=15000)

            p2.click('button:has-text("Expense")')
            exp_desc = f"E2E Client Transit {int(time.time())}"
            p2.fill('input[placeholder="e.g., ₹1,200"]', "₹950")
            p2.fill('input[placeholder="Expense description & receipt note..."]', exp_desc)
            p2.click('button[type="submit"]:has-text("Submit Expense Claim")')
            p2.wait_for_selector(f'text={exp_desc}', timeout=15000)

            # Send Staff Chat message & @astrixx prompt
            chat_msg = f"E2E shift update {int(time.time())}"
            p2.fill('input[placeholder*="Message #interns-marketing"]', chat_msg)
            p2.click('button[type="submit"]:has-text("Send")')
            p2.wait_for_selector(f'text={chat_msg}', timeout=15000)

            p2.fill('input[placeholder*="Message #interns-marketing"]', "@astrixx roster check")
            p2.click('button[type="submit"]:has-text("Send")')
            p2.wait_for_selector('text=Astrivix Canonical Roster', timeout=15000)

            # Context A (Founder 003) observes Staff updates, downloads deliverable, and approves
            p1.reload(wait_until="networkidle")
            p1.click('header nav button:has-text("Team & Interns")')
            p1.wait_for_selector(f'text=Deliverable: {obj_title}', timeout=15000)
            p1.wait_for_selector(f'text={leave_reason}', timeout=15000)
            p1.wait_for_selector(f'text={exp_desc}', timeout=15000)

            # Verify /api/deliverables/:id download returns 200
            deliv_href = p1.locator(f'div.rounded-2xl.p-4:has-text("Deliverable: {obj_title}") a[href*="/api/deliverables/"]').first.get_attribute("href")
            assert deliv_href, "Expected /api/deliverables/:id link on Founder review card"
            dl_status = p1.evaluate("async (u) => (await fetch(u)).status", deliv_href)
            assert dl_status == 200, f"Expected 200 downloading {deliv_href}, got {dl_status}"

            # Approve submission, daily report, leave, and expense
            sub_card = p1.locator(f'div.rounded-2xl.p-4:has-text("Deliverable: {obj_title}")').first
            sub_card.locator('button:has-text("Approve")').first.click()
            p1.wait_for_selector('text=Approved submission:', timeout=15000)

            dr_card = p1.locator('div.rounded-2xl.p-4:has-text("Completed E2E DDCC Clinic Ad Audit deliverable.")').first
            dr_card.locator('button:has-text("Approve Report")').first.click()
            p1.wait_for_selector('text=Approved daily report', timeout=15000)

            leave_card = p1.locator(f'div.rounded-2xl.p-4:has-text("{leave_reason}")').first
            leave_card.locator('button:has-text("Approve")').first.click()
            p1.wait_for_selector('text=Approved leave for', timeout=15000)

            exp_card = p1.locator(f'div.rounded-2xl.p-4:has-text("{exp_desc}")').first
            exp_card.locator('button:has-text("Approve")').first.click()
            p1.wait_for_selector('text=Approved expense', timeout=15000)

            # Verify Founder Audit Log records server-written UTC entries
            p1.click('button:has-text("Audit Log")')
            p1.wait_for_selector('text=Approved', timeout=15000)

            # Verify Staff Context B sees approved statuses after reload
            p2.reload(wait_until="networkidle")
            p2.wait_for_selector(f'div.p-3:has-text("{leave_reason}"):has-text("approved")', timeout=15000)
            p2.wait_for_selector(f'div.p-3:has-text("{exp_desc}"):has-text("approved")', timeout=15000)

            # Context C: newly created AST-004 logs in cleanly
            ctx3: BrowserContext = browser.new_context(viewport={"width": 1440, "height": 900})
            p3 = ctx3.new_page()
            tracker.attach(p3, "Test3-Staff-AST004")
            login_via_ui(p3, tracker, "AST-004", "astrivix@ast004", expect_founder=False)
            assert "Diya Nair" in (p3.locator('button[aria-label="Session Menu"]').get_attribute("title") or "")
            ctx3.close()

            results["tests"].append({"name": "Test 3: Cross-Session CEO-to-Staff Round-Trip", "status": "PASS"})
            print("PASS Test 3: Cross-Session CEO-to-Staff Round-Trip")

            # ------------------------------------------------------------------
            # TEST 4: Strict Role Isolation (401/403), Staff-to-Staff, Pending Gate
            # ------------------------------------------------------------------
            staff_nav_text = p2.locator("header nav").inner_text()
            for hidden_tab in ["Deal Pipeline", "Customers", "Invoices", "Growth"]:
                assert hidden_tab not in staff_nav_text, f"Staff UI leaked Founder tab: {hidden_tab}"
            assert p2.locator('button:has-text("Add Team Member")').count() == 0, "Staff UI leaked Add Team Member"

            with tracker.allow_probes():
                probe_results = p2.evaluate(
                    """async () => {
                        const checks = [
                            ['GET', '/api/invoices'],
                            ['GET', '/api/customers'],
                            ['GET', '/api/leads'],
                            ['GET', '/api/audit-logs'],
                            ['POST', '/api/users', { name: 'X', email: 'x@x.in', role: 'intern', designation: 'I', department: 'M' }],
                            ['GET', '/api/invites'],
                            ['GET', '/api/approvals'],
                            ['POST', '/api/sync/mutate', {}],
                            ['PATCH', '/api/objectives/obj-2/status', { status: 'in_progress' }],
                        ];
                        const out = [];
                        for (const [method, url, body] of checks) {
                            const res = await fetch(url, {
                                method,
                                headers: body ? { 'Content-Type': 'application/json' } : {},
                                body: body ? JSON.stringify(body) : undefined,
                            });
                            out.push({ method, url, status: res.status });
                        }
                        return out;
                    }"""
                )
            for pr in probe_results:
                assert pr["status"] == 403, f"Expected 403 for Staff probe {pr['method']} {pr['url']}, got {pr['status']}"

            # Pending approval user check via Founder updating AST-004 to pending_approval in Context A
            pending_probe = p1.evaluate(
                """async () => {
                    const usersRes = await (await fetch('/api/users')).json();
                    const ast4 = usersRes.users.find(u => u.employeeId === 'AST-004');
                    if (!ast4) return { ok: false, reason: 'AST-004 missing' };
                    const patchRes = await fetch('/api/users/' + ast4.id, {
                        method: 'PATCH',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ status: 'pending_approval' }),
                    });
                    return { ok: patchRes.ok, status: patchRes.status };
                }"""
            )
            assert pending_probe["ok"], f"Failed to mark AST-004 pending_approval: {pending_probe}"

            ctx4: BrowserContext = browser.new_context(viewport={"width": 1440, "height": 900})
            p4 = ctx4.new_page()
            tracker.attach(p4, "Test4-PendingUser")
            with tracker.allow_unauth_boot():
                p4.goto(f"{BASE_URL}/", wait_until="networkidle")
            p4.fill("#astrivix-identifier", "AST-004")
            p4.fill("#astrivix-password", "astrivix@ast004")
            p4.click('button[type="submit"]:has-text("Sign In to Workspace")')
            p4.wait_for_selector("text=PENDING FOUNDER APPROVAL", timeout=15000)
            ctx4.close()

            results["tests"].append({"name": "Test 4: Strict Role Isolation & Pending Gate", "status": "PASS"})
            print("PASS Test 4: Strict Role Isolation & Pending Gate")

            # ------------------------------------------------------------------
            # TEST 5: Daylight Studio Ceramic & Responsive Viewport Audit
            # ------------------------------------------------------------------
            check_ceramic_palette(p1, "Founder-Desktop-1440x900")
            check_ceramic_palette(p2, "Staff-Desktop-1440x900")

            p1.set_viewport_size({"width": 390, "height": 844})
            p1.wait_for_timeout(300)
            check_ceramic_palette(p1, "Founder-Mobile-390x844")

            p2.set_viewport_size({"width": 390, "height": 844})
            p2.wait_for_timeout(300)
            check_ceramic_palette(p2, "Staff-Mobile-390x844")

            results["tests"].append({"name": "Test 5: Ceramic Palette & Desktop/Mobile Viewports", "status": "PASS"})
            print("PASS Test 5: Ceramic Palette & Desktop/Mobile Viewports")

            ctx1.close()
            ctx2.close()
            tracker.assert_clean()
        finally:
            browser.close()

    results["telemetry"] = {
        "pageErrors": len(tracker.page_errors),
        "consoleErrors": len(tracker.console_errors),
        "unexpectedFailedRequests": len(tracker.failed_requests),
    }
    return results


if __name__ == "__main__":
    summary = run_all_tests()
    print(json.dumps(summary, indent=2))
    sys.exit(0)
