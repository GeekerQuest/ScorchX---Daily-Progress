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
            {tasks.map((task, index) => <li key={`${index}-${task}`}>{task}</li>)}
          </ul>
        ) : (
          <p className="goal-plan-empty">Reset your challenge to build a plan from your answers.</p>
        )}
      </article>
    </section>
  );
};

export default GoalPlanCards;
