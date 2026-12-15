import { getCurrentStreak, getLongestStreak } from "../utils/dateUtils.js";

const StreakCard = ({ completedDays }) => {
  const currentStreak = getCurrentStreak(completedDays);
  const longestStreak = getLongestStreak(completedDays);
  const currentUnit = currentStreak === 1 ? "day" : "days";
  const longestUnit = longestStreak === 1 ? "day" : "days";

  return (
    <section className="streak-card">
      <div className="top">
        <h2>Current Streak</h2>
        <span>🔥 {currentStreak} {currentUnit}</span>
      </div>

      <div className="mid">
        <div className="streak-number">{currentStreak}</div>
        <p>{currentUnit}</p>
      </div>

      <div className="bottom">
        <p>Longest streak: {longestStreak} {longestUnit}</p>
      </div>
    </section>
  );
};

export default StreakCard;
