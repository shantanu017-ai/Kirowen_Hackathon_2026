// Minimal type shim matching sql.js Database API surface we use
export interface Statement {
  run(...params: unknown[]): void;
  get(...params: unknown[]): unknown;
  all(...params: unknown[]): unknown[];
  free(): void;
}

export interface Database {
  run(sql: string, params?: unknown[]): void;
  prepare(sql: string): Statement;
  exec(sql: string): void;
  export(): Uint8Array;
  close(): void;
}
