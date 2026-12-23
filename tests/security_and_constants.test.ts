import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync, statSync } from 'node:fs';
import path from 'node:path';
import { describe, it } from 'node:test';
import { fileURLToPath } from 'node:url';
import './helpers/ts_loader.mjs';

const security = await import('../worker/security');
const constants = await import('../src/lib/constants');

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT_DIR = path.resolve(__dirname, '..');

function collectTextFiles(dir: string): string[] {
  const out: string[] = [];
  for (const entry of readdirSync(dir)) {
    const full = path.join(dir, entry);
    const st = statSync(full);
    if (st.isDirectory()) {
      out.push(...collectTextFiles(full));
    } else if (/\.(html|js|css|txt|json)$/i.test(entry)) {
      out.push(full);
    }
  }
  return out;
}

describe('worker/security — PBKDF2, IP precedence, CSRF Origin, and cookie flags', () => {
  it('hashes passwords with salted PBKDF2-SHA256 and verifies in constant time', async () => {
    const h1 = await security.hashPassword('astrivix@007');
    const h2 = await security.hashPassword('astrivix@007');

    assert.match(h1, /^pbkdf2_sha256\$100000\$[A-Za-z0-9+/=]+\$[A-Za-z0-9+/=]+$/);
    assert.notEqual(h1, h2, 'Random salt must produce distinct hashes');

    assert.equal(await security.verifyPassword('astrivix@007', h1), true);
    assert.equal(await security.verifyPassword('astrivix@007', h2), true);
    assert.equal(await security.verifyPassword('wrong-password', h1), false);
    assert.equal(await security.verifyPassword('astrivix@00', h1), false);

    // Malformed / downgraded hashes must always return false
    const malformed = [
      '',
      'astrivix@007',
      'pbkdf2_sha256$100$salt$hash',
      'pbkdf2_sha256$200000$salt$hash',
      'sha256$100000$salt$hash',
      'pbkdf2_sha256$100000$!!!$???',
    ];
    for (const bad of malformed) {
      assert.equal(await security.verifyPassword('astrivix@007', bad), false);
    }
  });

  it('gives CF-Connecting-IP strict precedence over spoofable X-Forwarded-For', () => {
    const reqWithBoth = new Request('http://127.0.0.1:8787/api/auth/login', {
      headers: {
        'X-Forwarded-For': '8.8.8.8, 1.1.1.1',
        'CF-Connecting-IP': '203.0.113.42',
      },
    });
    assert.equal(security.extractClientIp(reqWithBoth), '203.0.113.42');

    const reqSpoofedOnly = new Request('http://127.0.0.1:8787/api/auth/login', {
      headers: {
        'X-Forwarded-For': '198.51.100.99',
      },
    });
    assert.equal(security.extractClientIp(reqSpoofedOnly), '127.0.0.1');
  });

  it('enforces CSRF Origin check on mutating requests (403 cross-origin, allow same-origin)', async () => {
    for (const method of ['POST', 'PATCH', 'DELETE']) {
      const crossOriginReq = new Request('https://erp.astrivix.in/api/invoices', {
        method,
        headers: { Origin: 'https://evil.example.com' },
      });
      const res = security.checkCsrfOrigin(crossOriginReq);
      assert.ok(res instanceof Response, `Expected 403 Response for cross-origin ${method}`);
      assert.equal(res.status, 403);
      const body = (await res.json()) as { ok: boolean; error: string };
      assert.equal(body.ok, false);
      assert.match(body.error, /Cross-origin/i);

      const sameOriginReq = new Request('https://erp.astrivix.in/api/invoices', {
        method,
        headers: { Origin: 'https://erp.astrivix.in' },
      });
      assert.equal(security.checkCsrfOrigin(sameOriginReq), null);

      const noOriginReq = new Request('https://erp.astrivix.in/api/invoices', { method });
      assert.equal(security.checkCsrfOrigin(noOriginReq), null);
    }

    const crossOriginGet = new Request('https://erp.astrivix.in/api/health', {
      method: 'GET',
      headers: { Origin: 'https://evil.example.com' },
    });
    assert.equal(security.checkCsrfOrigin(crossOriginGet), null);
  });

  it('sets cookie Secure attribute conditionally on HTTPS vs HTTP', () => {
    const httpReq = new Request('http://127.0.0.1:8787/api/auth/login');
    const httpsReq = new Request('https://erp.astrivix.in/api/auth/login');
    const proxiedHttpsReq = new Request('http://127.0.0.1:8787/api/auth/login', {
      headers: { 'X-Forwarded-Proto': 'https' },
    });

    assert.equal(security.isSecureRequest(httpReq), false);
    assert.equal(security.isSecureRequest(httpsReq), true);
    assert.equal(security.isSecureRequest(proxiedHttpsReq), true);

    const httpCookie = security.buildSessionCookie('tok123', security.isSecureRequest(httpReq));
    assert.match(httpCookie, /HttpOnly/);
    assert.match(httpCookie, /SameSite=Lax/);
    assert.equal(/;\s*Secure\b/i.test(httpCookie), false);

    const httpsCookie = security.buildSessionCookie('tok123', security.isSecureRequest(httpsReq));
    assert.match(httpsCookie, /HttpOnly/);
    assert.match(httpsCookie, /;\s*Secure\b/);

    const clearHttp = security.buildClearSessionCookie(false);
    const clearHttps = security.buildClearSessionCookie(true);
    assert.match(clearHttp, /Max-Age=0/);
    assert.equal(/;\s*Secure\b/i.test(clearHttp), false);
    assert.match(clearHttps, /Max-Age=0/);
    assert.match(clearHttps, /;\s*Secure\b/);
  });
});

