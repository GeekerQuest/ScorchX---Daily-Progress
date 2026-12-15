const express = require("express");
const path = require("path");
const fs = require("fs");
const { DatabaseSync } = require("node:sqlite");
const { randomInt } = require("crypto");
const app = express();
const quotes = require("./data/quotes");
const { buildGoalPlan } = require("./goalPlanner");

const PORT = process.env.PORT || 5000;
const dataDirectory = path.join(__dirname, "data");
fs.mkdirSync(dataDirectory, { recursive: true });
const databasePath = path.join(dataDirectory, "scorchx.sqlite");
const legacyDatabasePath = path.join(dataDirectory, "winter-arc.sqlite");
if (!fs.existsSync(databasePath) && fs.existsSync(legacyDatabasePath)) {
    fs.renameSync(legacyDatabasePath, databasePath);
}
const database = new DatabaseSync(databasePath);
database.exec(`
    DROP TABLE IF EXISTS daily_progress;
    DROP TABLE IF EXISTS user_task_settings;
    CREATE TABLE IF NOT EXISTS challenges (
        device_id TEXT PRIMARY KEY,
        profile TEXT NOT NULL,
        completed_dates TEXT NOT NULL DEFAULT '[]'
    );
    CREATE TABLE IF NOT EXISTS daily_distractions (
        device_id TEXT NOT NULL,
        date TEXT NOT NULL,
        count INTEGER NOT NULL CHECK (count >= 0),
        PRIMARY KEY (device_id, date)
    );
    CREATE TABLE IF NOT EXISTS custom_graphs (
        device_id TEXT PRIMARY KEY,
        graphs TEXT NOT NULL DEFAULT '[]'
    );
`);

app.use(express.json());

app.post("/api/goal-plan", (req, res) => {
    const { goal, reason = "", focusArea = "" } = req.body || {};
    if (typeof goal !== "string" || !goal.trim() || goal.trim().length > 500 ||
        typeof reason !== "string" || reason.length > 500 ||
        typeof focusArea !== "string" || focusArea.length > 120) {
        return res.status(400).json({ message: "Add a goal and valid planning details." });
    }

    res.json(buildGoalPlan({ goal, reason, focusArea }));
});

app.get("/api/quote", (req, res) => {
    const requestedDate = req.query.date;
    const date = typeof requestedDate === "string"
        ? requestedDate
        : new Date().toISOString().slice(0, 10);

    if (requestedDate !== undefined && !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
        return res.status(400).json({ message: "date must use YYYY-MM-DD format." });
    }

    if (requestedDate !== undefined) {
        const dateTime = new Date(`${date}T00:00:00.000Z`);
        if (Number.isNaN(dateTime.getTime()) || dateTime.toISOString().slice(0, 10) !== date) {
            return res.status(400).json({ message: "date must be a valid calendar date." });
        }
    }

    if (quotes.length === 0) {
        return res.status(400).json({ message: "date must be a valid calendar date." });
    }
    res.json({ date, quote: quotes[randomInt(quotes.length)] });
});

app.get("/api/challenge/:deviceId", (req, res) => {
    try {
        const saved = database.prepare(
            "SELECT profile, completed_dates FROM challenges WHERE device_id = ?"
        ).get(req.params.deviceId);
        res.json(saved ? {
            profile: JSON.parse(saved.profile),
            completedDates: JSON.parse(saved.completed_dates),
        } : null);
    } catch (error) {
        console.error("Could not load challenge:", error.message);
        res.status(500).json({ message: "Could not load challenge." });
    }
});

app.put("/api/challenge/:deviceId", (req, res) => {
    const { profile, completedDates } = req.body;
    const validProfile = profile && typeof profile.name === "string" && profile.name.trim() &&
        Number.isInteger(profile.age) && profile.age >= 1 && profile.age <= 120 &&
        ["21", "45", "60", "90", "more"].includes(profile.duration) &&
        typeof profile.startedOn === "string" && /^\d{4}-\d{2}-\d{2}$/.test(profile.startedOn);
    if (!validProfile || !Array.isArray(completedDates) || completedDates.some((date) =>
        typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)
    )) {
        return res.status(400).json({ message: "A valid challenge profile and check-in dates are required." });
    }

    try {
        database.prepare(`
            INSERT INTO challenges (device_id, profile, completed_dates) VALUES (?, ?, ?)
            ON CONFLICT (device_id) DO UPDATE SET profile = excluded.profile, completed_dates = excluded.completed_dates
        `).run(
            req.params.deviceId,
            JSON.stringify({ ...profile, name: profile.name.trim() }),
            JSON.stringify([...new Set(completedDates)])
        );
        res.json({ message: "Challenge saved." });
    } catch (error) {
        console.error("Could not save challenge:", error.message);
        res.status(500).json({ message: "Could not save challenge." });
    }
});

app.delete("/api/challenge/:deviceId", (req, res) => {
    database.prepare("DELETE FROM challenges WHERE device_id = ?").run(req.params.deviceId);
    database.prepare("DELETE FROM daily_distractions WHERE device_id = ?").run(req.params.deviceId);
    database.prepare("DELETE FROM custom_graphs WHERE device_id = ?").run(req.params.deviceId);
    res.json({ message: "Challenge reset." });
});

