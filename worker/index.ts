interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta?: Record<string, unknown>;
}

interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
  exec?(query: string): Promise<unknown>;
}

interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

interface SyncUpdateItem {
  collection: string;
  data: unknown;
}

interface MutatePayload {
  collection?: unknown;
  data?: unknown;
  updates?: unknown;
  actorId?: unknown;
  deviceId?: unknown;
  mode?: unknown;
}

const MERGEABLE_COLLECTIONS = new Set<string>([
  'chatMessages',
  'auditLogs',
  'dailyDrops',
  'submissions',
  'expenseRequests',
  'leaveRequests',
  'earlyClockOutRequests',
  'attendanceRecords',
  'users',
  'customers',
  'leads',
  'invoices',
  'objectives',
  'kanbanTasks',
  'memos',
  'vaultAssets',
  'invites',
  'approvalRequests',
  'campaigns',
]);

const CORS_HEADERS: Record<string, string> = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, X-Device-Id, X-Employee-Id',
};

let schemaPromise: Promise<void> | null = null;

async function ensureSchema(db: D1Database): Promise<void> {
  if (!schemaPromise) {
    schemaPromise = db
      .batch([
        db.prepare(
          `CREATE TABLE IF NOT EXISTS erp_collections (
            collection_key TEXT PRIMARY KEY,
            payload TEXT NOT NULL,
            version INTEGER NOT NULL DEFAULT 1,
            updated_by TEXT,
            updated_at TEXT NOT NULL
          )`
        ),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS erp_meta (
            id INTEGER PRIMARY KEY,
            global_version INTEGER NOT NULL DEFAULT 1
          )`
        ),
        db.prepare(
          `INSERT OR IGNORE INTO erp_meta (id, global_version) VALUES (1, 1)`
        ),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS device_sessions (
            device_id TEXT PRIMARY KEY,
            employee_id TEXT,
            ip_address TEXT,
            user_agent TEXT,
            last_seen TEXT NOT NULL
          )`
        ),
        db.prepare(
          `CREATE TABLE IF NOT EXISTS sync_events (
            seq INTEGER PRIMARY KEY AUTOINCREMENT,
            collection_key TEXT NOT NULL,
            actor_id TEXT,
            ip_address TEXT,
            version INTEGER NOT NULL,
            created_at TEXT NOT NULL
          )`
        ),
      ])
      .then(() => undefined)
      .catch((err) => {
        schemaPromise = null;
        throw err;
      });
  }
  return schemaPromise;
}

function jsonResponse(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      ...CORS_HEADERS,
    },
  });
}

function extractClientIp(request: Request): string {
  const cfIp = request.headers.get('CF-Connecting-IP')?.trim();
  if (cfIp && cfIp !== '127.0.0.1' && cfIp !== '::1') {
    return cfIp;
  }

  const xff = request.headers.get('X-Forwarded-For');
  if (xff) {
    const firstIp = xff.split(',')[0]?.trim();
    if (firstIp) return firstIp;
  }

  if (cfIp) return cfIp;

  return '127.0.0.1';
}

function buildDeviceUpsertStatement(
  db: D1Database,
  deviceId: string,
  employeeId: string | null,
  ipAddress: string,
  userAgent: string | null,
  now: string
): D1PreparedStatement {
  return db
    .prepare(
      `INSERT INTO device_sessions (device_id, employee_id, ip_address, user_agent, last_seen)
       VALUES (?1, ?2, ?3, ?4, ?5)
       ON CONFLICT(device_id) DO UPDATE SET
         employee_id = COALESCE(excluded.employee_id, device_sessions.employee_id),
         ip_address = excluded.ip_address,
         user_agent = excluded.user_agent,
         last_seen = excluded.last_seen`
    )
    .bind(deviceId, employeeId, ipAddress, userAgent, now);
}

async function getGlobalVersion(db: D1Database): Promise<number> {
  const row = await db
    .prepare(`SELECT global_version FROM erp_meta WHERE id = 1`)
    .first<{ global_version: number }>();
  return row?.global_version ?? 1;
}

async function handleHealth(env: Env): Promise<Response> {
  await ensureSchema(env.DB);
  const version = await getGlobalVersion(env.DB);
  return jsonResponse({
    ok: true,
    storage: 'd1',
    version,
  });
}

