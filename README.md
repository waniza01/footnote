# Footnote

Ask questions about your own documents. Every answer comes with the exact line it was taken from, and if the answer isn't in the document, Footnote says so instead of guessing.

## What it does

- Reads PDF, Word, text and Markdown files in the browser
- Answers in short statements, each linked to a highlighted quote on its page
- Says "That isn't in your document" when there is no answer, and offers the closest match
- Works with several files at once
- Has light and dark themes, and works on phones
- Needs no database: closing the tab removes everything

## How it works

1. The browser reads the file and splits it into passages. The file itself is never uploaded.
2. Each question is sent to the Python API together with the passages.
3. Short documents are read whole. For long ones, a search step picks the most relevant passages.
4. The AI model answers with a quote for every statement.
5. The API looks up each quote in the document. A statement whose quote isn't there is removed. If nothing is left, the answer is "not in your document".

Step 5 proves that a quote is real. It can't prove that the model understood it correctly, which is why the source is always shown next to the answer.

## Project structure

```text
frontend/                 Next.js, React and Tailwind CSS
  app/                    Page, layout and theme colours
  components/             Shared buttons, icons and logo
  features/
    documents/            Reading files and the upload screen
    chat/                 Questions, answers and sources
    viewer/               The document page with highlights
    theme/                Light and dark mode
    workspace/            Puts the features together
backend/                  Python and FastAPI
  app/
    api/                  Routes and error responses
    core/                 Settings and shared errors
    llm/                  AI providers behind one interface
    schemas/              Request and response shapes
    services/             Search, quote checking and rate limiting
  tests/
vercel.json               Deploys both parts as one project
```

## Run it on your computer

You need Node.js 22 (20.19 also works) and Python 3.12 or newer. The commands below are for Windows PowerShell.

Start the API:

```powershell
cd backend
py -3.12 -m venv .venv
.venv\Scripts\python -m pip install --upgrade pip
.venv\Scripts\python -m pip install -e . --group dev
Copy-Item .env.example .env
.venv\Scripts\python -m uvicorn app.main:app --reload --port 8010
```

If Windows says it can't find Python 3.12, run `py --list` and use the name it shows, for example `py -V:Astral/CPython3.12 -m venv .venv`. Keep the project in a folder with a short path, such as `C:\footnote`, because Windows limits how long paths can be.

Before the last command, open `backend/.env` and paste a free key from [Google AI Studio](https://aistudio.google.com/apikey) after `GEMINI_API_KEY=`.

Start the website in a second terminal:

```powershell
cd frontend
npm install
npm run dev
```

Open http://localhost:3000.

## Switch the AI provider

Change one setting and add that provider's key:

| Provider | `LLM_PROVIDER` | Key |
| --- | --- | --- |
| Google Gemini (default) | `gemini` | `GEMINI_API_KEY` |
| Anthropic Claude | `claude` | `ANTHROPIC_API_KEY` |

To add another provider:

1. Create a file in `backend/app/llm/` with a class that extends `LanguageModel`.
2. Add it to `PROVIDERS` in `backend/app/llm/factory.py`.
3. Add its name, key and model to `backend/app/core/config.py`.

Nothing else in the app needs to change.

## Deploy to Vercel

1. Import this repository in Vercel. Keep the root directory as it is and choose the **Services** framework preset.
2. Add the environment variable `GEMINI_API_KEY`.
3. Deploy, then open `/api/health` to check that the API is running.

## Checks

```powershell
cd backend
.venv\Scripts\python -m pytest
.venv\Scripts\python -m ruff check .
```

```powershell
cd frontend
npm test
npm run lint
npm run typecheck
```

## Known limits

- Scanned PDFs have no text to read, so they aren't supported yet.
- Word and text files don't store page numbers, so their sources show a part number instead.
- The per-minute question limit is counted on each server instance. It slows down heavy use but isn't an exact global limit.
- On Gemini's free plan, Google may use the text to improve its products. Don't upload private documents.
