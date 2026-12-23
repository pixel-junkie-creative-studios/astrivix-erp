import { DatabaseSync, type SQLInputValue } from 'node:sqlite';
import type {
  D1Database,
  D1PreparedStatement,
  D1Result,
  Env,
  ExecutionContext,
} from '../../worker/types';

function normalizeBindValue(val: unknown): SQLInputValue {
  if (val === undefined || val === null) return null;
  if (typeof val === 'boolean') return val ? 1 : 0;
  if (
    typeof val === 'string' ||
    typeof val === 'number' ||
    typeof val === 'bigint' ||
    val instanceof Uint8Array
  ) {
    return val;
  }
  return String(val);
}

function returnsRows(sql: string): boolean {
  const trimmed = sql.trim().toUpperCase();
  if (trimmed.startsWith('SELECT') || trimmed.startsWith('PRAGMA') || trimmed.startsWith('WITH')) {
    return true;
  }
  return /\bRETURNING\b/i.test(sql);
}

function cloneRow<T>(row: Record<string, unknown>): T {
  return { ...row } as T;
}

class SqliteD1PreparedStatement implements D1PreparedStatement {
  private readonly db: DatabaseSync;
  private readonly query: string;
  private readonly params: SQLInputValue[];

  constructor(db: DatabaseSync, query: string, params: SQLInputValue[] = []) {
    this.db = db;
    this.query = query;
    this.params = params;
  }

  bind(...values: unknown[]): D1PreparedStatement {
    return new SqliteD1PreparedStatement(
      this.db,
      this.query,
      values.map(normalizeBindValue)
    );
  }

  async first<T = Record<string, unknown>>(colName?: string): Promise<T | null> {
    const stmt = this.db.prepare(this.query);
    const rows = stmt.all(...this.params) as Record<string, unknown>[];
    if (rows.length === 0) return null;
    const row = cloneRow<Record<string, unknown>>(rows[0]);
    if (colName !== undefined) {
      return (row[colName] as T | undefined) ?? null;
    }
    return row as T;
  }

  async run<T = Record<string, unknown>>(): Promise<D1Result<T>> {
    const stmt = this.db.prepare(this.query);
    if (returnsRows(this.query)) {
      const rows = stmt.all(...this.params) as Record<string, unknown>[];
      return {
        results: rows.map((r) => cloneRow<T>(r)),
        success: true,
      };
    }
    const info = stmt.run(...this.params);
    return {
      results: [],
      success: true,
      meta: {
        changes: Number(info.changes),
        last_row_id: Number(info.lastInsertRowid),
      },
    };
  }

  async all<T = Record<string, unknown>>(): Promise<D1Result<T>> {
    const stmt = this.db.prepare(this.query);
    const rows = stmt.all(...this.params) as Record<string, unknown>[];
    return {
      results: rows.map((r) => cloneRow<T>(r)),
      success: true,
    };
  }

  executeSync<T = Record<string, unknown>>(): D1Result<T> {
    const stmt = this.db.prepare(this.query);
    if (returnsRows(this.query)) {
      const rows = stmt.all(...this.params) as Record<string, unknown>[];
      return {
        results: rows.map((r) => cloneRow<T>(r)),
        success: true,
      };
    }
    const info = stmt.run(...this.params);
    return {
      results: [],
      success: true,
      meta: {
        changes: Number(info.changes),
        last_row_id: Number(info.lastInsertRowid),
      },
    };
  }
}

export function createD1SqliteAdapter(sqlite: DatabaseSync): D1Database {
  sqlite.exec('PRAGMA foreign_keys = ON;');

  return {
    prepare(query: string): D1PreparedStatement {
      return new SqliteD1PreparedStatement(sqlite, query);
    },
    async batch<T = Record<string, unknown>>(
      statements: D1PreparedStatement[]
    ): Promise<D1Result<T>[]> {
      const results: D1Result<T>[] = [];
      sqlite.exec('BEGIN IMMEDIATE;');
      try {
        for (const stmt of statements) {
          if (stmt instanceof SqliteD1PreparedStatement) {
            results.push(stmt.executeSync<T>());
          } else {
            results.push(await stmt.run<T>());
          }
        }
        sqlite.exec('COMMIT;');
      } catch (err) {
        sqlite.exec('ROLLBACK;');
        throw err;
      }
      return results;
    },
    async exec(query: string): Promise<unknown> {
      sqlite.exec(query);
      return { success: true };
    },
  };
}

export function createTestWorkerEnv(): {
  sqlite: DatabaseSync;
  env: Env;
  ctx: ExecutionContext;
} {
  const sqlite = new DatabaseSync(':memory:');
  const db = createD1SqliteAdapter(sqlite);
  const env: Env = {
    DB: db,
    ASSETS: {
      async fetch(): Promise<Response> {
        return new Response('<!doctype html><html><body>Astrivix Static</body></html>', {
          status: 200,
          headers: { 'Content-Type': 'text/html; charset=utf-8' },
        });
      },
    },
  };
  const ctx: ExecutionContext = {
    waitUntil(promise: Promise<unknown>) {
      void promise;
    },
    passThroughOnException() {
      // no-op in test
    },
  };
  return { sqlite, env, ctx };
}
