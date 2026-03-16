# Prompt Companion

A Chrome extension (Manifest V3) that turns short descriptions into polished prompts for video, image, writing, and code. It uses a local Node.js backend with an LLM (OpenAI-compatible API) to generate and refine prompts. Supports inserting the result into the current page or copying to clipboard.

**Repository:** [https://github.com/LinneaLiny/Prompt-Companion](https://github.com/LinneaLiny/Prompt-Companion)

---

## What it does

- **Input:** You type what you want (e.g. “帮我改简历，目标数据科学岗位，英文、专业语气”).
- **AI Insight:** As you type (after ~700ms pause), the extension suggests **detected intent**, **details to add** (e.g. role, language, style), and **clickable chips** that append to your text.
- **Quick add:** A dynamic list of suggestion chips based on the detected task (e.g. for “resume editing”: Target role, Language, Style, Focus area). Chips follow the **output language** setting (EN / 中文).
- **Generate:** One click sends your description + detected intent + chosen chips to the backend; the LLM returns a structured prompt in the selected output language.
- **Preview & actions:** Copy, save to Favorites, or insert the prompt into the active tab (e.g. ChatGPT input). History and Favorites are stored in the extension.

---

## Features

| Feature | Description |
|--------|-------------|
| **Domains** | Video, Image, Writing, Code, Other |
| **AI Insight** | Detected intent, suggested details, phrase chips; appears after you pause typing (6+ chars, ~700ms). Only on main view, not in History/Favorites. |
| **Quick add** | Task-based chips (e.g. tone, audience, length for email; role, language, style for resume). Language follows “Prompt output language” in Settings. |
| **Generate** | Uses intent + chips + input/output language to produce a clear, structured prompt. |
| **Preview** | Copy, Save to Favorites, Regenerate; optional revision buttons (e.g. “更详细”, “更简短”). |
| **Insert into page** | Injects the prompt into the focused input/textarea/contenteditable on the current tab. |
| **Favorites & History** | Stored locally; from History you can re-use input or add to Favorites with instant feedback (Saved / Already in Favorites / Removed). |
| **Settings** | UI language (EN / 中文), Prompt output language (EN / 中文), Replay tutorial. |
| **Onboarding** | Optional interactive tutorial (spotlight on input → AI Insight → Generate → result area). |

---

## Project structure

```
Prompt-Companion/
├── extension/                 # Chrome extension (MV3)
│   ├── manifest.json
│   ├── popup.html
│   ├── background.js          # Handles "Insert into page"
│   ├── content.js
│   ├── assets/                # Built popup (after npm run build)
│   │   ├── index.html
│   │   ├── popup.css
│   │   └── popup-popup.js
│   └── popup-src/             # React popup source
│       ├── src/
│       │   ├── App.jsx
│       │   ├── api.js
│       │   ├── suggestions.js # Rule-based AI Insight (intent, tags, chips)
│       │   ├── storage.js
│       │   ├── i18n.js
│       │   └── ...
│       ├── package.json
│       ├── vite.config.js
│       └── tailwind.config.js
├── backend/                   # Node.js API
│   ├── server.js              # Express, CORS, rate limit
│   ├── routes.js              # POST /generate, POST /revise
│   ├── llm.js                 # OpenAI-compatible LLM (API key server-side only)
│   ├── domains/
│   │   └── index.js           # Domain prompts & output schema
│   ├── .env                   # Not in repo; copy from .env.example
│   └── package.json
└── README.md
```

---

## Prerequisites

- **Node.js** (e.g. 18+)
- **Chrome** (or another Chromium browser)
- An **OpenAI API key** (or any OpenAI-compatible API key; key is used only on the backend)

---

## Quick start

### 1. Backend

```bash
cd backend
cp .env.example .env
# Edit .env and set OPENAI_API_KEY=your_key
npm install
npm start
```

Default: `http://localhost:3000`. Optional in `.env`:

- `OPENAI_API_KEY` — **required**
- `OPENAI_MODEL` — default `gpt-4o-mini`
- `PORT` — default `3000`

### 2. Extension (build popup)

```bash
cd extension/popup-src
npm install
npm run build
```

Output is written to `extension/assets/` (`popup-popup.js`, `popup.css`, `index.html`).

### 3. Load the extension in Chrome

1. Open `chrome://extensions/`
2. Turn on **Developer mode**
3. Click **Load unpacked** and select the **`extension`** folder (the one that contains `manifest.json` and `popup.html`)

The popup calls `http://localhost:3000` for `/generate` and `/revise`. Ensure the backend is running and that `extension/manifest.json` has `host_permissions` for `http://localhost:3000/*` (or your `PORT`).

---

## API (backend)

- **POST /generate**  
  Body: `{ domain, user_text, page_url?, output_language?, preferences? }`  
  `preferences` can include: `detected_intent`, `tags` (chips), `input_language`, `output_language` to improve prompt accuracy.  
  Response: `{ prompt, negative_prompt?, settings?, questions? }`

- **POST /revise**  
  Body: `{ domain, prompt, revision_intent }`  
  Response: `{ prompt, negative_prompt?, settings? }`

- **GET /health**  
  Response: `{ ok: true }`

---

## License

See repository for license information.
