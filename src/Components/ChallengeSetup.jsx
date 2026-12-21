import { useRef, useState } from "react";
import { buildGoalPlan } from "../utils/goalPlanner.js";

const ChallengeSetup = ({ onStart, onImportFile, onResume }) => {
  const importRef = useRef(null);
  const [name, setName] = useState("");
  const [age, setAge] = useState("");
  const [duration, setDuration] = useState("21");
  const [goal, setGoal] = useState("");
  const [reason, setReason] = useState("");
  const [focusArea, setFocusArea] = useState("");
  const [isPlanning, setIsPlanning] = useState(false);
  const [planError, setPlanError] = useState("");

  const submit = async (event) => {
    event.preventDefault();
    setIsPlanning(true);
    setPlanError("");
    try {
      await new Promise((resolve) => window.setTimeout(resolve, 850));
      const goalPlan = buildGoalPlan({ goal: goal.trim(), reason: reason.trim(), focusArea });
      onStart({ name: name.trim(), age: Number(age), duration, goalPlan });
    } catch (error) {
      setPlanError(error.message || "Could not create your goal plan. Please try again.");
    } finally {
      setIsPlanning(false);
    }
  };

  return (
    <main className="setup-screen">
      <div className="setup-glow" aria-hidden="true" />
      <section className="setup-card">
        <div className="setup-brand"><img className="setup-brand-logo" src="/scorchx-lightning-logo.png" alt="ScorchX" /></div>
        <p className="eyebrow">A NEW RUN STARTS HERE</p>
        <h1>What do you want to change?</h1>
        <p className="setup-intro">A few answers help shape a goal and a simple set of daily actions for you.</p>
        <form className="setup-form" onSubmit={submit}>
          <label htmlFor="profile-name">What should we call you?</label>
          <input id="profile-name" name="name" autoComplete="given-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="Your name" maxLength={48} required />

          <label htmlFor="profile-age">How old are you?</label>
          <input id="profile-age" name="age" type="number" inputMode="numeric" min="1" max="120" value={age} onChange={(event) => setAge(event.target.value)} placeholder="Age" required />

          <label htmlFor="profile-goal">What goal do you want to work toward?</label>
          <textarea id="profile-goal" name="goal" value={goal} onChange={(event) => setGoal(event.target.value)} placeholder="For example: build strength and feel more energetic" maxLength={500} required />

          <label htmlFor="profile-reason">Why does this matter to you? <span className="setup-optional">Optional</span></label>
          <textarea id="profile-reason" name="reason" value={reason} onChange={(event) => setReason(event.target.value)} placeholder="What would reaching it make possible?" maxLength={500} />

          <label htmlFor="profile-focus">What should your daily actions focus on?</label>
          <input id="profile-focus" name="focusArea" value={focusArea} onChange={(event) => setFocusArea(event.target.value)} placeholder="Study, fitness, sleep, creative work…" maxLength={120} />

          <label htmlFor="challenge-duration">Lock in for:</label>
          <select id="challenge-duration" name="duration" value={duration} onChange={(event) => setDuration(event.target.value)}>
            <option value="21">21 days</option>
            <option value="45">45 days</option>
            <option value="60">60 days</option>
            <option value="90">90 days</option>
            <option value="more">More than 90 days</option>
          </select>
          {planError && <p className="setup-error" role="alert">{planError}</p>}
          <button className="setup-submit" type="submit" disabled={isPlanning}>
            Start my challenge<span aria-hidden="true">↗</span>
          </button>
        </form>
        <div className="setup-recovery">
          {onResume && <button className="setup-resume" type="button" onClick={onResume}>Resume saved challenge</button>}
          <div className="setup-import-row">
            <span>Already a user?</span>
            <button type="button" onClick={() => importRef.current?.click()}>Import data</button>
            <input
              ref={importRef}
              type="file"
              accept="application/json,.json"
              hidden
              onChange={(event) => {
                const file = event.target.files?.[0];
                event.target.value = "";
                if (file) void onImportFile(file);
              }}
            />
          </div>
        </div>
        <p className="local-note">No sign-in. Your answers are used by the local planner on this device.</p>
      </section>
      <span className="setup-index">01 / COMMIT</span>
      {isPlanning && (
        <div className="planning-backdrop" role="presentation">
          <section className="planning-popup" role="status" aria-live="polite" aria-label="Building your plan">
            <span className="planning-spinner" aria-hidden="true" />
            <p>Building your plan<span className="planning-dots" aria-hidden="true"><i>.</i><i>.</i><i>.</i></span></p>
            <small>Putting your daily actions together</small>
          </section>
        </div>
      )}
    </main>
  );
};

export default ChallengeSetup;
