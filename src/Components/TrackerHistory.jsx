import { useEffect, useState } from "react";
import { shiftDateKey } from "../utils/dateUtils.js";
import WeeklyLinePlot from "./WeeklyLinePlot";

const shortDate = (key) => new Date(key + "T12:00:00").toLocaleDateString(undefined, { month: "short", day: "numeric" });

const TrackerHistory = ({ todayKey, startDate, lastDate, values, onUpdate, label, plotClassName }) => {
  const [endKey, setEndKey] = useState(lastDate);
  const [adding, setAdding] = useState(false);
  const [date, setDate] = useState("");
  const [draft, setDraft] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setEndKey(lastDate);
    setAdding(false);
    setError("");
  }, [lastDate]);

  const pastMax = [shiftDateKey(todayKey, -1), lastDate].sort()[0];
  let missingDate = startDate && pastMax >= startDate ? pastMax : null;
  while (missingDate && Number.isInteger(values[missingDate])) {
    missingDate = missingDate === startDate ? null : shiftDateKey(missingDate, -1);
  }
  const windowEnd = endKey || lastDate;
  const windowStart = shiftDateKey(windowEnd, -6);
  const openForm = () => {
    setDate(missingDate || "");
    setDraft("");
    setError("");
    setAdding(true);
  };
  const save = (event) => {
    event.preventDefault();
    const value = Number(draft);
    if (!date || date < startDate || date > pastMax || Number.isInteger(values[date])) {
      setError("Choose a past day with no saved value.");
      return;
    }
    if (draft === "" || !Number.isInteger(value) || value < 0 || value > 100000) {
      setError("Enter a whole number from 0 to 100000.");
      return;
    }
    onUpdate(date, value);
    setEndKey(date);
    setAdding(false);
    setDraft("");
    setError("");
  };

  return (
    <>
      <div className={plotClassName}>
        <WeeklyLinePlot todayKey={todayKey} endKey={windowEnd} values={values} label={label} />
      </div>
      <div className="tracker-history-nav">
        <button type="button" onClick={() => setEndKey(shiftDateKey(windowEnd, -7) < startDate ? startDate : shiftDateKey(windowEnd, -7))} disabled={!startDate || windowStart <= startDate} aria-label={label + ": previous week"}>‹</button>
        <span>{shortDate(windowStart)} – {shortDate(windowEnd)}</span>
        <button type="button" onClick={() => setEndKey(shiftDateKey(windowEnd, 7) > lastDate ? lastDate : shiftDateKey(windowEnd, 7))} disabled={windowEnd >= lastDate} aria-label={label + ": next week"}>›</button>
        {missingDate && !adding && <button className="tracker-history-add" type="button" onClick={openForm}>+ Past value</button>}
      </div>
      {adding && (
        <form className="tracker-history-form" onSubmit={save}>
          <label>Day<input type="date" min={startDate} max={pastMax} value={date} onChange={(event) => { setDate(event.target.value); setError(""); }} required /></label>
          <label>Value<input type="number" min="0" max="100000" step="1" value={draft} onChange={(event) => { setDraft(event.target.value); setError(""); }} required /></label>
          <div className="tracker-history-actions">
            <button type="submit">Save</button>
            <button type="button" onClick={() => setAdding(false)}>Cancel</button>
          </div>
          {error && <p role="alert">{error}</p>}
        </form>
      )}
    </>
  );
};

export default TrackerHistory;