# ScorchX

ScorchX is a local-first personal challenge and distraction tracker. Set a goal,
choose a challenge length, check in each day, and review your streak and focus
habits over time. The interface keeps the emphasis on your own progress rather
than public leaderboards or account sign-in.

## Getting started

ScorchX runs as a React/Vite frontend and a local Express backend. The backend
requires Node.js 22.5 or newer for the built-in SQLite module.

1. Install the backend dependencies and start the API:

   ```powershell
   cd backend
   npm install
   npm start
   ```

2. In a second terminal, install the frontend dependencies and start Vite from
   the project root:

   ```powershell
   npm install
   npm run dev
   ```

3. Open the local URL printed by Vite. During development, Vite forwards `/api`
   requests to the backend at `http://localhost:5000`.

## First run and user features

On the first visit, setup asks for a name, age, challenge length, goal, optional
motivation, and an optional focus area. ScorchX then creates a concise version of
the goal and a set of daily actions. The goal planner uses local rules and does
not call an LLM or send answers to an external service.

The dashboard includes:

- A challenge start date, current challenge day, days remaining, and daily
  check-in button. After check-in, the button stays hidden until the next day.
- A streak capsule in the header. Hovering or opening it shows the calendar of
  completed check-ins.
- Separate cards for the user's goal and the daily common actions suggested by
  the built-in planner.
- A distraction tracker with a seven-day line graph. The daily count can be
  updated by submitting another value; prior dates remain saved.
- Up to two custom daily trackers. Each average appears after at least two
  recorded values.
- A randomly selected practical prompt for the day.
- A recap image share option after the current streak reaches seven days. The
  image can be sent through the device's share menu when supported or downloaded
  for sharing from another app.
- Profile menu actions to reset, import, export, or log out. Logging out returns
  to setup and keeps the saved data; reset deletes the current challenge data.

## Data and privacy

The backend creates `backend/data/scorchx.sqlite` automatically. It needs no
separate database server. Browser `localStorage` keeps a local copy for the
current browser and device; SQLite is the backend's persistent local store.

The database stores the challenge profile and goal plan, check-in dates,
distraction counts by date, and up to two custom tracker definitions and their
values. Updates to a date replace that date's value. The dashboard compares the
current distraction count with yesterday's count. The share recap image is
generated in the browser and is not uploaded by ScorchX.

There are no sign-in methods or cloud database connections. Export creates a
JSON backup file; import validates a backup before replacing the local data.
Reset clears the challenge, check-ins, distraction history, and custom trackers
in browser storage and, when the backend is available, SQLite as well.

## Backend features and tasks

The backend is an Express API backed by Node's built-in SQLite support. Its main
responsibilities are to:

- Build a goal plan from the user's goal, motivation, and focus area. Rules
  select suggested actions for common areas such as study, fitness, focus,
  creative work, sleep, nutrition, finances, and career. Other goals are used
  directly to make the suggestions more relevant.
- Save and return the challenge profile and completed check-in dates.
- Save distraction counts and custom graph data by device and date.
- Return a random practical prompt.

The suggested daily actions are stored as part of the challenge profile; they
are not separate checkable task records.

| Route | Purpose |
| --- | --- |
| `POST /api/goal-plan` | Create a goal summary and daily actions from `goal`, optional `reason`, and optional `focusArea`. |
| `GET /api/challenge/:deviceId` | Load the profile and completed check-in dates. |
| `PUT /api/challenge/:deviceId` | Save the profile and completed check-in dates. |
| `DELETE /api/challenge/:deviceId` | Reset the challenge and its related database records. |
| `GET /api/distractions/:deviceId` | Load daily distraction counts. |
| `PUT /api/distractions/:deviceId` | Replace the device's distraction history. |
| `PUT /api/distractions/:deviceId/:date` | Save or update one date's distraction count. |
| `GET /api/custom-graphs/:deviceId` | Load custom tracker definitions and values. |
| `PUT /api/custom-graphs/:deviceId` | Save up to two custom trackers and their values. |
| `GET /api/quote?date=YYYY-MM-DD` | Return a randomly selected practical prompt. |
| `GET /api/test` | Check that the API is running. |

## Development commands

From the project root:

```powershell
npm run dev
npm run build
npm run lint
```

From `backend/`:

```powershell
npm start
npm run dev
```
