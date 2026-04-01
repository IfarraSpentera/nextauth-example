/**
 * lib/db.ts — SQLite Database Layer
 * =============================================================================
 *
 * WHY SQLite?
 * -----------
 * SQLite is a serverless, file-based SQL database. It's perfect for:
 *   - Learning and demos (no server setup needed)
 *   - Small apps and prototypes
 *   - Local development
 *
 * In production you would swap this for PostgreSQL, MySQL, etc.
 * The auth logic stays identical — only this file changes.
 *
 * LIBRARY: better-sqlite3
 * -----------------------
 * `better-sqlite3` is a synchronous SQLite driver for Node.js.
 * It runs only on the server (never in the browser), which is safe
 * because Next.js Server Components and API routes run in Node.js.
 *
 * TABLE STRUCTURE:
 * ----------------
 *
 *  users
 *  ├── id           INTEGER PRIMARY KEY AUTOINCREMENT
 *  ├── name         TEXT NOT NULL
 *  ├── email        TEXT UNIQUE NOT NULL
 *  ├── password     TEXT NOT NULL   ← bcrypt hash, NEVER plain text
 *  ├── role         TEXT DEFAULT 'user'   ← 'user' | 'admin'
 *  ├── created_at   TEXT DEFAULT current_timestamp
 *  └── updated_at   TEXT DEFAULT current_timestamp
 *
 *  orders
 *  ├── id           INTEGER PRIMARY KEY AUTOINCREMENT
 *  ├── user_id      INTEGER NOT NULL (FK → users.id)
 *  ├── total        REAL NOT NULL
 *  ├── status       TEXT DEFAULT 'pending'
 *  ├── items        TEXT NOT NULL   ← JSON stringified cart items
 *  └── created_at   TEXT DEFAULT current_timestamp
 *
 * =============================================================================
 */

import Database from "better-sqlite3";
import path from "path";
import bcrypt from "bcryptjs";

// ---------------------------------------------------------------------------
// 1. DATABASE CONNECTION
// ---------------------------------------------------------------------------

/**
 * Resolve the database file path from DATABASE_URL env variable.
 * Falls back to "./database.db" if not set.
 *
 * path.resolve() converts the relative path to an absolute path based on
 * the current working directory (project root when running next dev/build).
 */
const DB_PATH = path.resolve(
  process.env.DATABASE_URL?.replace("./", "") ?? "database.db"
);

/**
 * Create (or open) the SQLite database.
 *
 * `new Database(path)` opens an existing DB or creates a new one.
 * The `verbose` option logs every SQL query — helpful for learning!
 * Remove it in production to reduce noise.
 */
const db = new Database(DB_PATH, {
  // verbose: console.log, // Uncomment to see every SQL query executed
});

// Enable WAL mode for better concurrent read performance.
// (Write-Ahead Logging: allows reads while a write is happening)
db.pragma("journal_mode = WAL");

// ---------------------------------------------------------------------------
// 2. SCHEMA INITIALIZATION (runs once on startup)
// ---------------------------------------------------------------------------

/**
 * initializeDatabase()
 * --------------------
 * Creates the tables if they don't exist yet.
 * `IF NOT EXISTS` makes it safe to call multiple times — it won't
 * destroy data if the table already exists.
 *
 * This is called at the bottom of this file so it runs automatically
 * when any server-side code imports from lib/db.ts.
 */
