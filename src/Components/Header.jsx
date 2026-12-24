import { useEffect, useRef, useState } from "react";
import FireIcon from "./FireIcon";

const monthStart = (dateKey) => {
  const date = new Date(`${dateKey}T12:00:00`);
  date.setDate(1);
  date.setHours(0, 0, 0, 0);
  return date;
};

const dateKeyFor = (year, monthIndex, day) =>
  `${year}-${String(monthIndex + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;

const StreakCalendar = ({ todayKey, completedDates }) => {
  const [month, setMonth] = useState(() => monthStart(todayKey));
  useEffect(() => setMonth(monthStart(todayKey)), [todayKey]);

  const year = month.getFullYear();
  const monthIndex = month.getMonth();
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
  const blanks = Array.from({ length: new Date(year, monthIndex, 1).getDay() });
  const dates = Array.from({ length: daysInMonth }, (_, index) => index + 1);
  const monthLabel = month.toLocaleDateString(undefined, { month: "long", year: "numeric" });

  const shiftMonth = (amount) => {
    setMonth((current) => new Date(current.getFullYear(), current.getMonth() + amount, 1));
  };

  return (
    <div className="streak-calendar" role="dialog" aria-label={`Check-in calendar for ${monthLabel}`}>
      <div className="calendar-heading">
        <strong>{monthLabel}</strong>
        <div>
          <button type="button" onClick={() => shiftMonth(-1)} aria-label="Previous month">‹</button>
          <button type="button" onClick={() => shiftMonth(1)} aria-label="Next month">›</button>
        </div>
      </div>
      <div className="calendar-grid calendar-weekdays" aria-hidden="true">
        {["S", "M", "T", "W", "T", "F", "S"].map((day, index) => <span key={`${day}-${index}`}>{day}</span>)}
      </div>
      <div className="calendar-grid">
        {blanks.map((_, index) => <span className="calendar-blank" key={`blank-${index}`} />)}
        {dates.map((day) => {
          const dateKey = dateKeyFor(year, monthIndex, day);
          const checked = completedDates.includes(dateKey);
          const today = dateKey === todayKey;
          return (
            <span
              className={`calendar-day${checked ? " checked" : ""}${today ? " today" : ""}`}
              key={dateKey}
              aria-label={`${monthLabel} ${day}${checked ? ", checked in" : ""}${today ? ", today" : ""}`}
              title={`${monthLabel} ${day}${checked ? " · checked in" : ""}`}
            >
              {day}{checked && <span className="calendar-check" aria-hidden="true">✓</span>}
            </span>
          );
        })}
      </div>
    </div>
  );
};

const Header = ({ onReset, onImportFile, onExport, onLogout, currentStreak, challengeDay, completedDates, todayKey, flameAnimationKey = 0, profilePhoto, onProfilePhotoChange }) => {
  const [menuOpen, setMenuOpen] = useState(false);
  const [profileMenuOpen, setProfileMenuOpen] = useState(false);
  const [streakOpen, setStreakOpen] = useState(false);
  const [photoEditorOpen, setPhotoEditorOpen] = useState(false);
  const [photoDraft, setPhotoDraft] = useState("");
  const [zoom, setZoom] = useState(1);
  const [cropOffset, setCropOffset] = useState({ x: 0, y: 0 });
  const dragRef = useRef(null);
  const headerRef = useRef(null);
  const importInputRef = useRef(null);
  const photoInputRef = useRef(null);

  useEffect(() => {
    const closeOnOutsideClick = (event) => {
      if (!headerRef.current?.contains(event.target)) {
        setMenuOpen(false);
        setProfileMenuOpen(false);
        setStreakOpen(false);
      }
    };
    const closeOnEscape = (event) => {
      if (event.key === "Escape") {
        setMenuOpen(false);
        setProfileMenuOpen(false);
        setStreakOpen(false);
      }
    };
    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, []);

  const handleImportClick = () => {
    setProfileMenuOpen(false);
    importInputRef.current?.click();
  };

  const handleFileChange = async (event) => {
    const file = event.target.files?.[0];
    if (file) await onImportFile(file);
    event.target.value = "";
  };

  return (
    <header className="renovated-header" ref={headerRef}>
      <div className="header-brand">
        <button
          className="header-logo-button"
          type="button"
          aria-label={menuOpen ? "Close ScorchX menu" : "Open ScorchX menu"}
          aria-expanded={menuOpen}
          aria-controls="scorchx-menu"
          onClick={() => { setMenuOpen((open) => !open); setProfileMenuOpen(false); setStreakOpen(false); }}
        >
          <img className="header-logo-image" src="/scorchx-lightning-logo.png" alt="ScorchX" />
        </button>
      </div>
      {menuOpen && (
        <nav className="brand-dropdown" id="scorchx-menu" aria-label="ScorchX menu" role="menu">
          <a href="https://github.com/GeekerQuest/ScorchX---Daily-Progress/tree/main" target="_blank" rel="noopener noreferrer" role="menuitem" onClick={() => setMenuOpen(false)}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="10" r="7.2"/><path d="M8.3 7.3a1.8 1.8 0 1 1 3.2 1.1c-.8.8-1.5 1.1-1.5 2.3M10 13.7v.1"/></svg>
            <span>About</span>
          </a>
          <button type="button" role="menuitem" onClick={() => setMenuOpen(false)}>
            <svg viewBox="0 0 20 20" aria-hidden="true"><path d="m12.8 3.1 4.1 4.1-2 2-4.1-4.1m-1.1 1.1-6.2 6.2a2.1 2.1 0 0 0 3 3l6.2-6.2M4 4l3.3.5 2.2 2.2M4 4l.5 3.3 2.2 2.2m4.1 1.8 3.7 3.7"/></svg>
            <span>Know the developer</span>
          </button>
        </nav>
      )}
      <div className="header-tools">
      <div
        className="streak-widget"
        onMouseEnter={() => setStreakOpen(true)}
        onMouseLeave={() => setStreakOpen(false)}
        onFocus={() => setStreakOpen(true)}
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget)) setStreakOpen(false);
        }}
      >
        <button
          className="streak-capsule"
          type="button"
          aria-label={`${currentStreak} ${currentStreak === 1 ? "day" : "days"} streak. Show check-in calendar.`}
          aria-expanded={streakOpen}
          aria-controls="streak-calendar"
          onClick={() => setStreakOpen(true)}
        >
          <FireIcon day={challengeDay} animationKey={flameAnimationKey} />
          <strong>{currentStreak}</strong>
          <span>streak</span>
        </button>
        {streakOpen && <div className="streak-calendar-anchor" id="streak-calendar"><StreakCalendar todayKey={todayKey} completedDates={completedDates} /></div>}
      </div>
      <div className="profile-menu-wrap">
        <button
          className="profile-menu-toggle"
          type="button"
          aria-label={profileMenuOpen ? "Close profile menu" : "Open profile menu"}
          aria-expanded={profileMenuOpen}
          aria-controls="profile-menu"
          onClick={() => { setProfileMenuOpen((open) => !open); setMenuOpen(false); setStreakOpen(false); }}
        >
          {profilePhoto ? <img className="profile-avatar" src={profilePhoto} alt="" /> : <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="8" r="3.4"/><path d="M5.2 20a6.8 6.8 0 0 1 13.6 0"/></svg>}
        </button>
        {profileMenuOpen && (
          <nav className="brand-dropdown profile-dropdown" id="profile-menu" aria-label="Profile options" role="menu">
            <button type="button" role="menuitem" onClick={() => { setPhotoDraft(""); setZoom(1); setCropOffset({ x: 0, y: 0 }); setPhotoEditorOpen(true); setProfileMenuOpen(false); }}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><circle cx="10" cy="7" r="3"/><path d="M4 17a6 6 0 0 1 12 0M15 4v4m-2-2h4"/></svg>
              <span>{profilePhoto ? "Change photo" : "Add profile photo"}</span>
            </button>
            <button type="button" role="menuitem" onClick={() => { setProfileMenuOpen(false); onReset(); }}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 7a6.5 6.5 0 1 1-.2 5M4 3v4h4"/><path d="M10 6v4l2.6 1.5"/></svg>
              <span>Reset</span>
            </button>
            <button type="button" role="menuitem" onClick={handleImportClick}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 3v10m0 0 3.5-3.5M10 13l-3.5-3.5M4 12v4h12v-4"/></svg>
              <span>Import</span>
            </button>
            <button type="button" role="menuitem" onClick={() => { onExport(); setProfileMenuOpen(false); }}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M10 17V7m0 0L6.5 10.5M10 7l3.5 3.5M4 8V4h12v4"/></svg>
              <span>Export</span>
            </button>
            <div className="profile-menu-divider" />
            <button type="button" role="menuitem" onClick={() => { setProfileMenuOpen(false); onLogout(); }}>
              <svg viewBox="0 0 20 20" aria-hidden="true"><path d="M8 4H4v12h4M11 6l4 4-4 4m4-4H7"/></svg>
              <span>Log out</span>
            </button>
          </nav>
        )}
        <input ref={importInputRef} className="import-file-input" type="file" accept="application/json,.json" onChange={handleFileChange} />
      </div>
      </div>
        {photoEditorOpen && (
          <div className="photo-editor-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setPhotoEditorOpen(false); }}>
            <section className="photo-editor-card" role="dialog" aria-modal="true" aria-labelledby="photo-editor-title">
              <button className="photo-editor-close" type="button" onClick={() => setPhotoEditorOpen(false)} aria-label="Close photo editor">×</button>
              <p className="eyebrow">PROFILE PHOTO</p>
              <h2 id="photo-editor-title">Choose your picture</h2>
              <div className="photo-crop-preview" onPointerDown={(event) => { if (!photoDraft) return; event.currentTarget.setPointerCapture(event.pointerId); dragRef.current = { x: event.clientX, y: event.clientY, offset: cropOffset }; }} onPointerMove={(event) => { if (!dragRef.current) return; const limit = 95 * (zoom - 1); setCropOffset({ x: Math.max(-limit, Math.min(limit, dragRef.current.offset.x + event.clientX - dragRef.current.x)), y: Math.max(-limit, Math.min(limit, dragRef.current.offset.y + event.clientY - dragRef.current.y)) }); }} onPointerUp={() => { dragRef.current = null; }} onPointerCancel={() => { dragRef.current = null; }}>
                {photoDraft ? <img src={photoDraft} alt="Profile crop preview" style={{ transform: "translate(" + cropOffset.x + "px, " + cropOffset.y + "px) scale(" + zoom + ")" }} /> : <span>Your photo<br />appears here</span>}
              </div>
              {photoDraft && <label className="photo-zoom-control">Zoom <input type="range" min="1" max="3" step="0.01" value={zoom} onChange={(event) => { const nextZoom = Number(event.target.value); const limit = 95 * (nextZoom - 1); setZoom(nextZoom); setCropOffset((offset) => ({ x: Math.max(-limit, Math.min(limit, offset.x)), y: Math.max(-limit, Math.min(limit, offset.y)) })); }} /></label>}
              <div className="photo-editor-actions">
                <button type="button" className="photo-upload-button" onClick={() => photoInputRef.current?.click()}>{photoDraft ? "Choose another" : "Upload photo"}</button>
                {photoDraft && <button type="button" className="photo-save-button" onClick={() => {
                  const image = new Image();
                  image.onload = () => {
                    const size = 512;
                    const canvas = document.createElement("canvas");
                    canvas.width = size; canvas.height = size;
                    const context = canvas.getContext("2d");
                    const scale = Math.max(size / image.width, size / image.height) * zoom;
                    const width = image.width * scale; const height = image.height * scale;
                    context.beginPath(); context.arc(size / 2, size / 2, size / 2, 0, Math.PI * 2); context.clip();
                    context.drawImage(image, (size - width) / 2 + cropOffset.x * (size / 190), (size - height) / 2 + cropOffset.y * (size / 190), width, height);
                    onProfilePhotoChange(canvas.toDataURL("image/png"));
                    setPhotoEditorOpen(false);
                  };
                  image.src = photoDraft;
                }}>Save photo</button>}
              </div>
              <input ref={photoInputRef} className="import-file-input" type="file" accept="image/*" onChange={(event) => {
                const file = event.target.files?.[0];
                if (file && file.size <= 8 * 1024 * 1024) {
                  const reader = new FileReader();
                  reader.onload = () => { setPhotoDraft(reader.result); setZoom(1); setCropOffset({ x: 0, y: 0 }); };
                  reader.readAsDataURL(file);
                }
                event.target.value = "";
              }} />
              <p className="photo-editor-hint">Move and zoom the image inside the circle.</p>
            </section>
          </div>
        )}
    </header>
  )
}

export default Header
