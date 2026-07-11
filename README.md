# Spandan — AI-powered Quiz Generation & Live Polling

Convert lecture audio, PDFs, and slide decks into vetted multiple-choice quizzes, then deliver them live to students with real-time scoring.

**Key highlights**

- Automated question generation from lecture audio (Whisper transcription), PDFs and presentations.
- LLM-powered question & distractor generation with teacher approval workflow.
- Real-time quiz delivery, responses, and leaderboards via Socket.IO.
- Role-based access (Teacher / Student), rooms, and session management.
- **New:** Poll-ready alerts with a buzzer sound and a prominent on-screen “Poll is coming!” message before a poll starts.
- **New:** Students can answer instantly by clicking an option, and can also answer by speaking an option name using voice input.
- **New:** Copy Protection Mode blocks copying live poll questions, closes the poll for that student, and notifies the teacher with real-time alerts and analytics.

## Features

- Authentication: JWT-based login and role management.
- Content ingestion: Upload audio, PDFs, or presentations to auto-extract content.
- Transcription: Whisper-based audio → text pipeline for lecture recordings.
- Question generation: LLM creates multiple-choice questions and plausible distractors.
- Approval workflow: Teachers review and edit auto-generated questions before publishing.
- Real-time delivery: Live quizzes, response collection, and leaderboards via Socket.IO.
- Persistence: MongoDB (Mongoose) stores users, rooms, questions, responses, and transcripts.
- Timed polls: Teachers can configure poll durations; the frontend shows a live countdown and auto-submits answers when the timer expires (Socket.IO-powered).
- Poll alerts: Before a poll begins, students hear a buzzer and see a clear “Poll is coming!” notification on screen.
- Instant answering: Selecting an option submits the answer immediately without needing a separate submit button.
- Voice answering: Students can answer by speaking an option label such as “A”, “B”, or the option text itself.
- Copy Protection Mode: Teachers can enable copy protection during live polls to block copying, trigger a configured response action, show a full-screen warning to the student, and alert the teacher in real time.

## Architecture & Tech

- Frontend: React + Vite, TailwindCSS, Zustand, Socket.IO client
- Backend: Node.js, Express, Socket.IO server
- Database: MongoDB (Mongoose)
- Speech-to-text: Whisper (Xenova Transformers or hosted Whisper)
- LLMs: OpenAI or compatible LLMs for question generation (configurable)

## Quick Start

1. Install dependencies

```bash
# Install root and workspace packages
npm run install:all
```

2. Configure environment (copy and edit `backend/.env`)

```env
PORT=3001
MONGODB_URI=mongodb://localhost:27017/spandan
JWT_SECRET=your-secret-key
OPENAI_API_KEY=sk-...         # or other LLM provider credentials
WHISPER_MODELS_DIR=./models   # if running Whisper locally
```

3. Run in development

```bash
npm run dev
```

4. Build frontend for production

```bash
npm run build --workspace=frontend
```

## Usage (developer / teacher flow)

1. Teacher uploads lecture audio, PDF, or slides via the UI or API.
2. Backend transcribes audio (Whisper) and extracts text content from documents.
3. LLM generates multiple-choice questions and distractors from the extracted content.
4. Generated items appear in the teacher's approval queue; teacher edits/approves.
5. Approved questions are published to a room; students join and take the quiz live via Socket.IO.
6. For timed polls, students see a live countdown in the UI; when the timer elapses the frontend automatically submits any selected answers so results can be processed immediately.

## Testing

- Backend tests live under `backend/src/__tests__`. Run the backend test suite:

```bash
cd backend
npm test
```

## Contributing

- Fork the repo, create a feature branch, run tests, and open a PR describing changes.

## Files of interest

- `backend/src/transcriptionServer.js` — audio transcription and Whisper orchestration
- `backend/src/services/questionService.js` — LLM prompt construction and question generation
 - `frontend/src/components/` — UI for uploads, approval queue, live quizzes, and timed-poll components (countdown + auto-submit)

## License

Private — maintained by the project owners.

If you'd like, I can also add a short demo walkthrough GIF and example `.env.example` file.