app.get("/api/custom-graphs/:deviceId", (req, res) => {
    try {
        const saved = database.prepare("SELECT graphs FROM custom_graphs WHERE device_id = ?").get(req.params.deviceId);
        res.json(saved ? JSON.parse(saved.graphs) : []);
    } catch (error) {
        console.error("Could not load custom graphs:", error.message);
        res.status(500).json({ message: "Could not load custom graphs." });
    }
});

app.put("/api/custom-graphs/:deviceId", (req, res) => {
    const { graphs } = req.body;
    const validDate = (date) => {
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
        const parsed = new Date(`${date}T00:00:00.000Z`);
        return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
    };
    const validGraphs = Array.isArray(graphs) && graphs.length <= 2 && graphs.every((graph) =>
        graph && typeof graph.id === "string" && graph.id.length > 0 &&
        typeof graph.name === "string" && graph.name.trim().length > 0 && graph.name.trim().length <= 32 &&
        graph.values && typeof graph.values === "object" && !Array.isArray(graph.values) &&
        Object.entries(graph.values).every(([date, value]) => validDate(date) && Number.isInteger(value) && value >= 0 && value <= 100000)
    );
    if (!validGraphs) return res.status(400).json({ message: "Up to two named graphs with valid daily values are allowed." });

    try {
        database.prepare(`
            INSERT INTO custom_graphs (device_id, graphs) VALUES (?, ?)
            ON CONFLICT (device_id) DO UPDATE SET graphs = excluded.graphs
        `).run(req.params.deviceId, JSON.stringify(graphs.map((graph) => ({ ...graph, name: graph.name.trim() }))));
        res.json({ message: "Custom graphs saved." });
    } catch (error) {
        console.error("Could not save custom graphs:", error.message);
        res.status(500).json({ message: "Could not save custom graphs." });
    }
});

app.get("/api/distractions/:deviceId", (req, res) => {
    try {
        const rows = database.prepare(
            "SELECT date, count FROM daily_distractions WHERE device_id = ? ORDER BY date"
        ).all(req.params.deviceId);
        res.json(Object.fromEntries(rows.map(({ date, count }) => [date, count])));
    } catch (error) {
        console.error("Could not load distraction history:", error.message);
        res.status(500).json({ message: "Could not load distraction history." });
    }
});

app.put("/api/distractions/:deviceId", (req, res) => {
    const { distractions } = req.body;
    const validDate = (date) => {
        if (typeof date !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
        const parsed = new Date(`${date}T00:00:00.000Z`);
        return !Number.isNaN(parsed.getTime()) && parsed.toISOString().slice(0, 10) === date;
    };
    const validData = distractions && typeof distractions === "object" && !Array.isArray(distractions) &&
        Object.entries(distractions).every(([date, count]) => validDate(date) && Number.isInteger(count) && count >= 0 && count <= 100000);
    if (!validData) return res.status(400).json({ message: "Distraction data must map dates to whole-number counts." });

    try {
        const save = database.prepare("INSERT INTO daily_distractions (device_id, date, count) VALUES (?, ?, ?)");
        database.exec("BEGIN");
        try {
            database.prepare("DELETE FROM daily_distractions WHERE device_id = ?").run(req.params.deviceId);
            for (const [date, count] of Object.entries(distractions)) save.run(req.params.deviceId, date, count);
            database.exec("COMMIT");
        } catch (error) {
            database.exec("ROLLBACK");
            throw error;
        }
        res.json({ message: "Distraction history saved." });
    } catch (error) {
        console.error("Could not replace distraction history:", error.message);
        res.status(500).json({ message: "Could not save distraction history." });
    }
});

app.put("/api/distractions/:deviceId/:date", (req, res) => {
    const { date } = req.params;
    const { count } = req.body;
    const parsedDate = new Date(`${date}T00:00:00.000Z`);
    const validDate = /^\d{4}-\d{2}-\d{2}$/.test(date) &&
        !Number.isNaN(parsedDate.getTime()) && parsedDate.toISOString().slice(0, 10) === date;
    if (!validDate || !Number.isInteger(count) || count < 0 || count > 100000) {
        return res.status(400).json({ message: "Enter a valid date and a whole number from 0 to 100000." });
    }

    try {
        database.prepare(`
            INSERT INTO daily_distractions (device_id, date, count) VALUES (?, ?, ?)
            ON CONFLICT (device_id, date) DO UPDATE SET count = excluded.count
        `).run(req.params.deviceId, date, count);
        res.json({ message: "Today's distraction count saved." });
    } catch (error) {
        console.error("Could not save distraction count:", error.message);
        res.status(500).json({ message: "Could not save distraction count." });
    }
});
app.get("/api/test", (req, res) => {
    res.json({
        message: "ScorchX backend is alive 🔥",
        status: "success"
    });
    // sends directly the json so react can easily access
})
function startServer() {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
}

startServer();
