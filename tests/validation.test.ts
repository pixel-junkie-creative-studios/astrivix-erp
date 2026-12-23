import assert from 'node:assert/strict';
import { describe, it } from 'node:test';
import './helpers/ts_loader.mjs';

const validation = await import('../src/lib/validation');

describe('validation schemas — prototype pollution, extra fields, and bounds', () => {
  it('rejects prototype-pollution keys (__proto__, constructor, prototype) and non-plain objects', () => {
    const protoPayload = JSON.parse('{"__proto__":{"isAdmin":true},"identifier":"007","password":"secret"}');
    const ctorPayload = JSON.parse('{"constructor":{"polluted":true},"identifier":"007","password":"secret"}');
    const prototypeKeyPayload = JSON.parse('{"prototype":{},"identifier":"007","password":"secret"}');

    const validators = [
      (v: unknown) => validation.validateLoginInput(v),
      (v: unknown) => validation.validateCreateUserInput(v),
      (v: unknown) => validation.validateUpdateUserInput(v),
      (v: unknown) => validation.validateCustomerInput(v),
      (v: unknown) => validation.validateLeadInput(v),
      (v: unknown) => validation.validateInvoiceInput(v),
      (v: unknown) => validation.validateObjectiveInput(v),
      (v: unknown) => validation.validateSubmissionInput(v),
      (v: unknown) => validation.validateDailyReportInput(v),
      (v: unknown) => validation.validateLeaveInput(v),
      (v: unknown) => validation.validateExpenseInput(v),
      (v: unknown) => validation.validateChatMessageInput(v),
      (v: unknown) => validation.validateMemoInput(v),
      (v: unknown) => validation.validateCreateTaskInput(v),
      (v: unknown) => validation.validateVaultAssetInput(v),
    ];

    class CustomBox {
      identifier = '007';
    }

    for (const validate of validators) {
      for (const bad of [
        protoPayload,
        ctorPayload,
        prototypeKeyPayload,
        null,
        undefined,
        [],
        'str',
        42,
        new CustomBox(),
      ]) {
        const res = validate(bad);
        assert.equal(res.ok, false, 'Expected validator to reject non-plain/polluted input');
      }
    }
  });

  it('strips unexpected extra fields and normalizes validated outputs', () => {
    const loginRes = validation.validateLoginInput({
      identifier: '  007  ',
      password: '  astrivix@007  ',
      role: 'founder',
      isAdmin: true,
    });
    assert.equal(loginRes.ok, true);
    if (loginRes.ok) {
      assert.deepEqual(loginRes.data, {
        identifier: '007',
        password: 'astrivix@007',
        deviceId: undefined,
      });
      assert.equal('isAdmin' in loginRes.data, false);
      assert.equal('role' in loginRes.data, false);
    }

    const userRes = validation.validateCreateUserInput({
      name: '  New Member  ',
      email: 'NEW.USER@ASTRIVIX.IN',
      role: 'intern',
      designation: 'Marketing Intern',
      department: 'Marketing',
      status: 'approved',
      isCoFounder: true,
      extraSecret: 'drop table',
    });
    assert.equal(userRes.ok, true);
    if (userRes.ok) {
      assert.equal(userRes.data.email, 'new.user@astrivix.in');
      assert.equal('isCoFounder' in userRes.data, false);
      assert.equal('extraSecret' in userRes.data, false);
    }
  });

  it('enforces string lengths, null bytes, enums, date order, and numeric bounds', () => {
    const table: Array<{ name: string; run: () => { ok: boolean } }> = [
      {
        name: 'null byte in login identifier',
        run: () => validation.validateLoginInput({ identifier: '007\0', password: 'abc' }),
      },
      {
        name: 'empty login password',
        run: () => validation.validateLoginInput({ identifier: '007', password: '   ' }),
      },
      {
        name: 'invalid user email',
        run: () =>
          validation.validateCreateUserInput({
            name: 'Test User',
            email: 'not-an-email',
            role: 'intern',
            designation: 'Intern',
            department: 'Marketing',
          }),
      },
      {
        name: 'invalid role enum',
        run: () =>
          validation.validateCreateUserInput({
            name: 'Test User',
            email: 't@astrivix.in',
            role: 'superadmin',
            designation: 'Admin',
            department: 'Ops',
          }),
      },
      {
        name: 'short password on create user',
        run: () =>
          validation.validateCreateUserInput({
            name: 'Test User',
            email: 't@astrivix.in',
            role: 'intern',
            designation: 'Intern',
            department: 'Ops',
            password: '123',
          }),
      },
      {
        name: 'customer score above 100',
        run: () =>
          validation.validateCustomerInput({
            name: 'Acme',
            contactPerson: 'Jane',
            tier: 'SMB',
            score: 101,
          }),
      },
      {
        name: 'customer score NaN',
        run: () =>
          validation.validateCustomerInput({
            name: 'Acme',
            contactPerson: 'Jane',
            tier: 'SMB',
            score: Number.NaN,
          }),
      },
      {
        name: 'lead readiness score negative',
        run: () =>
          validation.validateLeadInput({
            companyName: 'Acme',
            dealReadinessScore: -1,
          }),
      },
      {
        name: 'invoice exceeds 50 line items',
        run: () =>
          validation.validateInvoiceInput({
            num: '# AST-099',
            status: 'Draft',
            amount: '₹10,000',
            company: 'Acme',
            items: Array.from({ length: 51 }, (_, i) => ({ desc: `Item ${i}`, amount: '₹100' })),
          }),
      },
      {
        name: 'leave endDate before startDate',
        run: () =>
          validation.validateLeaveInput({
            leaveType: 'pto',
            startDate: '2026-12-22',
            endDate: '2026-12-20',
            reason: 'Family travel',
          }),
      },
      {
        name: 'leave bad date format',
        run: () =>
          validation.validateLeaveInput({
            leaveType: 'sick',
            startDate: '22-12-2026',
            endDate: '2026-12-23',
            reason: 'Fever',
          }),
      },
      {
        name: 'daily report tags > 15 items',
        run: () =>
          validation.validateDailyReportInput({
            wins: 'Shipped campaign',
            blockers: 'None',
            planTomorrow: 'Review analytics',
            tags: Array.from({ length: 16 }, (_, i) => `tag-${i}`),
          }),
      },
      {
        name: 'expense invalid category',
        run: () =>
          validation.validateExpenseInput({
            category: 'crypto',
            amount: '₹500',
            date: '2026-12-21',
            description: 'Test',
          }),
      },
    ];

    for (const tc of table) {
      const res = tc.run();
      assert.equal(res.ok, false, `Expected failure for: ${tc.name}`);
    }

    const validLeave = validation.validateLeaveInput({
      leaveType: 'pto',
      startDate: '2026-12-21',
      endDate: '2026-12-23',
      reason: 'Year-end break',
    });
    assert.equal(validLeave.ok, true);

    const validPartialUpdate = validation.validateUpdateUserInput({
      supervisorId: null,
      status: 'approved',
    });
    assert.equal(validPartialUpdate.ok, true);
    if (validPartialUpdate.ok) {
      assert.equal(validPartialUpdate.data.supervisorId, null);
      assert.equal(validPartialUpdate.data.status, 'approved');
    }
  });
});

