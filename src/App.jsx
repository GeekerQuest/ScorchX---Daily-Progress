import { useEffect, useState } from "react";
import Header from "./Components/Header";
import QuoteCard from "./Components/QuoteCard";
import GoalPlanCards from "./Components/GoalPlanCards";
import ShareCard from "./Components/ShareCard";
import ChallengeSetup from "./Components/ChallengeSetup";
import DistractionTracker from "./Components/DistractionTracker";
import CustomGraphs from "./Components/CustomGraphs";
import MusicPlayer from "./Components/MusicPlayer";
import { DeadlinePrompt, FinisherBadge } from "./Components/ChallengeMilestone";
import { getCurrentStreak, getDateKey } from "./utils/dateUtils.js";
import { buildGoalPlan } from "./utils/goalPlanner.js";
import "./App.css";
import "./Renovation.css";

const PROFILE_KEY = "scorchxProfile";
const CHECKINS_KEY = "scorchxCheckins";
const DISTRACTIONS_KEY = "scorchxDistractions";
const CUSTOM_GRAPHS_KEY = "scorchxCustomGraphs";
const LOGGED_OUT_KEY = "scorchxLoggedOut";

if (typeof localStorage !== "undefined") {
  localStorage.removeItem("dailyTasks");
  localStorage.removeItem("customTasks");
}

const readJson = (key, fallback) => {
  try {
    const value = JSON.parse(localStorage.getItem(key));
    return value ?? fallback;
  } catch {
    return fallback;
  }
};

const readDistractions = () => {
  const saved = readJson(DISTRACTIONS_KEY, {});
  if (!saved || typeof saved !== "object" || Array.isArray(saved)) return {};
  return Object.fromEntries(Object.entries(saved).filter(([date, count]) =>
    /^\d{4}-\d{2}-\d{2}$/.test(date) && Number.isInteger(count) && count >= 0
  ));
};

const readCustomGraphs = () => {
  const saved = readJson(CUSTOM_GRAPHS_KEY, []);
  if (!Array.isArray(saved)) return [];
  return saved.filter((graph) => graph && typeof graph.id === "string" && typeof graph.name === "string" &&
    graph.values && typeof graph.values === "object" && !Array.isArray(graph.values))
    .slice(0, 2);
};

const formatDate = (dateKey) => new Date(`${dateKey}T12:00:00`).toLocaleDateString(undefined, {
  month: "long", day: "numeric", year: "numeric",
});

const isDateKey = (value) => {
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const date = new Date(`${value}T00:00:00.000Z`);
  return !Number.isNaN(date.getTime()) && date.toISOString().slice(0, 10) === value;
};

const isValidDuration = (value) => value === "more" || (
  typeof value === "string" && /^\d+$/.test(value) && Number(value) >= 1 && Number(value) <= 36500
);

const validateBackup = (backup) => {
  const { profile, completedDates, distractions, customGraphs } = backup || {};
  const validProfile = profile && typeof profile.name === "string" && profile.name.trim() &&
    Number.isInteger(profile.age) && profile.age >= 1 && profile.age <= 120 &&
    isValidDuration(profile.duration) && isDateKey(profile.startedOn) &&
    (profile.endedOn === undefined || (isDateKey(profile.endedOn) && profile.endedOn >= profile.startedOn));
  const validGoalPlan = profile?.goalPlan === undefined || (profile.goalPlan &&
    typeof profile.goalPlan.goal === "string" && profile.goalPlan.goal.length <= 500 &&
    Array.isArray(profile.goalPlan.tasks) && profile.goalPlan.tasks.length <= 5 &&
    profile.goalPlan.tasks.every((task) => typeof task === "string" && task.length <= 300) &&
    ["ollama", "starter", "built-in"].includes(profile.goalPlan.planner));
  const validDistractions = distractions && typeof distractions === "object" && !Array.isArray(distractions) &&
    Object.entries(distractions).every(([date, value]) => isDateKey(date) && Number.isInteger(value) && value >= 0 && value <= 100000);
  const validGraphs = Array.isArray(customGraphs) && customGraphs.length <= 2 && customGraphs.every((graph) =>
    graph && typeof graph.id === "string" && graph.id && typeof graph.name === "string" &&
    graph.name.trim() && graph.name.trim().length <= 32 && graph.values &&
    typeof graph.values === "object" && !Array.isArray(graph.values) &&
    Object.entries(graph.values).every(([date, value]) => isDateKey(date) && Number.isInteger(value) && value >= 0 && value <= 100000)
  );
  if (backup?.format !== "scorchx-backup" || backup.version !== 1 || !validProfile || !validGoalPlan ||
      !Array.isArray(completedDates) || !completedDates.every(isDateKey) || !validDistractions || !validGraphs) {
    throw new Error("This file is not a valid ScorchX backup.");
  }
  return {
    profile: { ...profile, name: profile.name.trim() },
    completedDates: [...new Set(completedDates)],
    distractions,
    customGraphs: customGraphs.map((graph) => ({ ...graph, name: graph.name.trim() })),
  };
};