async function handleSyncState(request: Request, env: Env): Promise<Response> {
  await ensureSchema(env.DB);
  const now = new Date().toISOString();
  const deviceId = request.headers.get('X-Device-Id')?.trim() || '';
  const employeeId = request.headers.get('X-Employee-Id')?.trim() || null;
  const ipAddress = extractClientIp(request);
  const userAgent = request.headers.get('User-Agent')?.trim() || null;

  if (deviceId) {
    await buildDeviceUpsertStatement(
      env.DB,
      deviceId,
      employeeId,
      ipAddress,
      userAgent,
      now
    ).run();
  }

  const [metaResult, collectionsResult, devicesCountResult] = await env.DB.batch([
    env.DB.prepare(`SELECT global_version FROM erp_meta WHERE id = 1`),
    env.DB.prepare(`SELECT collection_key, payload FROM erp_collections`),
    env.DB.prepare(`SELECT COUNT(*) AS count FROM device_sessions`),
  ]);

  const versionRow = metaResult.results[0] as { global_version?: number } | undefined;
  const version = versionRow?.global_version ?? 1;

  const collections: Record<string, unknown> = {};
  for (const row of collectionsResult.results as Array<{
    collection_key: string;
    payload: string;
  }>) {
    try {
      collections[row.collection_key] = JSON.parse(row.payload);
    } catch {
      collections[row.collection_key] = row.payload;
    }
  }

  const countRow = devicesCountResult.results[0] as { count?: number } | undefined;
  const devicesCount = Number(countRow?.count ?? 0);

  return jsonResponse({
    version,
    collections,
    devicesCount,
    serverTime: now,
  });
}

function parseMutateUpdates(body: MutatePayload): SyncUpdateItem[] {
  if (Array.isArray(body.updates)) {
    const valid: SyncUpdateItem[] = [];
    for (const item of body.updates) {
      if (
        item &&
        typeof item === 'object' &&
        typeof (item as { collection?: unknown }).collection === 'string'
      ) {
        const key = (item as { collection: string }).collection.trim();
        if (key) {
          valid.push({
            collection: key,
            data: (item as { data?: unknown }).data ?? null,
          });
        }
      }
    }
    return valid;
  }

  if (typeof body.collection === 'string' && body.collection.trim()) {
    return [
      {
        collection: body.collection.trim(),
        data: body.data ?? null,
      },
    ];
  }

  return [];
}

type IdRecord = Record<string, unknown> & { id: string | number };

function isIdRecordArray(value: unknown): value is IdRecord[] {
  if (!Array.isArray(value)) return false;
  return value.every(
    (entry) =>
      entry !== null &&
      typeof entry === 'object' &&
      !Array.isArray(entry) &&
      'id' in entry &&
      (typeof (entry as { id: unknown }).id === 'string' ||
        typeof (entry as { id: unknown }).id === 'number')
  );
}

function mergeById(existing: IdRecord[], incoming: IdRecord[]): IdRecord[] {
  const incomingById = new Map<string | number, IdRecord>();
  for (const item of incoming) {
    incomingById.set(item.id, item);
  }

  const merged: IdRecord[] = [];
  const seen = new Set<string | number>();

  for (const item of existing) {
    const updated = incomingById.get(item.id);
    if (updated) {
      merged.push(updated);
    } else {
      merged.push(item);
    }
    seen.add(item.id);
  }

  for (const item of incoming) {
    if (!seen.has(item.id)) {
      merged.push(item);
      seen.add(item.id);
    }
  }

  return merged;
}

