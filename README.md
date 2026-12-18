# ScorchX

ScorchX is a minimal, local-first challenge and distraction tracker. Set a personal goal, choose a challenge length, record daily check-ins, and track distraction or other daily metrics. It runs as a static web app and does not require accounts or a hosted backend.

## For new users

On first opening ScorchX, enter a name, age, goal, optional reason and focus area, and choose a challenge duration. A built-in rules-based planner polishes the goal and suggests a few daily actions directly in the browser. No LLM or external API is used.

The dashboard includes a challenge date and day count, streak calendar and check-in, goal and suggested actions, daily practical prompts, a distraction graph, up to two custom graphs, and a recap image once the streak qualifies. The profile menu includes reset, import, export, and log out. Logging out returns to setup while retaining saved data; reset clears it.

## Run locally

Install Node.js, then from the project root:

```powershell
npm install
npm run dev
```

Open the local URL printed by Vite. No separate backend process or database setup is needed. Visitors to a deployed site do not need to install Node.js or the project dependencies; Vercel builds the app and users open it in a browser.

## Deploy this branch to Vercel

This deployment branch is named `ScorchX-Vercel-deployed` (Git branch names cannot contain spaces). Push the branch to your Git remote, then import the repository in Vercel and select this branch for the project.

Vercel should detect Vite automatically. The project also includes `vercel.json` with the build command and output folder:

- Build command: `npm run build`
- Output directory: `dist`
- Install command: Vercel's default package manager detection (`npm install`)
- Environment variables: none required
- Backend or database: none required

After deployment, anyone with the Vercel URL can open ScorchX without signing in or installing anything.

## Data storage and portability

All app data is stored in the browser's `localStorage` for the current site origin and device. This includes the profile, challenge start date and duration, check-ins, distraction history, and custom graph definitions and values. Data remains in that browser after closing the tab, but it is not uploaded or synchronized to other devices. Clearing browser/site data removes it.

Use **Export** in the profile menu to download a JSON backup. Use **Import** on another browser or device to validate and restore that backup. The app also provides a reset action to clear its saved data. The recap image is generated in the browser and is not uploaded by ScorchX.

## Development

```powershell
npm run dev
npm run build
npm run lint
npm run preview
```

The `backend/` directory contains the previous Express/SQLite implementation and is retained in this branch's source tree, but the Vercel frontend does not call or deploy it. Browser-side planning and quote selection use local code and bundled data. No server tasks or database are required for this deployment.

## Creator's note

I built ScorchX for myself, so I wanted it to feel minimal, clean, and personal. My goal was to create a simple way to track my challenges and stay consistent.

I didn’t set out to make a production ready product. I see room to improve it over time and eventually deploy it at a larger scale.

Created by **GeekerQuest**.