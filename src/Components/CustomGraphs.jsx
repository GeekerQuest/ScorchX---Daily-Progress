import { useEffect, useRef, useState } from "react";
import TrackerHistory from "./TrackerHistory";

const CustomGraphCard = ({ tracker, todayKey, startDate, lastDate, onChange, onRemove }) => {
  const [draft, setDraft] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);
  useEffect(() => {
    if (!menuOpen) return;
    const close = (event) => {
      if (!menuRef.current?.contains(event.target)) setMenuOpen(false);
    };
    const escape = (event) => { if (event.key === "Escape") setMenuOpen(false); };
    document.addEventListener("pointerdown", close);
    document.addEventListener("keydown", escape);
    return () => {
      document.removeEventListener("pointerdown", close);
      document.removeEventListener("keydown", escape);
    };
  }, [menuOpen]);
  const values = Object.values(tracker.values).filter((value) => Number.isFinite(value));
  const average = values.length >= 2
    ? Number((values.reduce((sum, value) => sum + value, 0) / values.length).toFixed(1))
    : null;

  useEffect(() => {
    setDraft("");
    setSubmitted(false);
  }, [todayKey]);

  const submitValue = (event) => {
    event.preventDefault();
    const value = Number(draft);
    if (draft === "" || !Number.isInteger(value) || value < 0 || value > 100000) return;
    onChange(todayKey, value);
    setDraft("");
    setSubmitted(true);
  };

  return (
    <section className="custom-graph-card">
      <div className="custom-graph-heading">
        <h3>{tracker.name}</h3>
        <div className="custom-graph-actions">
          {average !== null && <span className="custom-graph-average">AVG {average}</span>}
          <div className="graph-menu" ref={menuRef}>
            <button className="graph-menu-trigger" type="button" aria-label={"Options for " + tracker.name} aria-expanded={menuOpen} onClick={() => setMenuOpen(!menuOpen)}>⋯</button>
            {menuOpen && <div className="graph-menu-popup">
              <button type="button" onClick={onRemove}>Delete</button>
            </div>}
          </div>
        </div>
      </div>
      <div className="custom-graph-input-row">
        <label htmlFor={`metric-${tracker.id}`}>Today</label>
        <form className="tracker-value-control custom-value-control" onSubmit={submitValue}>
          <input
            id={`metric-${tracker.id}`}
            type="number"
            min="0"
            max="100000"
            step="1"
            inputMode="numeric"
            value={draft}
            onChange={(event) => { setDraft(event.target.value); setSubmitted(false); }}
            placeholder="0"
            aria-label={`${tracker.name}, today's value`}
          />
          <button className={`tracker-submit-button${submitted ? " is-saved" : ""}`} type="submit" disabled={draft === "" && !submitted} aria-label={submitted ? `${tracker.name} value saved` : `Save ${tracker.name} value`} title={submitted ? "Saved" : "Save value"}>
            {submitted ? <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m4.5 10.5 3.5 3.5 7.5-8" /></svg> : <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v13M3.5 10h13" /></svg>}
          </button>
        </form>
      </div>
      <TrackerHistory todayKey={todayKey} startDate={startDate} lastDate={lastDate} values={tracker.values} onUpdate={onChange} label={tracker.name + " values"} plotClassName="custom-graph-plot-wrap" />
    </section>
  );
};

const CustomGraphs = ({ trackers, todayKey, startDate, lastDate, onAdd, onUpdate, onRemove }) => {
  const [adding, setAdding] = useState(false);
  const [name, setName] = useState("");

  const createGraph = (event) => {
    event.preventDefault();
    const cleanName = name.trim();
    if (!cleanName || trackers.length >= 2) return;
    onAdd(cleanName);
    setName("");
    setAdding(false);
  };

  return (
    <div className="custom-graphs-area">
      {trackers.map((tracker) => (
        <CustomGraphCard
          key={tracker.id}
          tracker={tracker}
          todayKey={todayKey}
          startDate={startDate}
          lastDate={lastDate}
          onChange={(date, value) => onUpdate(tracker.id, date, value)}
          onRemove={() => onRemove(tracker.id)}
        />
      ))}
      {trackers.length < 2 && (
        <div className="custom-graph-add-area">
          {!adding ? (
            <button className="icon-button add-graph-button" type="button" onClick={() => setAdding(true)} aria-label="Add a custom graph" title="Add a custom graph">
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3.5v13M3.5 10h13" /></svg>
            </button>
          ) : (
            <form className="custom-graph-name-form" onSubmit={createGraph}>
              <input autoFocus value={name} onChange={(event) => setName(event.target.value)} maxLength={32} placeholder="Graph name" aria-label="Custom graph name" required />
              <button type="submit" aria-label="Create graph" title="Create graph">Add</button>
              <button type="button" className="cancel-graph-button" onClick={() => { setAdding(false); setName(""); }} aria-label="Cancel">×</button>
            </form>
          )}
        </div>
      )}
    </div>
  );
};

export default CustomGraphs;
