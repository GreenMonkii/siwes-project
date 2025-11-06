import Database from "better-sqlite3";
import express, { NextFunction, Request, Response } from "express";
import fs from "fs";
import path from "path";

const app = express();
const PORT = Number(process.env.PORT || 8000);

// Setup paths for templates, static files, and database
const templatesDir = path.join(__dirname, "templates");
const cssDir = path.join(__dirname, "css");
const publicDir = path.join(__dirname, "public");
const dataDir = path.join(__dirname, "data");
const dbPath = path.join(dataDir, "offices.db");

// Create data directory if it doesn't exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
const db = new Database(dbPath);

// Create offices table
db.exec(`
  CREATE TABLE IF NOT EXISTS offices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    company TEXT NOT NULL,
    address TEXT,
    city TEXT,
    contact_person TEXT,
    phone TEXT,
    email TEXT,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

// Configure Express
app.set("view engine", "ejs");
app.set("views", templatesDir);

app.use(express.urlencoded({ extended: false }));
app.use(express.json());
app.use("/css", express.static(cssDir));
app.use("/public", express.static(publicDir));

// Wrapper to handle async route errors
function asyncHandler(
  fn: (req: Request, res: Response, next: NextFunction) => Promise<any>,
) {
  return (req: Request, res: Response, next: NextFunction) => {
    fn(req, res, next).catch(next);
  };
}

// Routes
app.get("/", (req: Request, res: Response) => {
  res.redirect("/form");
});

app.get("/form", (req: Request, res: Response) => {
  res.render("form", {
    title: "Add Office Record",
    font: "FigTree",
  });
});

app.post(
  "/form",
  asyncHandler(async (req: Request, res: Response) => {
    const { company, address, city, contact_person, phone, email } =
      req.body || {};

    // Validate required field
    if (!company || typeof company !== "string" || company.trim() === "") {
      return res.status(400).render("form", {
        title: "Add Office Record",
        error: "Company name is required.",
        form: { company, address, city, contact_person, phone, email },
        font: "FigTree",
      });
    }

    // Insert new record
    const stmt = db.prepare(`
      INSERT INTO offices
        (company, address, city, contact_person, phone, email)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      company.trim(),
      address ? String(address).trim() : null,
      city ? String(city).trim() : null,
      contact_person ? String(contact_person).trim() : null,
      phone ? String(phone).trim() : null,
      email ? String(email).trim() : null,
    );

    res.redirect("/records");
  }),
);

app.get(
  "/records",
  asyncHandler(async (req: Request, res: Response) => {
    const stmt = db.prepare(`
      SELECT id, company, address, city, contact_person, phone, email, created_at
      FROM offices ORDER BY created_at DESC
    `);

    const rows = stmt.all();

    res.render("records", {
      title: "Office Records",
      records: rows,
      font: "FigTree",
    });
  }),
);

// JSON API endpoint for records
app.get(
  "/api/records",
  asyncHandler(async (req: Request, res: Response) => {
    const stmt = db.prepare(`
      SELECT id, company, address, city, contact_person, phone, email, created_at
      FROM offices ORDER BY created_at DESC
    `);

    const rows = stmt.all();

    res.json({ count: rows.length, records: rows });
  }),
);

// Error handler
app.use((err: any, req: Request, res: Response, _next: NextFunction) => {
  console.error("Unhandled error:", err);

  if (res.headersSent) {
    return;
  }

  try {
    res.status(500).render("error", {
      title: "Error",
      message: err?.message || "Internal error",
      stack: err?.stack,
      status: err?.status || 500,
    });
  } catch (renderErr) {
    res.status(500).send("Internal Server Error");
  }
});

// Start server
app.listen(PORT, () => {
  console.log(`Server listening: http://localhost:${PORT}`);
  console.log(`Templates: ${templatesDir}`);
  console.log(`CSS: ${cssDir}`);
  console.log(`Database: ${dbPath}`);
});

// Graceful shutdown
process.on("SIGINT", () => {
  db.close();
  process.exit(0);
});
