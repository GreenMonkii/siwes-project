# Office Records Management System

A minimal, clean office record management application built with Express, TypeScript, and SQLite.

## Features

- Add office records (company, address, city, contact person, phone, email)
- View all saved records in a clean table
- JSON API endpoint for external access
- Minimalistic flat UI with FigTree Google Font
- SQLite database for data persistence

## Tech Stack

- **Backend**: Express.js, TypeScript
- **Database**: SQLite (better-sqlite3)
- **Templates**: EJS
- **Styling**: Pure CSS (minimal, flat design)
- **Dev Tools**: Nodemon, ts-node

## Project Structure

```
siwes-project/
├── src/
│   ├── css/
│   │   └── styles.css          # Minimal flat styles
│   ├── data/
│   │   └── offices.db          # SQLite database (auto-created)
│   ├── templates/
│   │   ├── form.ejs            # Form page
│   │   ├── records.ejs         # Records list page
│   │   └── error.ejs           # Error page
│   ├── public/                 # Static assets
│   └── index.ts                # Main server file
├── dist/                       # Compiled JavaScript (after build)
├── package.json
├── tsconfig.json
└── nodemon.json
```

## Setup

### Prerequisites

- Node.js v18+ (tested on v22.17.1)
- npm (recommended over pnpm for native module compatibility)

### Installation

1. Clone the repository or download the project

2. Install dependencies:
```bash
npm install
```

## Usage

### Development Mode

Run with hot reload (watches for file changes):
```bash
npm run dev
```

The server will start at `http://localhost:8000`

### Production Build

1. Compile TypeScript to JavaScript:
```bash
npm run build
```

2. Run the compiled version:
```bash
npm start
```

## Available Routes

- `GET /` - Redirects to the form
- `GET /form` - Display the form to add a new office record
- `POST /form` - Submit a new office record
- `GET /records` - View all saved office records
- `GET /api/records` - JSON API endpoint (returns all records)

## Database Schema

The `offices` table contains:

| Field           | Type    | Required |
|----------------|---------|----------|
| id             | INTEGER | Auto     |
| company        | TEXT    | Yes      |
| address        | TEXT    | No       |
| city           | TEXT    | No       |
| contact_person | TEXT    | No       |
| phone          | TEXT    | No       |
| email          | TEXT    | No       |
| created_at     | TEXT    | Auto     |

## Environment Variables

- `PORT` - Server port (default: 8000)

Example:
```bash
PORT=3000 npm run dev
```

## Notes

- Database file is stored at `src/data/offices.db`
- Use **npm** instead of pnpm for better native module build support
- The app uses `better-sqlite3` for synchronous, fast SQLite operations
- All templates use the FigTree font from Google Fonts

## Scripts

- `npm run dev` - Start development server with hot reload
- `npm run build` - Compile TypeScript to JavaScript
- `npm start` - Run production build
- `npm test` - Run tests (not implemented yet)

## License

ISC