async function handleSyncMutate(request: Request, env: Env): Promise<Response> {
  await ensureSchema(env.DB);

  let body: MutatePayload;
  try {
    body = (await request.json()) as MutatePayload;
  } catch {
    return jsonResponse({ ok: false, error: 'Invalid JSON body' }, 400);
  }

  const updates = parseMutateUpdates(body);
  if (updates.length === 0) {
    return jsonResponse(
      { ok: false, error: 'Missing collection or updates payload' },
      400
    );
  }

  const mode = body.mode === 'replace' ? 'replace' : 'merge';
  const actorId =
    (typeof body.actorId === 'string' && body.actorId.trim()) ||
    request.headers.get('X-Employee-Id')?.trim() ||
    null;
  const deviceId =
    (typeof body.deviceId === 'string' && body.deviceId.trim()) ||
    request.headers.get('X-Device-Id')?.trim() ||
    '';
  const ipAddress = extractClientIp(request);
  const userAgent = request.headers.get('User-Agent')?.trim() || null;
  const updatedAt = new Date().toISOString();

  const existingPayloads = new Map<string, unknown>();
  if (mode !== 'replace') {
    const mergeKeys = Array.from(
      new Set(
        updates
          .map((u) => u.collection)
          .filter((key) => MERGEABLE_COLLECTIONS.has(key))
      )
    );
    if (mergeKeys.length > 0) {
      const placeholders = mergeKeys.map((_, idx) => `?${idx + 1}`).join(', ');
      const existingRows = await env.DB.prepare(
        `SELECT collection_key, payload FROM erp_collections WHERE collection_key IN (${placeholders})`
      )
        .bind(...mergeKeys)
        .all<{ collection_key: string; payload: string }>();

      for (const row of existingRows.results ?? []) {
        try {
          existingPayloads.set(row.collection_key, JSON.parse(row.payload));
        } catch {
          // Ignore unparseable existing payload and let incoming overwrite
        }
      }
    }
  }

  const versionRow = await env.DB.prepare(
    `UPDATE erp_meta
     SET global_version = global_version + 1
     WHERE id = 1
     RETURNING global_version`
  ).first<{ global_version: number }>();

  const version = versionRow?.global_version ?? (await getGlobalVersion(env.DB));

  const statements: D1PreparedStatement[] = [];

  for (const item of updates) {
    let finalData = item.data ?? null;
    if (mode !== 'replace' && MERGEABLE_COLLECTIONS.has(item.collection)) {
      const existingData = existingPayloads.get(item.collection);
      if (isIdRecordArray(existingData) && isIdRecordArray(finalData)) {
        finalData = mergeById(existingData, finalData);
      }
    }

    const serialized = JSON.stringify(finalData);
    statements.push(
      env.DB.prepare(
        `INSERT INTO erp_collections (collection_key, payload, version, updated_by, updated_at)
         VALUES (?1, ?2, ?3, ?4, ?5)
         ON CONFLICT(collection_key) DO UPDATE SET
           payload = excluded.payload,
           version = excluded.version,
           updated_by = excluded.updated_by,
           updated_at = excluded.updated_at`
      ).bind(item.collection, serialized, version, actorId, updatedAt)
    );
    statements.push(
      env.DB.prepare(
        `INSERT INTO sync_events (collection_key, actor_id, ip_address, version, created_at)
         VALUES (?1, ?2, ?3, ?4, ?5)`
      ).bind(item.collection, actorId, ipAddress, version, updatedAt)
    );
  }

  if (deviceId) {
    statements.push(
      buildDeviceUpsertStatement(
        env.DB,
        deviceId,
        actorId,
        ipAddress,
        userAgent,
        updatedAt
      )
    );
  }

  await env.DB.batch(statements);

  return jsonResponse({
    ok: true,
    version,
    updatedAt,
  });
}

async function handleSyncDevices(env: Env): Promise<Response> {
  await ensureSchema(env.DB);
  const result = await env.DB.prepare(
    `SELECT device_id, employee_id, ip_address, user_agent, last_seen
     FROM device_sessions
     ORDER BY last_seen DESC`
  ).all();

  const devices = result.results ?? [];
  return jsonResponse({
    devices,
    count: devices.length,
  });
}

const worker = {
  async fetch(
    request: Request,
    env: Env,
    _ctx: ExecutionContext
  ): Promise<Response> {
    const url = new URL(request.url);

    if (!url.pathname.startsWith('/api/')) {
      return env.ASSETS.fetch(request);
    }

    if (request.method === 'OPTIONS') {
      return new Response(null, { status: 204, headers: CORS_HEADERS });
    }

    try {
      if (url.pathname === '/api/health' && request.method === 'GET') {
        return await handleHealth(env);
      }

      if (url.pathname === '/api/sync/state' && request.method === 'GET') {
        return await handleSyncState(request, env);
      }

      if (url.pathname === '/api/sync/mutate' && request.method === 'POST') {
        return await handleSyncMutate(request, env);
      }

      if (url.pathname === '/api/sync/devices' && request.method === 'GET') {
        return await handleSyncDevices(env);
      }

      return jsonResponse({ ok: false, error: 'Not found' }, 404);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Internal server error';
      return jsonResponse({ ok: false, error: message }, 500);
    }
  },
};

export default worker;
