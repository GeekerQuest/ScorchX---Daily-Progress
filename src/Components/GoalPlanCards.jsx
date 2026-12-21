const renderFocus = (task, focusArea) => {
  const terms = (focusArea || "").split(",").map((term) => term.trim()).filter(Boolean);
  if (!terms.length) return task;
  const escaped = terms.sort((a, b) => b.length - a.length)
    .map((term) => term.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
  const pattern = new RegExp("(" + escaped.join("|") + ")", "gi");
  const parts = task.split(pattern);
  return parts.map((part, index) => index % 2 ? <strong key={index}>{part}</strong> : part);
};

const GoalPlanCards = ({ plan }) => {
  const goal = plan?.goal || "Your goal will appear here.";
  const tasks = Array.isArray(plan?.tasks) ? plan.tasks : [];

  return (
    <section className="goal-plan-grid" aria-label="Your goal plan">
      <article className="goal-plan-card goal-plan-focus">
        <p className="goal-plan-label">YOUR GOAL</p>
        <h2>{goal}</h2>
      </article>
      <article className="goal-plan-card">
        <div className="goal-plan-heading">
          <p className="goal-plan-label">DAILY COMMON TASKS</p>
          {plan?.planner === "built-in" && <span className="goal-plan-source">BUILT-IN PLAN</span>}
        </div>
        {tasks.length > 0 ? (
          <ul className="goal-plan-tasks">
            {tasks.map((task, index) => <li key={`${index}-${task}`}>{renderFocus(task, plan?.focusArea)}</li>)}
          </ul>
        ) : (
          <p className="goal-plan-empty">Reset your challenge to build a plan from your answers.</p>
        )}
      </article>
    </section>
  );
};

export default GoalPlanCards;