function initializeDatabase() {
  // --- Users table ---
  db.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      name       TEXT    NOT NULL,
      email      TEXT    UNIQUE NOT NULL,
      password   TEXT    NOT NULL,
      role       TEXT    NOT NULL DEFAULT 'user',
      created_at TEXT    NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT    NOT NULL DEFAULT (datetime('now'))
    )
  `);

  // --- Orders table ---
  db.exec(`
    CREATE TABLE IF NOT EXISTS orders (
      id         INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id    INTEGER NOT NULL,
      total      REAL    NOT NULL,
      status     TEXT    NOT NULL DEFAULT 'pending',
      items      TEXT    NOT NULL,
      created_at TEXT    NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
    )
  `);

  // Seed demo users (INSERT OR IGNORE — safe to call on every startup)
  seedDemoUsers();
}

/**
 * seedDemoUsers()
 * ---------------
 * Creates demo accounts so you can test the app immediately without
 * having to register first.
 *
 * Demo accounts:
 *   admin@demo.com  / password: admin123   (role: admin)
 *   user@demo.com   / password: user123    (role: user)
 */
function seedDemoUsers() {
  // INSERT OR IGNORE: silently skip if email already exists.
  // This is safe to call multiple times (idempotent).
  const insertUser = db.prepare(`
    INSERT OR IGNORE INTO users (name, email, password, role)
    VALUES (@name, @email, @password, @role)
  `);

  // bcryptjs.hashSync() hashes the password synchronously.
  // The second argument (10) is the "salt rounds" — higher = more secure but slower.
  // 10 is the recommended default for most applications.
  insertUser.run({
    name: "Admin User",
    email: "admin@demo.com",
    password: bcrypt.hashSync("admin123", 10),
    role: "admin",
  });

  insertUser.run({
    name: "Demo User",
    email: "user@demo.com",
    password: bcrypt.hashSync("user123", 10),
    role: "user",
  });

  console.log("✅ Demo users seeded: admin@demo.com / user@demo.com");
}

// Run initialization immediately when this module is first imported
initializeDatabase();

// ---------------------------------------------------------------------------
// 3. USER QUERIES
// ---------------------------------------------------------------------------

/** TypeScript type matching the `users` table row */
export type DbUser = {
  id: number;
  name: string;
  email: string;
  password: string;
  role: string;
  created_at: string;
  updated_at: string;
};

/**
 * getUserByEmail(email)
 * ---------------------
 * Looks up a user by email address. Used during login to find the account
 * before verifying the password.
 *
 * Returns the full user row (including hashed password) or undefined.
 * We expose the password here because the auth layer needs it to verify.
 * Don't return it to the client!
 */
export function getUserByEmail(email: string): DbUser | undefined {
  return db
    .prepare("SELECT * FROM users WHERE email = ?")
    .get(email) as DbUser | undefined;
}

/**
 * getUserById(id)
 * ---------------
 * Looks up a user by their numeric ID.
 * Used by NextAuth to refresh session data.
 */
export function getUserById(id: number): DbUser | undefined {
  return db
    .prepare("SELECT * FROM users WHERE id = ?")
    .get(id) as DbUser | undefined;
}

/**
 * createUser({ name, email, password })
 * --------------------------------------
 * Inserts a new user into the database.
 * The password MUST already be hashed before calling this function.
 *
 * Returns the newly created user row.
 */
export function createUser(data: {
  name: string;
  email: string;
  password: string; // must be hashed!
}): DbUser {
  const result = db
    .prepare(
      "INSERT INTO users (name, email, password) VALUES (@name, @email, @password)"
    )
    .run(data);

  // `lastInsertRowid` gives us the auto-generated ID of the new row
  return getUserById(result.lastInsertRowid as number)!;
}

// ---------------------------------------------------------------------------
// 4. ORDER QUERIES
// ---------------------------------------------------------------------------

/** TypeScript type matching the `orders` table row */
export type DbOrder = {
  id: number;
  user_id: number;
  total: number;
  status: string;
  items: string; // JSON string
  created_at: string;
};

/**
 * getOrdersByUserId(userId)
 * --------------------------
 * Fetches all orders belonging to a specific user.
 * Returns them in reverse chronological order (newest first).
 */
export function getOrdersByUserId(userId: number): DbOrder[] {
  return db
    .prepare("SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC")
    .all(userId) as DbOrder[];
}

/**
 * createOrder({ userId, total, items })
 * ---------------------------------------
 * Creates a new order record.
 * `items` should be JSON.stringify(cartItems) — we store the cart snapshot
 * so the order history always reflects what was actually purchased.
 */
export function createOrder(data: {
  userId: number;
  total: number;
  items: object[];
}): DbOrder {
  const result = db
    .prepare(
      "INSERT INTO orders (user_id, total, items) VALUES (@userId, @total, @items)"
    )
    .run({ ...data, items: JSON.stringify(data.items) });

  return db
    .prepare("SELECT * FROM orders WHERE id = ?")
    .get(result.lastInsertRowid) as DbOrder;
}

// Export the raw db instance in case you need to run custom queries
export default db;
