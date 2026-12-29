import { mkdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { DatabaseSync } from "node:sqlite";

// เก็บ connection ไว้ใน globalThis เพื่อไม่ให้เปิดซ้ำตอน hot reload
const globalForDb = globalThis as unknown as { db?: DatabaseSync };

export function getDb(): DatabaseSync {
  if (!globalForDb.db) {
    const file =
      process.env.DATABASE_PATH ?? path.join(process.cwd(), "data", "app.db");
    mkdirSync(path.dirname(file), { recursive: true });

    const db = new DatabaseSync(file);
    db.exec("PRAGMA busy_timeout = 5000");
    db.exec(readFileSync(path.join(process.cwd(), "db", "schema.sql"), "utf8"));
    globalForDb.db = db;
  }
  return globalForDb.db;
}
