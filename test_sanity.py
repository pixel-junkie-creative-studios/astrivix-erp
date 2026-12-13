import urllib.request
import re
import os
import sys

def check_http():
    try:
        req = urllib.request.urlopen("http://localhost:3000", timeout=5)
        assert req.status == 200, f"Expected 200, got {req.status}"
        print("[OK] Server HTTP 200 OK")
    except Exception as e:
        print(f"[FAIL] Server check failed: {e}")
        return False
    return True

def check_no_neon():
    src_dir = r"C:\Users\romyr\.gemini\antigravity\scratch\astrivix-erp\src"
    neon_pattern = re.compile(r"#[dD]4[fF]{2}00|lime-400|lime-300")
    violations = []
    
    core_components = [
        "SalesOverviewView.tsx",
        "CodeXRFinanceView.tsx",
        "SalesPipelineKanban.tsx",
        "SalesCustomersView.tsx",
        "SalesScheduleView.tsx",
        "SalesGrowthView.tsx",
        "CollaborationFloor.tsx",
        "GlassySidebarV5.tsx",
        "SolvikTopBar.tsx",
        "ReportReminderPill.tsx",
        "AstrodeckModule.tsx",
        "TeamSupervisionView.tsx",
    ]
    
    for root, _, files in os.walk(src_dir):
        for f in files:
            if f in core_components:
                path = os.path.join(root, f)
                with open(path, "r", encoding="utf-8") as file:
                    content = file.read()
                    if neon_pattern.search(content):
                        violations.append(f)
                        
    assert len(violations) == 0, f"Found neon colors in core components: {violations}"
    print("[OK] Zero neon colors in all core views")
    return True

def main():
    ok1 = check_no_neon()
    ok2 = check_http()
    if ok1 and ok2:
        print("[OK] All Ponytail self-checks passed cleanly.")
        sys.exit(0)
    else:
        sys.exit(1)

if __name__ == "__main__":
    main()