describe('credential and legacy persona hygiene in client sources and constants', () => {
  const FORBIDDEN_PATTERNS = [
    /astrivix@007/i,
    /astrivix@003/i,
    /astrivix@ast001/i,
    /astrivix@ast002/i,
    /astrivix@ast003/i,
    /dwaiiypayan/i,
    /chakrabhorthy/i,
    /binil/i,
    /jithin/i,
    /pixeljunkiestudios/i,
    /founder@astrivix\.in/i,
    /binil\.dev@astrivix\.in/i,
    /jithin\.dme@astrivix\.in/i,
    /user-founder/i,
    /user-binil/i,
    /user-jithin/i,
  ];

  it('src/lib/constants.ts and src/types/index.ts contain zero password literals and zero legacy personas', () => {
    const constantsSrc = readFileSync(path.join(ROOT_DIR, 'src/lib/constants.ts'), 'utf8');
    const typesSrc = readFileSync(path.join(ROOT_DIR, 'src/types/index.ts'), 'utf8');

    for (const pattern of FORBIDDEN_PATTERNS) {
      assert.equal(
        pattern.test(constantsSrc),
        false,
        `Forbidden literal ${pattern} found in src/lib/constants.ts`
      );
      assert.equal(
        pattern.test(typesSrc),
        false,
        `Forbidden literal ${pattern} found in src/types/index.ts`
      );
    }

    assert.equal(/\bpassword\b/i.test(typesSrc), false, 'UserProfile must not expose password field');
    assert.equal(/\bpassword\s*:/.test(constantsSrc), false, 'INITIAL_USERS must not include password');

    assert.deepEqual(
      constants.INITIAL_USERS.map((u) => u.employeeId),
      ['007', '003', 'AST-001', 'AST-002', 'AST-003']
    );
    for (const u of constants.INITIAL_USERS) {
      assert.equal('password' in u, false);
      assert.equal('passwordHash' in u, false);
    }
  });

  it('when ASTRIVIX_CHECK_OUT_BUNDLE=1, static ./out bundle contains zero seed passwords or legacy personas', () => {
    if (process.env.ASTRIVIX_CHECK_OUT_BUNDLE !== '1') return;
    const outDir = path.join(ROOT_DIR, 'out');
    if (!existsSync(outDir)) return;

    const files = collectTextFiles(outDir);
    for (const file of files) {
      const content = readFileSync(file, 'utf8');
      for (const pattern of FORBIDDEN_PATTERNS) {
        assert.equal(
          pattern.test(content),
          false,
          `Forbidden literal ${pattern} found in static bundle ${path.relative(ROOT_DIR, file)}`
        );
      }
    }
  });
});
