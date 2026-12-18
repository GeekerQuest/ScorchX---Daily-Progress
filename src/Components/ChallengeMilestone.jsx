import { useEffect, useRef, useState } from "react";
import "./ChallengeMilestone.css";

const FinisherMark = () => (
  <svg className="finisher-mark" viewBox="0 0 64 64" aria-hidden="true">
    <path className="finisher-outline" d="M32 4 55 13v19c0 13-10 22-23 28C19 54 9 45 9 32V13z" />
    <path className="finisher-flame" d="M34 15c2 8-4 10-2 16 3-2 5-5 6-8 7 8 8 15 3 21-5 6-15 6-20 0-6-7-3-15 4-22-1 6 1 9 3 11 0-8 6-12 6-18z" />
  </svg>
);

export const DeadlinePrompt = ({ openEnded, onExtend, onEnd, onContinue }) => {
  const dialogRef = useRef(null);
  const [extraDays, setExtraDays] = useState("21");

  useEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="milestone-dialog"
      aria-labelledby="milestone-title"
      onCancel={(event) => {
        event.preventDefault();
        onContinue?.();
      }}
    >
      <div className="milestone-content">
        <FinisherMark />
        <p className="milestone-kicker">{openEnded ? "CHALLENGE REVIEW" : "DEADLINE REACHED"}</p>
        <h2 id="milestone-title">{openEnded ? "Finish your challenge?" : "Extend or end your challenge?"}</h2>
        <p>{openEnded ? "Finish now to receive your ScorchX Finisher badge." : "You’ve reached your chosen deadline. Extend your challenge or finish and collect your badge."}</p>
        {!openEnded && (
          <label className="milestone-extension">
            Extend by
            <select value={extraDays} onChange={(event) => setExtraDays(event.target.value)}>
              {[7, 21, 45, 60, 90].map((days) => <option key={days} value={days}>{days} days</option>)}
            </select>
          </label>
        )}
        <div className="milestone-actions">
          {openEnded
            ? <button type="button" onClick={onContinue}>Keep going</button>
            : <button type="button" onClick={() => onExtend(Number(extraDays))}>Extend challenge</button>}
          <button className="milestone-primary" type="button" onClick={onEnd}>End challenge</button>
        </div>
      </div>
    </dialog>
  );
};

export const FinisherBadge = ({ checkIns, days }) => (
  <section className="finisher-badge" aria-label="ScorchX Finisher award">
    <FinisherMark />
    <div>
      <p className="milestone-kicker">AWARD UNLOCKED</p>
      <h2>ScorchX Finisher</h2>
      <p>{days} {days === 1 ? "day" : "days"} · {checkIns} {checkIns === 1 ? "check-in" : "check-ins"}</p>
    </div>
  </section>
);
