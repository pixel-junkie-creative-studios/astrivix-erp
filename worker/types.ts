import type { Role, UserStatus } from '../src/types';

export interface D1Result<T = Record<string, unknown>> {
  results: T[];
  success: boolean;
  meta?: Record<string, unknown>;
}

export interface D1PreparedStatement {
  bind(...values: unknown[]): D1PreparedStatement;
  first<T = Record<string, unknown>>(colName?: string): Promise<T | null>;
  run<T = Record<string, unknown>>(): Promise<D1Result<T>>;
  all<T = Record<string, unknown>>(): Promise<D1Result<T>>;
}

export interface D1Database {
  prepare(query: string): D1PreparedStatement;
  batch<T = Record<string, unknown>>(statements: D1PreparedStatement[]): Promise<D1Result<T>[]>;
  exec?(query: string): Promise<unknown>;
}

export interface Fetcher {
  fetch(input: Request | string, init?: RequestInit): Promise<Response>;
}

export interface ExecutionContext {
  waitUntil(promise: Promise<unknown>): void;
  passThroughOnException(): void;
}

export interface Env {
  DB: D1Database;
  ASSETS: Fetcher;
}

export interface UserRow {
  id: string;
  employee_id: string;
  name: string;
  email: string;
  custom_email: string | null;
  phone: string | null;
  role: Role;
  designation: string;
  department: string;
  avatar_icon: string;
  status: UserStatus;
  joined_at: string;
  is_verified: number;
  is_co_founder: number;
  supervisor_id: string | null;
  password_hash: string;
  clocked_in: number;
  clock_in_time: string | null;
  created_at: string;
  updated_at: string;
}

export interface AuthenticatedContext {
  sessionId: string;
  user: UserRow;
  isFounder: boolean;
}
