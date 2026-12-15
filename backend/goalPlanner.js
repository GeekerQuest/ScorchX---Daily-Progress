const goalTypes = [
    {
        type: "fitness",
        match: /\b(fit|fitness|exercise|workout|workouts|gym|strength|muscle|run|running|walk|walking|cardio|flexib|mobility|sport|sports|weight loss|train|training)\b/i,
        actions: (focus) => [
            `Complete a workout or movement session focused on ${focus}, at a level that fits today.`,
            "Record the movement or exercise you completed and how long you did it.",
            "Prepare the clothes or equipment for your next session.",
        ],
    },
    {
        type: "study",
        match: /\b(study|studying|learn|learning|school|exam|test|course|class|homework|read|reading|language|coding|programming|skill|practice|practice)\b/i,
        actions: (focus) => [
            `Study or practise ${focus}, then test yourself without notes.`,
            "Close your notes and recall the main ideas, then check what you missed.",
            "Write down one question or skill to work on in your next session.",
        ],
    },
    {
        type: "focus",
        match: /\b(focus|focused|distraction|distracted|procrastinat|productiv|concentrat|deep work|routine|habit|consisten)\b/i,
        actions: (focus) => [
            `Do one uninterrupted work block focused on ${focus}.`,
            "Write distracting thoughts on a separate note and return to the task.",
            "Record what interrupted your focus and set up one change for tomorrow.",
        ],
    },
    {
        type: "creative",
        match: /\b(write|writing|author|book|draw|drawing|paint|painting|music|song|design|creative|creativity|photograph|craft|art|portfolio|make|create)\b/i,
        actions: (focus) => [
            `Make one small piece of ${focus}.`,
            "Revise or practise one specific part of the work you made.",
            "Save today's output and write the next creative step.",
        ],
    },
    {
        type: "sleep",
        match: /\b(sleep|bedtime|wake up|wakeup|rest|wind.?down|sleep schedule)\b/i,
        actions: (focus) => [
            `Follow your planned ${focus} routine and note when you started.`,
            "Set a consistent cue for starting your wind-down routine.",
            "Note when you started winding down and what made it easier or harder.",
        ],
    },
    {
        type: "nutrition",
        match: /\b(eat|eating|nutrition|diet|meal|meals|cook|cooking|water|hydration|food)\b/i,
        actions: (focus) => [
            `Plan or prepare one ${focus} choice for today.`,
            "Make one planned food or hydration choice and note it.",
            "Prepare one item that will make tomorrow's choice easier.",
        ],
    },
    {
        type: "finance",
        match: /\b(save|saving|money|budget|finance|financial|debt|invest|investing|spend|spending)\b/i,
        actions: (focus) => [
            `Review or update your ${focus} plan.`,
            "Record today's spending or savings action in one place.",
            "Choose one specific money task for your next review.",
        ],
    },
    {
        type: "career",
        match: /\b(career|job|work|business|client|freelance|promotion|professional|resume|interview|startup)\b/i,
        actions: (focus) => [
            `Move one ${focus} task to a finished state.`,
            "Create one visible work output: a draft, application, lesson, or deliverable.",
            "Write the next work step and when you will do it.",
        ],
    },
];

const compact = (value, limit) => value.trim().replace(/\s+/g, " ").slice(0, limit);

const polishGoal = (value) => {
    let polished = compact(value, 500)
        .replace(/^(?:my goal is(?: to)?|i want to|i would like to|i'd like to|i hope to|i plan to|i aim to|i need to|i am trying to|i'm trying to)\s+/i, "")
        .replace(/^(?:i want|i would like|i'd like|i hope for|i am aiming for|i'm aiming for)\s+/i, "Work toward ")
        .replace(/^to\s+/i, "")
        .replace(/[\s.!?;,:]+$/, "");
    if (!polished) return compact(value, 500);
    polished = polished[0].toUpperCase() + polished.slice(1);
    return `${polished}.`;
};

const buildGoalPlan = ({ goal, reason = "", focusArea = "" }) => {
    const cleanGoal = compact(goal, 500);
    const displayGoal = polishGoal(cleanGoal);
    const cleanFocus = compact(focusArea, 120);
    const cleanReason = compact(reason, 500);
    const combined = `${cleanGoal} ${cleanFocus}`;
    const matchedType = goalTypes.find(({ match }) => match.test(combined));
    const focus = cleanFocus || (matchedType ? `${matchedType.type} goal` : `your goal: “${cleanGoal.slice(0, 90)}”`);
    const builder = matchedType?.actions || ((subject) => [
        `Take one visible step toward “${displayGoal.slice(0, 100)}”.`,
        `Finish one small piece of work related to ${subject}.`,
        "Record what you completed and write the next action for tomorrow.",
    ]);
    const tasks = builder(focus).map((task) => task.trim());
    if (cleanReason) {
        tasks[2] = `Note how today's action connects to “${cleanReason.slice(0, 110)}” and choose the next step.`;
    }

    return {
        goal: displayGoal,
        goalInput: cleanGoal,
        tasks,
        planner: "built-in",
        goalType: matchedType?.type || "general",
        reason: cleanReason,
        focusArea: cleanFocus,
    };
};

module.exports = { buildGoalPlan };
