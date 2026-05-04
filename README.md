# Mynotebook - MERN Stack Application

A full-stack MERN app (MongoDB, Express.js, React.js, Node.js) to capture and organize notes, memories, and thoughts—now with archives, checklists, reminders, calendar export, and analytics.

## Features

- 🔐 Auth: Signup/Login, protected API routes
- 📝 Notes: Create, read, update, delete; tags, categories, colors, important flag
- �️ Archive: Archive/unarchive notes; archived notes excluded from default views
- ✅ Checklists: Add/toggle/edit/delete checklist items with progress
- ⏰ Reminders: Enable reminders per note (date/time/message) + optional email notifications
- 📆 Calendar: Export all reminders to a downloadable .ics calendar
- � Analytics: Category counts, archive stats, recent activity, checklist progress
- 🎨 UI/UX: Tailwind CSS, responsive layout, fast dev with Vite

## Tech Stack

### Backend
- Express.js, Mongoose/MongoDB
- JWT auth, bcryptjs
- nodemailer (SMTP) for emails, node-cron for scheduled reminder checks, ics for calendar export

### Frontend
- React + Vite, React Router, Tailwind CSS
- Axios, date-fns, react-hot-toast, react-hook-form, lucide-react

## Project Structure

```
mynotebook/
├── backend/               # Express API server
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── jobs/
│   ├── env.example
│   └── server.js
├── frontend/              # React app (Vite)
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── context/
│   │   └── utils/
│   └── vite.config.js
└── package.json           # Root scripts (run both)
```

## Getting Started

### Prerequisites
- Node.js (v18+)
- MongoDB (local or Atlas)

### Install dependencies

From the repo root:
- Install all: run the root install-all script
- Or install per app: run install in both backend/ and frontend/

### Environment setup

1) Backend: copy `backend/env.example` to `backend/.env` and adjust:
- MONGODB_URI=mongodb://localhost:27017/mynotebook
- JWT_SECRET=your-secret
- PORT=5000 (change to 5001 if 5000 is busy)
- Optional for email reminders: SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, EMAIL_FROM
- Optional: REMINDER_CRON (default every minute) and TZ

2) Frontend: no .env required, but the Vite dev proxy reads `VITE_BACKEND_PORT` at runtime
- If your backend is not on 5000, set `VITE_BACKEND_PORT` to match (e.g., 5001)

### Run in development

- 🤖 AI (local): Smart Summarizer, Related Notes, Semantic Search
- 🎙️ Voice-to-Text: Dictate notes using browser speech recognition

Health check: GET http://localhost:<backend-port>/api/health should return `{ status: 'OK' }` when the backend is up.

## API Endpoints (high level)
- POST `/api/auth/login` – Login (returns JWT)
- GET `/api/auth/me` – Current user
- PUT `/api/notes/:id` – Update
- DELETE `/api/notes/:id` – Delete
- PUT `/api/notes/:id/archive` – Archive a note
- PUT `/api/notes/:id/unarchive` – Unarchive a note
- PUT `/api/notes/:id/reminder/complete` – Mark reminder as done
- GET `/api/calendar.ics` – Download .ics calendar of upcoming reminders
- PATCH `/api/notes/:id/checklist/:itemId` – Update item (text/completed)
- DELETE `/api/notes/:id/checklist/:itemId` – Remove item

AI (local)
- POST `/api/ai/summarize` – { text, maxSentences? } → frequency-based bullets
- GET `/api/ai/suggestions/:id` – Related notes by TF-IDF cosine similarity
- GET `/api/ai/search?q=` – Semantic search across your notes (TF-IDF)
Analytics
- GET `/api/analytics/summary` – Aggregated stats for the signed-in user


## Troubleshooting

   - Backend: change `PORT` in `backend/.env` (e.g., 5001)
   - Frontend: Vite auto-switches (e.g., to 3001)
- Health check not responding with curl on Windows

## AI Features: How it works

- Summarizer: Scores sentences by term frequency to output top bullet points. Entirely local, no external API.
- Suggestions & Semantic search: Uses TF-IDF vectors + cosine similarity over your notes to find related content by meaning.
- Voice-to-Text: Uses the Web Speech API (available in Chrome/Edge); disabled automatically if unsupported.

Add-on idea: You can later swap the local AI endpoints to call an external LLM provider for higher quality results while keeping local fallback.
   - Try hitting `http://localhost:<backend-port>/api/health` in your browser
   - Verify the server logs show “Server running on port <PORT>” and Mongo is connected
- Emails not sending
   - Configure SMTP env vars in `backend/.env` and ensure REMINDER_CRON is set to your desired frequency

## License

This project is licensed under the MIT License.
