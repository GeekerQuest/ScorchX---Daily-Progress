import { useEffect, useState } from "react";
import TrackerHistory from "./TrackerHistory";

const DistractionTracker = ({ todayKey, startDate, lastDate, distractions, onUpdate, disabled }) => {
  const [draft, setDraft] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const todayCount = distractions[todayKey];
  const yesterday = new Date(`${todayKey}T12:00:00`);
  yesterday.setDate(yesterday.getDate() - 1);
  const yesterdayKey = `${yesterday.getFullYear()}-${String(yesterday.getMonth() + 1).padStart(2, "0")}-${String(yesterday.getDate()).padStart(2, "0")}`;
  const yesterdayCount = distractions[yesterdayKey];

  useEffect(() => {
    setDraft("");
    setSubmitted(false);
  }, [todayKey]);

  const submitCount = (event) => {
    event.preventDefault();
    const count = Number(draft);
    if (draft === "" || !Number.isInteger(count) || count < 0 || count > 100000 || disabled) return;
    onUpdate(todayKey, count);
    setDraft("");
    setSubmitted(true);
  };

  let comparison = null;
  if (Number.isInteger(todayCount) && Number.isInteger(yesterdayCount)) {
    if (yesterdayCount === 0 && todayCount === 0) comparison = "You logged no distractions today or yesterday.";
    else if (yesterdayCount === 0) comparison = `You logged ${todayCount} today; yesterday’s count was 0.`;
    else {
      const change = Math.round(Math.abs((todayCount - yesterdayCount) / yesterdayCount) * 100);
      comparison = todayCount === yesterdayCount
        ? "You were just as distracted as yesterday."
        : `You were ${change}% ${todayCount > yesterdayCount ? "more" : "less"} distracted today.`;
    }
  }

  return (
    <aside className="distraction-card" aria-labelledby="distraction-title">
      <div className="distraction-heading">
        <h2 id="distraction-title">Distraction tracker</h2>
        <span className="tracker-window">7 DAYS</span>
      </div>

      <div className="distraction-input-row">
        <label htmlFor="distraction-count">Times distracted today</label>
        <form className="tracker-value-control distraction-value-control" onSubmit={submitCount}>
          <input
            id="distraction-count"
            type="number"
            min="0"
            max="100000"
            step="1"
            inputMode="numeric"
            value={draft}
            onChange={(event) => { setDraft(event.target.value); setSubmitted(false); }}
            placeholder="0"
            disabled={disabled}
          />
          <button className={`tracker-submit-button${submitted ? " is-saved" : ""}`} type="submit" disabled={(draft === "" && !submitted) || disabled} aria-label={submitted ? "Value saved" : "Save distraction count"} title={submitted ? "Saved" : "Save value"}>
            {submitted ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg> : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v13M3.5 10h13" /></svg>}
          </button>
        </form>
      </div>
      <TrackerHistory todayKey={todayKey} startDate={startDate} lastDate={lastDate} values={distractions} onUpdate={onUpdate} label="Distraction count" plotClassName="distraction-plot-wrap" />

      {comparison && <div className="distraction-comparison" role="status" aria-live="polite">
        <span className="comparison-label">TODAY VS YESTERDAY</span>
        <p>{comparison}</p>
      </div>}
    </aside>
  );
};

export default DistractionTracker;
