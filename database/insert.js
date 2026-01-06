import fs from "fs";
import path from "path";
import sqlite3 from "sqlite3";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);


const dbPath = path.join(__dirname, "database.db");
const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error("Database connection failed:", err.message);
    process.exit(1);
  }
  console.log("Connected to SQLite database (insert)");
});


const schemasDir = path.join(__dirname, "Schemas");
const schemaFiles = fs.readdirSync(schemasDir);

for (const file of schemaFiles) {
  if (!file.endsWith(".json")) continue;

  const filePath = path.join(schemasDir, file);
  const schema = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  const tableName = schema.tableName;
  const data = schema.data;


  if (!tableName || !Array.isArray(data) || data.length === 0) {
    console.log(`Skipping ${file} (no data to insert)`);
    continue;
  }

  console.log(`Inserting data into ${tableName}`);

  for (const row of data) {
    const columns = Object.keys(row);
    const values = Object.values(row);


    if (columns.length === 0) continue;

    const placeholders = columns.map(() => "?").join(", ");

    const sql = `
      INSERT INTO ${tableName} (${columns.join(", ")})
      VALUES (${placeholders})
    `;

    db.run(sql, values, (err) => {
      if (err) {
        console.error(`Insert failed for ${tableName}:`, err.message);
      }
    });
  }
}


