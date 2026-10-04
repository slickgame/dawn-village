# Vercel playtest setup

Repository configuration is prepared; no Vercel project/deployment or live URL has been verified yet. The user installed Vercel during this batch and installation is confirmed. Its deployment operations are not exposed in the current session tool registry, so project/account operations have not yet run.

Use a dedicated project named `dawn-village-playtest` (or an available equivalent) for `slickgame/dawn-village`. Root directory: repository root. Framework: Vite. Build/output settings are in `vercel.json`: check for unresolved image LFS pointers, then `npm run build`, output `dist`; SPA refreshes rewrite to `index.html`.

For a stable personal testing URL, use `feature/mission-routes-v33` as the deployment branch in this dedicated playtest project. Do not merge PR #38 or change the main repository branch. A stable project/branch URL is preferable to changing per-commit URLs because campaign saves use browser localStorage and remain scoped to their origin and browser.

Enable Git Large File Storage in Vercel Project Settings → Git before the playable deployment. This is a project/account setting, not something the committed vercel.json enables. Redeploy after enabling it. Original Jōnin, Genin and UI art must hydrate from Git LFS; the local source restoration lacks some of those originals. The build check rejects image pointer text, but it does not replace a full build or rendered asset inspection.

Use the existing repository dependency install (`npm install`; no lockfile currently exists). No backend or new environment secrets are required by this static frontend. Do not paste account tokens into chat or repository files. Project creation, LFS activation and the actual deployment still need to be performed through Vercel. If connector operations remain unavailable, browser fallback requires the user’s approval under the browser tool instructions.

Once deployment operations are accessible: inspect existing projects to avoid duplication, connect the repo, enable LFS, deploy the current working branch, inspect the build result, then verify the title/creator/art and a new-game save/refresh on the live URL. Retain existing deployment access settings; this batch makes no paid-plan or domain changes. Do not claim a successful playable deployment until those checks succeed.

Official references checked 2026-10-04:
- https://vercel.com/docs/frameworks/frontend/vite
- https://vercel.com/docs/project-configuration/git-settings
- https://vercel.com/docs/project-configuration/vercel-json
