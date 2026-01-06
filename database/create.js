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
  console.log("Connected to SQLite database");
});

const schemasDir = path.join(__dirname, "Schemas");
const schemaFiles = fs.readdirSync(schemasDir);


for (const file of schemaFiles) {
  if (!file.endsWith(".json")) continue;

  const filePath = path.join(schemasDir, file);
  const schema = JSON.parse(fs.readFileSync(filePath, "utf-8"));

  const tableName = schema.tableName;
  const columns = schema.columns;

  if (!tableName || !Array.isArray(columns)) {
    console.log(`Skipping ${file} (invalid schema)`);
    continue;
  }

 const columnSQL = columns
  .map((col) => {
    if (!col.field) return null; // skip invalid columns

    let sqlType = "TEXT"; // default type

    if (typeof col.type === "string" && col.type.trim() !== "") {
      sqlType = col.type.toUpperCase();
    }

    let definition = `${col.field} ${sqlType}`;

    if (col.unique === true) {
      definition += " UNIQUE";
    }

    return definition;
  })
  .filter(Boolean) // remove nulls
  .join(", ");


  const sql = `
    CREATE TABLE IF NOT EXISTS ${tableName} (
      DataPk INTEGER PRIMARY KEY AUTOINCREMENT,
      ${columnSQL}
    );
  `;

  db.run(sql, (err) => {
    if (err) {
      console.error(`Error creating ${tableName}:`, err.message);
    } else {
      console.log(`Table ready: ${tableName}`);
    }
  });
}



