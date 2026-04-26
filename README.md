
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

  