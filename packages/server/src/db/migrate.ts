import { CREATE_LINKS_TABLE } from './schema.js';

interface MinDB { run(sql: string): void; }

export function migrate(db: MinDB): void {
  db.run(CREATE_LINKS_TABLE);
  console.log('[db] Migration complete');
}
