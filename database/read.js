import sqlite3 from "sqlite3";
import path from "path";
import { fileURLToPath } from "url";


const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const dbPath = path.join(__dirname, "database.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
  console.log("Connected to SQLite database (read)");
});

const getTablesSQL = `
  SELECT name 
  FROM sqlite_master 
  WHERE type='table' AND name NOT LIKE 'sqlite_%'
`;

db.all(getTablesSQL, [], async (err, tables) => {
  if (err) {
    console.error("Failed to fetch tables:", err.message);
    return;
  }

  console.log("\n=== DATABASE CONTENTS ===\n");

  // Process tables ONE BY ONE
  for (const table of tables) {
    await readSingleTable(table.name);
  }
});

function readSingleTable(tableName) {
  return new Promise((resolve) => {
    console.log(`--- TABLE: ${tableName} ---`);

    const sql = `SELECT * FROM ${tableName}`;

    db.all(sql, [], (err, rows) => {
      if (err) {
        console.error(`Error reading ${tableName}:`, err.message);
        console.log();
        return resolve();
      }

      if (!rows || rows.length === 0) {
        console.log("(No data)\n");
      } else {
        console.table(rows);
        console.log();
      }

      resolve();
    });
  });
}