describe('sanitizeAndValidateDeliverableFile', () => {
  const pdfBytes = new Uint8Array([0x25, 0x50, 0x44, 0x46, 0x2d, 0x31, 0x2e, 0x34]); // %PDF-1.4
  const pngBytes = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0x00]);
  const jpgBytes = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
  const webpBytes = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0x24, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  ]);
  const xlsxBytes = new Uint8Array([0x50, 0x4b, 0x03, 0x04, 0x14, 0x00]);
  const txtBytes = new TextEncoder().encode('Campaign summary report');

  it('rejects path traversal, null bytes, empty files, oversized files, invalid MIME, and spoofed magic bytes', () => {
    const oversized = new Uint8Array(validation.MAX_DELIVERABLE_BYTES + 1);
    oversized.set(pdfBytes, 0);

    const badCases: Array<[string, string, string, Uint8Array]> = [
      ['traversal ..', '../secret.pdf', 'application/pdf', pdfBytes],
      ['forward slash', 'dir/report.pdf', 'application/pdf', pdfBytes],
      ['backslash', 'dir\\report.pdf', 'application/pdf', pdfBytes],
      ['null byte', 'report\0.pdf', 'application/pdf', pdfBytes],
      ['empty name', '', 'application/pdf', pdfBytes],
      ['overlong filename', `${'a'.repeat(181)}.pdf`, 'application/pdf', pdfBytes],
      ['0-byte file', 'empty.pdf', 'application/pdf', new Uint8Array(0)],
      ['over 1.5MB', 'huge.pdf', 'application/pdf', oversized],
      ['disallowed html mime', 'evil.html', 'text/html', txtBytes],
      ['disallowed exe mime', 'bin.exe', 'application/x-msdownload', txtBytes],
      ['disallowed svg mime', 'xss.svg', 'image/svg+xml', txtBytes],
      ['spoofed pdf magic bytes', 'fake.pdf', 'application/pdf', txtBytes],
      ['spoofed png magic bytes', 'fake.png', 'image/png', pdfBytes],
      ['spoofed jpeg magic bytes', 'fake.jpg', 'image/jpeg', pngBytes],
      ['spoofed webp magic bytes', 'fake.webp', 'image/webp', pngBytes],
      [
        'spoofed xlsx magic bytes',
        'fake.xlsx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        txtBytes,
      ],
    ];

    for (const [label, filename, mime, bytes] of badCases) {
      const res = validation.sanitizeAndValidateDeliverableFile(filename, mime, bytes);
      assert.equal(res.ok, false, `Expected rejection for ${label}`);
    }
  });

  it('accepts valid PDF, PNG, JPEG, WEBP, XLSX, TXT, and CSV files and sanitizes safe filenames', () => {
    const okCases: Array<[string, string, Uint8Array, string]> = [
      ['Q4 Campaign Report (Final).pdf', 'application/pdf', pdfBytes, 'Q4_Campaign_Report__Final_.pdf'],
      ['creative.png', 'image/png', pngBytes, 'creative.png'],
      ['photo.jpg', 'image/jpeg', jpgBytes, 'photo.jpg'],
      ['banner.webp', 'image/webp', webpBytes, 'banner.webp'],
      [
        'leads.xlsx',
        'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
        xlsxBytes,
        'leads.xlsx',
      ],
      ['notes.txt', 'text/plain; charset=utf-8', txtBytes, 'notes.txt'],
      ['metrics.csv', 'text/csv', new TextEncoder().encode('a,b\n1,2\n'), 'metrics.csv'],
    ];

    for (const [filename, mime, bytes, expectedName] of okCases) {
      const res = validation.sanitizeAndValidateDeliverableFile(filename, mime, bytes);
      assert.equal(res.ok, true, `Expected acceptance for ${filename}`);
      if (res.ok) {
        assert.equal(res.data.filename, expectedName);
        assert.equal(res.data.sizeBytes, bytes.byteLength);
      }
    }
  });
});
