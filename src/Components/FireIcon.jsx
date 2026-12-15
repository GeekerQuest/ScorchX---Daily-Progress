const flameStages = [
  { outer: "#c9cbc5", middle: "#969992", core: "#ecece8", spark: "#c9cbc5" },
  { outer: "#d98b49", middle: "#bd6338", core: "#f0c777", spark: "#d98b49" },
  { outer: "#e07a42", middle: "#c84b36", core: "#f2bd62", spark: "#e07a42" },
  { outer: "#d65c42", middle: "#b84039", core: "#f0ad58", spark: "#e27843" },
  { outer: "#bb5d7a", middle: "#a44868", core: "#f0a56b", spark: "#d18b91" },
  { outer: "#9274ae", middle: "#625d9a", core: "#e4b073", spark: "#9b81bd" },
  { outer: "#6c8ca7", middle: "#52788e", core: "#e0bc76", spark: "#85aabd" },
  { outer: "#668d78", middle: "#4f7462", core: "#dbbd72", spark: "#85aa87" },
  { outer: "#81a15b", middle: "#5c824b", core: "#e2c15e", spark: "#a6b46d" },
  { outer: "#b49a50", middle: "#8b713e", core: "#efd074", spark: "#c2ae63" },
  { outer: "#c17d55", middle: "#a7543d", core: "#f3ca76", spark: "#d1965c" },
  { outer: "#a26f91", middle: "#765f9b", core: "#e6bd78", spark: "#bf91a7" },
  { outer: "#aeb2ac", middle: "#777d79", core: "#f0d88b", spark: "#d5d7ce" },
];

const getStage = (day) => day <= 1 ? 0 : Math.min(flameStages.length - 1, Math.floor((day - 7) / 7) + 1);

const FireIcon = ({ day = 1, animationKey = 0 }) => {
  const stage = getStage(day);
  const colors = flameStages[stage];
  const milestone = stage === 0 ? 1 : 7 + (stage - 1) * 7;

  return (
    <svg key={animationKey} className={`milestone-fire milestone-fire-${stage}${animationKey ? " flame-checkin-animation" : ""}`} viewBox="0 0 24 24" role="img" aria-label={`Streak flame, day ${milestone} milestone`}>
      <title>{`Day ${milestone} flame`}</title>
      {stage >= 3 && <path d="M3.4 9.1 1.8 8.4m19.1 4.3 1.5.3M5.1 4.8 4 3.6m14.9 2.1 1.3-1.2" stroke={colors.spark} strokeWidth="1.2" strokeLinecap="round" />}
      {stage >= 6 && <circle cx="3.2" cy="15.7" r=".8" fill={colors.spark} />}
      {stage >= 9 && <circle cx="20.7" cy="7.4" r=".8" fill={colors.spark} />}
      <path d="M12.2 1.6c1.2 3.5-1.6 5.2-.7 7.7.7-.6 1.4-1.4 1.8-2.6 2.6 2.3 4.8 5.4 4.8 8.7a6.1 6.1 0 1 1-12.2 0c0-4.1 2.8-8.1 6.3-13.8Z" fill={colors.outer} />
      <path d="M12.1 9.1c.5 1.5-.9 2.5-.6 4 .5-.4.9-.9 1.1-1.5 1.4 1.3 2.2 2.8 2.2 4.3a2.9 2.9 0 1 1-5.8 0c0-2.3 1.3-4.4 3.1-6.8Z" fill={colors.middle} />
      <path d="M12.1 14.1c.7.8-.3 1.5.1 2.1.3-.2.5-.4.6-.7.6.5.9 1 .9 1.6a1.6 1.6 0 1 1-3.2 0c0-1 .7-2 1.6-3Z" fill={colors.core} />
    </svg>
  );
};

export default FireIcon;
