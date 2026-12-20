# KazUtil · Kazakh reading companion

[Русская версия](README.md) · [Free hosted API setup](FREE_API.md)

Highlight a Kazakh word or phrase and learn what it means **in its sentence**. Alongside the passage, the reader shows the translation, grammar, word parts, useful vocabulary and another example. Choose explanations in Russian or English.

## Try it locally

Install **Python 3.10+** (with venv), **Node.js 22.12+ LTS** (or Node 20.19+), npm and Git. In a terminal:

```sh
git clone --branch feat/kazutil-reader https://github.com/daniiluri/kazutil.git
cd kazutil
python3 run.py
```

On Windows, use `py run.py` if `python3` is unavailable. The launcher creates a project virtual environment, installs pinned backend dependencies and builds the frontend from its npm lockfile. First launch requires internet for dependencies. Visit **http://127.0.0.1:8000**, keep the terminal open, and press Ctrl+C to stop. If that port is used, run `python3 run.py --port 8100`.

**First test (no account or API key):** In *Мен мектептен үйге келдім.*, highlight **мектептен** (or choose its shortcut), then click **Explain**. Russian should show **из школы**, with the ablative ending **-тен**. Switch to **EN** and click **Explain** again to get **from school**. Try **үйге** and **келдім** next.

**Demo mode is deliberately small.** It contains six authored readings: three words in that sample, in two languages. It does not guess at other passages. For arbitrary pasted Kazakh, enable AI mode below.

## Free hosted AI for your passages

The UI starts in Russian. The interface and explanation language controls are independent; both support English and Russian. For arbitrary text, [create a free-project Gemini key](https://aistudio.google.com/apikey), stop the app and run `python3 run.py --gemini`. Paste the key into the terminal's hidden prompt (not into chat): it lives only in memory for this session. Use a Free Tier project without billing attached. See [eligibility and persistent setup](FREE_API.md). The backend holds the key, and the model runs on the provider's servers. No local model downloads, VPS or paid subscription are required for that preset. Availability and quotas are provider-controlled.

## Alternative compatible AI endpoint

1. Stop the server. Copy `backend/.env.example` to `backend/.env`.
2. Set `KAZUTIL_MODE=ai`, `KAZUTIL_BASE_URL` to your trusted provider's **OpenAI-compatible API base**, `KAZUTIL_MODEL` to a model ID your account can access, and `KAZUTIL_API_KEY` to your API key. The provider must support **chat completions and JSON object output**. A locally running compatible provider may use HTTP on loopback and omit the key; remote endpoints require HTTPS and a key.
3. Rerun `python3 run.py`. Check the header says **AI mode**, paste a paragraph, select a word or phrase, choose RU or EN and click Explain.

The key belongs on the backend only. Never add it to frontend code, a Git commit or a screenshot. The app keeps the passage in memory and does not store reading history. In AI mode, clicking Explain sends the selection and its surrounding sentence (not the entire passage unless it is the sentence), plus your language choice, to the configured provider. Provider usage charges and retention policies may apply. Generated translations and grammatical analyses can be wrong. Keep this server on loopback; it has no login and is not intended for public hosting.

## Project map

- `frontend/`: React, TypeScript, Vite. The textarea captures exact selection offsets and extracts sentence context, including keyboard selections. The reader handles empty, loading, unsupported-demo and error states.
- `backend/app.py`: FastAPI input/output schemas and a server-side model adapter; `backend/demo.py`: offline bilingual reference examples.
- `kazutil_server.py`: same-origin application and compiled frontend. `run.py`: one-command local launcher.
- No database, browser extension, public hosting or model training in this version.

### API

`GET /health` returns the configured mode and provider status, without secrets.

`POST /explain` with `Content-Type: application/json`:

```json
{"selection":"мектептен","context":"Мен мектептен үйге келдім.","language":"ru"}
```

The result includes `source` (demo/ai), `translation`, `grammar`, `morphology` (part/meaning), `vocabulary` (word/meaning) and `examples` (kazakh/translation). The selection must be part of the context. Limits: 500 characters for the selection; 3,000 for its context.

### Development and tests

After the first launch, start the backend from the repository root:

```sh
(cd backend && ../.venv/bin/python -m uvicorn app:app --reload --port 8000)
```

In a second terminal, run `cd frontend && npm run dev`; open the localhost URL printed by Vite. Its dev server proxies `/health` and `/explain` to the API. To run the backend suite (including simulated provider success, malformed responses and failures), from the root:

```sh
(cd backend && ../.venv/bin/python -m unittest discover -s tests -v)
(cd frontend && npm test && npm run build)
```

For the optional browser regression suite, start the normal demo via `python3 run.py`. In a separate terminal, from the root:

```sh
.venv/bin/python -m pip install playwright
.venv/bin/python -m playwright install chromium
.venv/bin/python tests/reader_smoke.py
```

Use `CHROMIUM_PATH` for an existing Chromium executable, or `KAZUTIL_TEST_URL` for another local port. On Windows, use `.venv\Scripts\python.exe` in place of `.venv/bin/python` and run commands from the indicated directories. No provider key is needed for any of these tests.
