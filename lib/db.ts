import mysql from "mysql2/promise";
import { SEED_ENTRIES, SEED_SETTINGS } from "./seed";
import { DEFAULT_SECTIONS } from "./schema";

declare global {
  // eslint-disable-next-line no-var
  var __sadyPool: mysql.Pool | undefined;
  // eslint-disable-next-line no-var
  var __sadyReady: Promise<void> | undefined;
}

function makePool() {
  const url = process.env.DATABASE_URL;
  const common = {
    connectionLimit: 5,
    charset: "utf8mb4",
    waitForConnections: true,
    enableKeepAlive: true,
  } as const;
  if (url) return mysql.createPool({ uri: url, ...common });
  return mysql.createPool({
    host: process.env.DB_HOST || "127.0.0.1",
    port: Number(process.env.DB_PORT || 3306),
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME,
    ...common,
  });
}

export function pool() {
  if (!globalThis.__sadyPool) globalThis.__sadyPool = makePool();
  return globalThis.__sadyPool;
}

const SCHEMA = [
  `CREATE TABLE IF NOT EXISTS settings (
     k VARCHAR(64) PRIMARY KEY,
     v JSON NOT NULL,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
   ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS entries (
     id INT AUTO_INCREMENT PRIMARY KEY,
     collection VARCHAR(40) NOT NULL,
     data JSON NOT NULL,
     sort INT NOT NULL DEFAULT 0,
     visible TINYINT(1) NOT NULL DEFAULT 1,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
     updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
     INDEX idx_collection (collection, sort)
   ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS media (
     id INT AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(255) NOT NULL,
     mime VARCHAR(64) NOT NULL,
     size INT NOT NULL,
     width INT NULL,
     height INT NULL,
     body LONGBLOB NOT NULL,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
  `CREATE TABLE IF NOT EXISTS messages (
     id INT AUTO_INCREMENT PRIMARY KEY,
     name VARCHAR(160) NOT NULL,
     email VARCHAR(190) NULL,
     phone VARCHAR(60) NULL,
     subject VARCHAR(200) NULL,
     body TEXT NOT NULL,
     is_read TINYINT(1) NOT NULL DEFAULT 0,
     created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
   ) CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci`,
];

async function setup() {
  const p = pool();
  for (const sql of SCHEMA) await p.query(sql);
  // Seed once, on an empty database.
  const [rows] = await p.query("SELECT COUNT(*) AS n FROM settings");
  if (Number((rows as { n: number }[])[0].n) === 0) {
    await p.query("INSERT INTO settings (k, v) VALUES (?, ?), (?, ?)", [
      "site",
      JSON.stringify(SEED_SETTINGS),
      "sections",
      JSON.stringify(DEFAULT_SECTIONS),
    ]);
    const [er] = await p.query("SELECT COUNT(*) AS n FROM entries");
    if (Number((er as { n: number }[])[0].n) === 0) {
      for (const [collection, list] of Object.entries(SEED_ENTRIES)) {
        let sort = 0;
        for (const item of list) {
          sort += 10;
          await p.query("INSERT INTO entries (collection, data, sort) VALUES (?, ?, ?)", [
            collection,
            JSON.stringify(item),
            sort,
          ]);
        }
      }
    }
  }
}

/** Ensures tables exist (and seeds a fresh database) before the first query. */
export async function db() {
  if (!globalThis.__sadyReady) {
    globalThis.__sadyReady = setup().catch((e) => {
      globalThis.__sadyReady = undefined;
      throw e;
    });
  }
  await globalThis.__sadyReady;
  return pool();
}

export function parseJson<T>(v: unknown, fallback: T): T {
  if (v == null) return fallback;
  if (typeof v === "string") {
    try {
      return JSON.parse(v) as T;
    } catch {
      return fallback;
    }
  }
  return v as T;
}
