const escapeXml = (value) => String(value).replace(/[&<>"']/g, (character) => ({
  "&": "&amp;",
  "<": "&lt;",
  ">": "&gt;",
  '"': "&quot;",
  "'": "&apos;",
}[character]));

const dayKey = (timestamp) => new Date(timestamp).toISOString().slice(0, 10);

export const createStreakPoster = async ({ name, challengeDay, duration, streak, completedDates, todayKey }) => {
  const checkedDates = new Set(completedDates);
  const calendar = Array.from({ length: 84 }, (_, index) => {
    const timestamp = Date.parse(`${todayKey}T00:00:00.000Z`) - (83 - index) * 86_400_000;
    const date = dayKey(timestamp);
    const column = Math.floor(index / 7);
    const row = index % 7;
    const checked = checkedDates.has(date);
    return `<rect x="${126 + column * 29}" y="${902 + row * 29}" width="21" height="21" rx="4" fill="${checked ? "#4c77e8" : "#e5dfd2"}"/>`;
  }).join("");
  const safeName = escapeXml(name || "ScorchX user").slice(0, 90);
  const challengeLabel = duration === "more" ? `DAY ${challengeDay} · OPEN ENDED` : `DAY ${challengeDay} OF ${duration}`;
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1350" viewBox="0 0 1080 1350">
    <defs>
      <pattern id="grid" width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#ffffff" stroke-opacity=".2" stroke-width="1"/></pattern>
      <filter id="shadow" x="-20%" y="-20%" width="140%" height="150%"><feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#10245c" flood-opacity=".28"/></filter>
    </defs>
    <rect width="1080" height="1350" fill="#315fe0"/><rect width="1080" height="1350" fill="url(#grid)"/>
    <path d="M80 91Q93 65 125 68H952Q1004 68 1004 119V1215Q1003 1263 955 1263H128Q78 1262 78 1212Z" fill="#f3eddf" filter="url(#shadow)"/>
    <path d="M80 91Q93 65 125 68H952Q1004 68 1004 119V1215Q1003 1263 955 1263H128Q78 1262 78 1212Z" fill="none" stroke="#fff8e9" stroke-width="3"/>
    <text x="132" y="151" fill="#25272c" font-family="Arial,sans-serif" font-size="28" font-weight="700" letter-spacing="4">SCORCHX</text>
    <text x="948" y="150" text-anchor="end" fill="#74716a" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="3">STREAK RECAP</text>
    <circle cx="158" cy="230" r="31" fill="#202c33"/><text x="158" y="240" text-anchor="middle" fill="#f3eddf" font-family="Arial,sans-serif" font-size="26" font-weight="700">${escapeXml((name || "S").trim().slice(0, 1).toUpperCase())}</text>
    <text x="210" y="238" fill="#25272c" font-family="Arial,sans-serif" font-size="30" font-weight="700">${safeName}</text>
    <text x="132" y="356" fill="#22252d" font-family="Arial,sans-serif" font-size="80" font-weight="800" letter-spacing="-3">A PROMISE,</text>
    <text x="132" y="444" fill="#22252d" font-family="Arial,sans-serif" font-size="80" font-weight="800" letter-spacing="-3">KEPT DAILY.</text>
    <path d="M132 478H948" stroke="#292b31" stroke-width="2"/>
    <text x="132" y="529" fill="#66645e" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2">YOUR CHALLENGE</text>
    <text x="132" y="615" fill="#22252d" font-family="Arial,sans-serif" font-size="50" font-weight="800">${challengeLabel}</text>
    <rect x="132" y="656" width="382" height="126" rx="12" fill="#d8ef46"/>
    <text x="158" y="701" fill="#34382a" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2">CURRENT STREAK</text>
    <text x="158" y="759" fill="#22252d" font-family="Arial,sans-serif" font-size="54" font-weight="800">${streak} DAYS</text>
    <rect x="536" y="656" width="412" height="126" rx="12" fill="#c6b5ff"/>
    <text x="562" y="701" fill="#373141" font-family="Arial,sans-serif" font-size="18" font-weight="700" letter-spacing="2">CHECK-INS</text>
    <text x="562" y="759" fill="#22252d" font-family="Arial,sans-serif" font-size="54" font-weight="800">${completedDates.length}</text>
    <path d="M132 824H948" stroke="#c9c2b5" stroke-width="2"/>
    <text x="132" y="870" fill="#282a2f" font-family="Arial,sans-serif" font-size="21" font-weight="700">MY DAILY CHECK-INS</text>
    ${calendar}
    <text x="132" y="1165" fill="#74716a" font-family="Arial,sans-serif" font-size="17">Each square marks a day I showed up.</text>
    <path d="M132 1195H948" stroke="#c9c2b5" stroke-width="2"/>
    <text x="132" y="1232" fill="#25272c" font-family="Arial,sans-serif" font-size="21" font-weight="800" letter-spacing="3">SCORCHX</text>
    <text x="948" y="1232" text-anchor="end" fill="#74716a" font-family="Arial,sans-serif" font-size="16">ONE DAY AT A TIME</text>
  </svg>`;

  const svgUrl = URL.createObjectURL(new Blob([svg], { type: "image/svg+xml;charset=utf-8" }));
  try {
    const image = new Image();
    image.src = svgUrl;
    await image.decode();
    const canvas = document.createElement("canvas");
    canvas.width = 1080;
    canvas.height = 1350;
    const context = canvas.getContext("2d");
    context.drawImage(image, 0, 0);
    const blob = await new Promise((resolve, reject) => canvas.toBlob((result) => result ? resolve(result) : reject(new Error("Could not create the poster image.")), "image/png"));
    return new File([blob], `scorchx-streak-${streak}.png`, { type: "image/png" });
  } finally {
    URL.revokeObjectURL(svgUrl);
  }
};
