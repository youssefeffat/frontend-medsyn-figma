
  # medsyn'ia  green

  This is a code bundle for medsyn'ia  green. The original project is available at https://www.figma.com/design/S9miHZxpgFT0NWW2WTNsaX/medsyn-ia--green.

  ## Running the code

  Run `npm i` to install the dependencies.

  Run `npm run dev` to start the development server.
 
  ## Deploying to Netlify

  This project is a Vite-based React app. To deploy on Netlify you can either connect the repository in the Netlify UI or use the included configuration files.

  Recommended settings in the Netlify site settings:
  - Build command: `npm run build`
  - Publish directory: `dist`
  - Branch to deploy: `main`

  Steps (Netlify UI):
  1. Create an account (if needed) and go to Sites → New site → Import from Git.
  2. Connect your GitHub account and select the `youssefeffat/frontend-medsyn-figma` repository.
  3. When prompted, set the build command to `npm run build` and the publish directory to `dist`.
  4. Deploy the site — Netlify will run the build and publish the `dist` folder.

  Notes:
  - The repository contains `netlify.toml` with the build/publish settings and a SPA redirect rule. The file `public/_redirects` will be copied into the build output to ensure client-side routing works (`/* /index.html 200`).
  - If you use `pnpm` locally and want Netlify to install with pnpm, either add a `pnpm-lock.yaml` or configure the Netlify build command to run `corepack enable && pnpm install && pnpm build`.
    - If your backend is hosted separately, set the environment variable `VITE_API_BASE_URL` to the API base URL (for example `https://api.medsyn.example`). The frontend will use this value when calling the API. On Netlify, add this under Site → Settings → Build & deploy → Environment.

    ## Backend integration (MedSyn API)

    This frontend now includes client utilities to talk to the MedSyn backend (auth, upload, polling, document generation).

    Quick local test:
    1. Create a `.env.local` file in the project root with:

    ```
    VITE_API_BASE_URL=https://api.example.com
    ```

    2. Run the app:
    ```
    npm install
    npm run dev
    ```

    3. In the UI: log in with your doctor credentials (calls `/api/auth/login`), then start a consultation and stop recording — the audio will be uploaded to `/api/process-consultation`, the UI will poll `/api/status/{job_id}` and show the generated report in the Review screen when ready.

    Notes and troubleshooting:
    - Ensure your backend allows CORS from your frontend origin.
    - The recorder uses `audio/webm` in the browser — confirm your backend accepts this format or adapt the recorder to match an accepted audio format.
    - The frontend reads the API base from `VITE_API_BASE_URL`.

    Environment variables
    - `.env.example`: example file with recommended variables. Copy to `.env` for local development and update values.
    - Main variables:
      - `VITE_API_BASE_URL` — Backend base URL (e.g. `http://localhost:8000` or `https://api.medsyn.example`). The frontend prepends endpoint paths like `/api/auth/login` to this base.
      - `VITE_RECORDING_MIME_TYPE` — Recording MIME type given to `MediaRecorder` and used for upload (default `audio/webm`). Ensure backend accepts this format.
      - `VITE_RECORDING_EXT` — File extension to use when uploading (default `webm`).
      - `VITE_POLL_INTERVAL_MS` — Poll interval in milliseconds while waiting for backend processing jobs (default `2000`).
      - `VITE_APP_TITLE` — App title used for builds/branding.

    Security note
    - Do NOT commit secrets (tokens, API keys) into `.env`. Use `.env` locally and add any CI/CD secrets via your provider (Netlify, GitHub Actions secrets, etc.). `.env` is added to `.gitignore` by default in this repo.


  