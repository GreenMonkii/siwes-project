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
const dbPath = path.join(dataDir, "devices.db");

// Create data directory if it doesn't exist
if (!fs.existsSync(dataDir)) {
  fs.mkdirSync(dataDir, { recursive: true });
}

// Initialize database
const db = new Database(dbPath);

// Create devices table
db.exec(`
  CREATE TABLE IF NOT EXISTS devices (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    model TEXT NOT NULL,
    quantity INTEGER NOT NULL,
    serial_number TEXT NOT NULL,
    date TEXT NOT NULL,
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
    title: "Add Device Record",
    font: "FigTree",
  });
});

app.post(
  "/form",
  asyncHandler(async (req: Request, res: Response) => {
    const { name, model, quantity, serial_number, date } = req.body || {};

    // Validate required fields
    if (!name || typeof name !== "string" || name.trim() === "") {
      return res.status(400).render("form", {
        title: "Add Device Record",
        error: "Device name is required.",
        form: { name, model, quantity, serial_number, date },
        font: "FigTree",
      });
    }

    if (!model || typeof model !== "string" || model.trim() === "") {
      return res.status(400).render("form", {
        title: "Add Device Record",
        error: "Model is required.",
        form: { name, model, quantity, serial_number, date },
        font: "FigTree",
      });
    }

    if (!quantity || isNaN(Number(quantity)) || Number(quantity) < 1) {
      return res.status(400).render("form", {
        title: "Add Device Record",
        error: "Valid quantity is required.",
        form: { name, model, quantity, serial_number, date },
        font: "FigTree",
      });
    }

    if (
      !serial_number ||
      typeof serial_number !== "string" ||
      serial_number.trim() === ""
    ) {
      return res.status(400).render("form", {
        title: "Add Device Record",
        error: "Serial number is required.",
        form: { name, model, quantity, serial_number, date },
        font: "FigTree",
      });
    }

    if (!date || typeof date !== "string" || date.trim() === "") {
      return res.status(400).render("form", {
        title: "Add Device Record",
        error: "Date is required.",
        form: { name, model, quantity, serial_number, date },
        font: "FigTree",
      });
    }

    // Insert new record
    const stmt = db.prepare(`
      INSERT INTO devices
        (name, model, quantity, serial_number, date)
      VALUES (?, ?, ?, ?, ?)
    `);

    stmt.run(
      name.trim(),
      model.trim(),
      Number(quantity),
      serial_number.trim(),
      date.trim(),
    );

    res.redirect("/records");
  }),
);

app.get(
  "/records",
  asyncHandler(async (req: Request, res: Response) => {
    const stmt = db.prepare(`
      SELECT id, name, model, quantity, serial_number, date, created_at
      FROM devices ORDER BY created_at DESC
    `);

    const rows = stmt.all();

    res.render("records", {
      title: "Device Records",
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
      SELECT id, name, model, quantity, serial_number, date, created_at
      FROM devices ORDER BY created_at DESC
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
