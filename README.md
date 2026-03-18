# Movie Search App

A full-stack movie searching application built with Vue 3, Vite, Node.js + Express, and SQLite. It features a premium dark-mode UI with sleek animations and responsive movie grids.

## Getting Started

You will need to run both the backend server and the frontend development server simultaneously.

### 1. Start the Backend Server

Open your terminal, navigate to the `backend` folder, install dependencies, and start the server:
```bash
cd backend
npm install
npm start
```
The backend will run on `http://localhost:3000`.

### 2. Start the Frontend App

Open another terminal window, navigate to the `frontend` folder, install dependencies, and start Vite:
```bash
cd frontend
npm install
npm run dev
```
The frontend will run on `http://localhost:5173`. Open this URL in your browser to use the app!

### Features
- Search for movies via an external API (pre-configured with a public OMDB fallback)
- Stunning premium dark mode aesthetic
- Save and remove movies from your local SQLite favorites database
