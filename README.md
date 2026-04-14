# NoteFlow

A full-stack Notes Application that supports Markdown editing, real-time split-screen preview, and robust management (CRUD + bonus features like debounced auto-save, dark mode, JWT auth, and a responsive glassmorphism UI).

## Features

- **Markdown Editor**: Real-time split-screen live preview with `marked` and `dompurify`.
- **Notes Management**: Create, Read, Update, and Delete your notes seamlessly.
- **Authentication**: JWT-based secure user login and registration.
- **Debounced Auto-Save**: Wait 1.5 seconds after typing to automatically save your revisions to the server.
- **Responsive UI**: Fully styled Vanilla CSS with dark mode toggle and dynamic themes.
- **Search Notes**: Title and content search.

## Tech Stack

- **Frontend**: React.js / Vite
- **Backend**: Node.js / Express
- **Database**: SQLite (direct query execution to demonstrate SQL basics)

## Setup Instructions

### 1. Prerequisites
- Node.js (v18+)
- npm or yarn

### 2. Install Dependencies

You'll need to install dependencies for both the frontend and the backend.

```bash
# Install backend dependencies
cd backend
npm install

# Install frontend dependencies
cd ../frontend
npm install
```

### 3. Configure Environment Variables

Create a `.env` file in the **`backend`** directory and add the following defaults:

```env
PORT=5000
JWT_SECRET=super_secret_for_this_assignment_only
```

*(Note: The frontend operates without `.env` by default, proxying/communicating straight to `http://localhost:5000/api`)*

### 4. Database Migrations

For this implementation, the database uses **SQLite**. Standard migrations (CREATE TABLE queries) are built directly into the server's database connection phase.
There is **no manual migration command** required—the tables (`users`, `notes`, `tags`, `note_tags`, `note_versions`) will automatically be generated in a `notes.db` file within the `backend/db/` folder on server start if they do not exist.

### 5. How to Run Locally

You must start both the backend server and the Vite development server.

**Terminal 1 (Backend):**
```bash
cd backend
npm run dev
# OR simply
node server.js
```
The console will log `Connected to the SQLite database.` and `Server is running on port 5000`.

**Terminal 2 (Frontend):**
```bash
cd frontend
npm run dev
```
Open a browser and navigate to the localhost link returned by Vite (usually `http://localhost:5173`). Enjoy!
