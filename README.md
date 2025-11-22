# EduStream AI - Local Setup Guide

## Prerequisites
1. **Node.js**: Install from [nodejs.org](https://nodejs.org/).
2. **Visual Studio Code**: Recommended editor.

## Folder Structure
Manually organize your files like this:

```
edustream-app/
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/     <-- Copy all component files here
│   │   ├── services/       <-- Copy geminiService.ts here
│   │   ├── App.tsx
│   │   ├── index.tsx       <-- Entry point
│   │   ├── types.ts
│   │   └── constants.ts
│   ├── index.html
│   ├── package.json
│   └── vite.config.ts
│
└── backend/
    ├── controllers/
    ├── routes/
    ├── server.js
    └── package.json
```

## Installation & Running

### 1. Backend (API Server)
The backend handles file uploads and data management.

```bash
cd backend
npm install
npm start
```
*Server will run on http://localhost:5000*

### 2. Frontend (React App)
The user interface.

```bash
cd frontend
npm install
npm run dev
```
*App will run on http://localhost:5173*

## API Keys
Create a `.env` file in the `frontend` folder to use the Gemini AI features:

```env
VITE_API_KEY=your_google_gemini_api_key_here
```
