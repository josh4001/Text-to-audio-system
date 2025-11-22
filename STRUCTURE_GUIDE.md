# EduStream AI - Project Structure Guide

Since this project was generated in a browser environment, the file structure requires a small adjustment when running locally to separate the **Frontend** (React) and **Backend** (Node/Express).

## Recommended Local Folder Structure

After downloading the files, organize them into two main folders: `frontend` and `backend`.

```text
edustream-app/
├── frontend/               <-- Move all root files here
│   ├── src/
│   ├── public/
│   ├── index.html
│   ├── package.json        (The React/Vite one)
│   ├── vite.config.ts
│   └── ...
│
└── backend/                <-- The 'backend' folder provided
    ├── controllers/
    ├── routes/
    ├── server.js
    ├── package.json        (The Node/Express one)
    └── .env
```

## Setup Instructions

### 1. Frontend Setup
1.  Navigate to the `frontend` folder.
2.  Run `npm install`.
3.  Run `npm run dev` to start the React app.

### 2. Backend Setup
1.  Navigate to the `backend` folder.
2.  Create an `uploads` folder inside `backend`.
3.  Run `npm install`.
4.  Rename `.env.example` to `.env` and add your keys.
5.  Run `npm start`.

## Connecting Them
Currently, the Frontend uses mock services (`src/services/geminiService.ts` and `App.tsx`). To fully connect them:
1.  Update the frontend `handleUploadFiles` function in `App.tsx` to use `fetch('http://localhost:5000/api/upload', ...)` instead of the local mock logic.