const waitForRecovery = () => new Promise((resolve) => window.setTimeout(resolve, 700));

const RecoveryLoading = ({ label }) => label ? (
  <div className="planning-backdrop" role="presentation">
    <section className="planning-popup" role="status" aria-live="polite" aria-label={label}>
      <span className="planning-spinner" aria-hidden="true" />
      <p>{label}<span className="planning-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p>
      <small>Getting your challenge ready</small>
    </section>
  </div>
) : null;

const App = () => {
  const [profile, setProfile] = useState(() => {
    const saved = readJson(PROFILE_KEY, null);
    const previousPlan = saved?.goalPlan;
    if (!previousPlan?.goal || previousPlan.planner === "built-in") return saved;
    return { ...saved, goalPlan: buildGoalPlan({
      goal: previousPlan.goalInput || previousPlan.goal,
      reason: previousPlan.reason || "",
      focusArea: previousPlan.focusArea || "",
    }) };
  });
  const [completedDates, setCompletedDates] = useState(() => readJson(CHECKINS_KEY, []));
  const [distractions, setDistractions] = useState(readDistractions);
  const [customGraphs, setCustomGraphs] = useState(readCustomGraphs);
  const [loggedOut, setLoggedOut] = useState(() => localStorage.getItem(LOGGED_OUT_KEY) === "true");
  const [todayKey, setTodayKey] = useState(() => getDateKey(new Date()));
  const [flameAnimationKey, setFlameAnimationKey] = useState(0);
  const [reviewOpen, setReviewOpen] = useState(false);
  const [recoveryLoading, setRecoveryLoading] = useState("");
  useEffect(() => {
    const refreshDate = () => setTodayKey(getDateKey(new Date()));
    const timer = window.setInterval(refreshDate, 15_000);
    window.addEventListener("focus", refreshDate);
    return () => {
      window.clearInterval(timer);
      window.removeEventListener("focus", refreshDate);
    };
  }, []);

  useEffect(() => {
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
    localStorage.setItem(CHECKINS_KEY, JSON.stringify(completedDates));
    localStorage.setItem(DISTRACTIONS_KEY, JSON.stringify(distractions));
  }, [profile, completedDates, distractions]);

  useEffect(() => {
    localStorage.setItem(CUSTOM_GRAPHS_KEY, JSON.stringify(customGraphs));
  }, [customGraphs]);

  const startDate = profile?.startedOn;
  const duration = profile?.duration;
  const endedOn = profile?.endedOn;
  const lastTrackingDate = startDate
    ? [todayKey, endedOn, duration === "more" ? null : addDays(startDate, Number(duration) - 1)].filter(Boolean).sort()[0]
    : todayKey;
  const effectiveDay = endedOn || todayKey;
  const calendarDays = startDate ? getChallengeDay(startDate, todayKey) : 0;
  const elapsedDays = startDate ? getChallengeDay(startDate, effectiveDay) : 0;
  const challengeActive = profile && !endedOn && startDate <= todayKey && (duration === "more" || calendarDays <= Number(duration));
  const boundedDates = profile ? completedDates.filter((date) =>
    date >= startDate && date <= effectiveDay && (duration === "more" || date < addDays(startDate, Number(duration)))
  ) : [];
  const currentStreak = getCurrentStreak(boundedDates, new Date(effectiveDay + "T12:00:00"));
  const checkedInToday = boundedDates.includes(todayKey);
  const deadlineReached = Boolean(profile && !endedOn && duration !== "more" &&
    (calendarDays > Number(duration) || (calendarDays === Number(duration) && checkedInToday)));
  const daysElapsed = profile ? Math.min(elapsedDays, duration === "more" ? elapsedDays : Number(duration)) : 0;
  const challengeDay = duration === "more" ? elapsedDays : Math.min(elapsedDays, Number(duration));
  const daysRemaining = duration === "more" ? null : Math.max(0, Number(duration) - daysElapsed);
  const progressPercent = duration === "more" ? null : Math.round((daysElapsed / Number(duration)) * 100);

  const startChallenge = (details) => {
    if (profile && !window.confirm("Start a new challenge? This replaces the saved challenge on this browser.")) return;
    localStorage.removeItem(LOGGED_OUT_KEY);
    setLoggedOut(false);
    localStorage.removeItem("dailyTasks");
    localStorage.removeItem("customTasks");
    setCompletedDates([]);
    setDistractions({});
    setCustomGraphs([]);
    setProfile({ ...details, startedOn: todayKey });
  };

  const updateDistraction = (date, count) => {
    setDistractions((current) => ({ ...current, [date]: count }));
  };

  const addCustomGraph = (name) => {
    if (customGraphs.length >= 2) return;
    setCustomGraphs((graphs) => [...graphs, { id: crypto.randomUUID(), name, values: {} }]);
  };

  const updateCustomGraph = (id, date, value) => {
    setCustomGraphs((graphs) => graphs.map((graph) => graph.id === id
      ? { ...graph, values: { ...graph.values, [date]: value } }
      : graph));
  };

  const removeCustomGraph = (id) => {
    setCustomGraphs((graphs) => graphs.filter((graph) => graph.id !== id));
  };

  const toggleCheckIn = () => {
    if (!challengeActive) return;
    if (!checkedInToday) setFlameAnimationKey((key) => key + 1);
    setCompletedDates((dates) => checkedInToday
      ? dates.filter((date) => date !== todayKey)
      : [...new Set([...dates, todayKey])].sort());
  };

  const extendChallenge = (extraDays) => {
    setProfile((current) => ({
      ...current,
      duration: String(Math.max(Number(current.duration), calendarDays - 1) + extraDays),
    }));
  };

  const endChallenge = () => {
    setProfile((current) => ({
      ...current,
      endedOn: current.duration === "more" ? todayKey : addDays(current.startedOn, Number(current.duration) - 1),
    }));
    setReviewOpen(false);
  };

  const resetChallenge = () => {
    if (!window.confirm("Reset ScorchX? Your profile, challenge, check-ins, distraction history, and custom graphs will be deleted.")) return;
    localStorage.removeItem(LOGGED_OUT_KEY);
    localStorage.removeItem(PROFILE_KEY);
    localStorage.removeItem(CHECKINS_KEY);
    localStorage.removeItem(DISTRACTIONS_KEY);
    localStorage.removeItem(CUSTOM_GRAPHS_KEY);
    localStorage.removeItem("dailyTasks");
    localStorage.removeItem("customTasks");
    setProfile(null);
    setCompletedDates([]);
    setDistractions({});
    setCustomGraphs([]);
  };

  const exportBackup = () => {
    const backup = {
      format: "scorchx-backup",
      version: 1,
      exportedAt: new Date().toISOString(),
      profile,
      completedDates,
      distractions,
      customGraphs,
    };
    const url = URL.createObjectURL(new Blob([JSON.stringify(backup, null, 2)], { type: "application/json" }));
    const link = document.createElement("a");
    link.href = url;
    link.download = `scorchx-backup-${todayKey}.json`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const importBackupFile = async (file) => {
    try {
      const imported = validateBackup(JSON.parse(await file.text()));
      if (!window.confirm("Import this backup? It will replace the current ScorchX data on this device.")) return;
      setRecoveryLoading("Importing your data");
      await waitForRecovery();
      localStorage.removeItem(LOGGED_OUT_KEY);
      setLoggedOut(false);
      setProfile(imported.profile);
      setCompletedDates(imported.completedDates);
      setDistractions(imported.distractions);
      setCustomGraphs(imported.customGraphs);
    } catch (error) {
      window.alert(error instanceof SyntaxError ? "Could not read this JSON backup." : error.message || "Could not import this backup.");
    } finally {
      setRecoveryLoading("");
    }
  };

  const logout = () => {
    if (!window.confirm("Log out and download a JSON backup? You can import it later if browser data is cleared.")) return;
    try {
      exportBackup();
      localStorage.setItem(LOGGED_OUT_KEY, "true");
      setLoggedOut(true);
    } catch {
      window.alert("Could not start the backup download. Please try exporting your data before logging out.");
    }
  };

  const resumeChallenge = async () => {
    setRecoveryLoading("Resuming your challenge");
    try {
      await waitForRecovery();
      localStorage.removeItem(LOGGED_OUT_KEY);
      setLoggedOut(false);
    } finally {
      setRecoveryLoading("");
    }
  };

  if (!profile || loggedOut) return (
    <>
      <ChallengeSetup
        onStart={startChallenge}
        onImportFile={importBackupFile}
        onResume={profile ? resumeChallenge : undefined}
      />
      <RecoveryLoading label={recoveryLoading} />
    </>
  );

  return (
    <div className="renovated-shell">
      <main className="renovated-dashboard">
        <Header
          onReset={resetChallenge}
          onImportFile={importBackupFile}
          onExport={exportBackup}
          onLogout={logout}
          currentStreak={currentStreak}
          challengeDay={challengeDay}
          completedDates={boundedDates}
          todayKey={todayKey}
          flameAnimationKey={flameAnimationKey}
          profilePhoto={profile.photo}
          onProfilePhotoChange={(photo) => setProfile((current) => ({ ...current, photo }))}
        />
        <div className="dashboard-layout">
          <section className="dashboard-primary">
        <section className="challenge-hero" onPointerMove={(event) => { const rect = event.currentTarget.getBoundingClientRect(); event.currentTarget.style.setProperty("--glow-x", (event.clientX - rect.left) + "px"); event.currentTarget.style.setProperty("--glow-y", (event.clientY - rect.top) + "px"); }} onPointerLeave={(event) => { event.currentTarget.style.setProperty("--glow-x", "-300px"); event.currentTarget.style.setProperty("--glow-y", "-300px"); }}>
          <div className="hero-copy">
            <p className="eyebrow">YOUR DAILY COMMITMENT</p>
            <h2>{endedOn ? "Challenge complete, " + profile.name + "." : "Welcome back, " + profile.name + "."}</h2>
            <p className="start-date">Started {formatDate(startDate)}</p>
          </div>
          <div className="hero-count">
            <strong>{endedOn ? challengeDay : duration === "more" ? "∞" : daysRemaining}</strong>
            <small>{endedOn ? "days in challenge" : duration === "more" ? "open-ended" : "days left"}</small>
            {challengeActive && !checkedInToday && (
              <button className="checkin-button" type="button" onClick={toggleCheckIn}>
                Check in
              </button>
            )}
          </div>
          {progressPercent !== null && <div className="challenge-progress-track"><span style={{ width: `${progressPercent}%` }} /></div>}
        </section>
        <div className="challenge-meta">
          <span>Day {challengeDay}</span>
          {duration === "more" && !endedOn && (
            <button className="finish-open-button" type="button" onClick={() => setReviewOpen(true)}>Finish challenge</button>
          )}
        </div>

        {endedOn && <FinisherBadge checkIns={boundedDates.length} days={challengeDay} />}

        <QuoteCard dateKey={todayKey} />

        <GoalPlanCards plan={profile.goalPlan} />
        <ShareCard
          name={profile.name}
          dayNumber={challengeDay}
          duration={duration}
          streak={currentStreak}
          completedDates={boundedDates}
          todayKey={todayKey}
        />
        <footer className="quiet-footer"><span>ScorchX · Build one day at a time</span></footer>
          </section>
          <div className="tracker-column">
            <DistractionTracker
              todayKey={todayKey}
              startDate={startDate}
              lastDate={lastTrackingDate}
              distractions={distractions}
              onUpdate={updateDistraction}
              disabled={!challengeActive}
            />
            <CustomGraphs
              trackers={customGraphs}
              todayKey={todayKey}
              startDate={startDate}
              lastDate={lastTrackingDate}
              onAdd={addCustomGraph}
              onUpdate={updateCustomGraph}
              onRemove={removeCustomGraph}
            />
          </div>
        </div>
      </main>
      <MusicPlayer />
      <RecoveryLoading label={recoveryLoading} />
      {(deadlineReached || reviewOpen) && (
        <DeadlinePrompt
          openEnded={duration === "more"}
          onExtend={extendChallenge}
          onEnd={endChallenge}
          onContinue={reviewOpen ? () => setReviewOpen(false) : undefined}
        />
      )}
    </div>
  );
};

function addDays(dateKey, count) {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(date.getDate() + count);
  return getDateKey(date);
}

function getChallengeDay(startDate, currentDate) {
  const toUtcDay = (dateKey) => {
    const [year, month, day] = dateKey.split("-").map(Number);
    return Date.UTC(year, month - 1, day);
  };
  return Math.max(1, Math.floor((toUtcDay(currentDate) - toUtcDay(startDate)) / 86_400_000) + 1);
}

export default App;
