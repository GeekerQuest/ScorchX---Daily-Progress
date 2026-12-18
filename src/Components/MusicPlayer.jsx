import { useEffect, useRef, useState } from "react";
import "./MusicPlayer.css";

const tracks = ["Calm.mp3", "Rain and Piano.mp3"].map((file) => ({
  name: file.replace(/\.mp3$/i, ""),
  src: "/music/" + encodeURIComponent(file),
}));

const MusicPlayer = () => {
  const [open, setOpen] = useState(false);
  const [playing, setPlaying] = useState(false);
  const [trackIndex, setTrackIndex] = useState(0);
  const [volume, setVolume] = useState(14);
  const [error, setError] = useState("");
  const audioRef = useRef(null);
  const dockRef = useRef(null);

  useEffect(() => {
    if (audioRef.current) audioRef.current.volume = volume / 100;
  }, [volume]);

  useEffect(() => {
    if (!open) return;
    const dismiss = (event) => {
      if (event.type === "keydown" ? event.key === "Escape" : !dockRef.current?.contains(event.target)) setOpen(false);
    };
    document.addEventListener("keydown", dismiss);
    document.addEventListener("pointerdown", dismiss);
    return () => {
      document.removeEventListener("keydown", dismiss);
      document.removeEventListener("pointerdown", dismiss);
    };
  }, [open]);

  const playAudio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    audio.play().catch((issue) => {
      if (issue.name !== "AbortError") setError("Couldn’t play this track. Please try again.");
    });
  };

  const selectTrack = (index, autoplay) => {
    const audio = audioRef.current;
    if (!audio) return;
    setError("");
    setTrackIndex(index);
    if (audio.getAttribute("src") !== tracks[index].src) {
      audio.src = tracks[index].src;
      audio.load();
    }
    if (autoplay) playAudio();
  };

  const togglePlayback = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (audio.paused) {
      if (!audio.getAttribute("src")) selectTrack(trackIndex, true);
      else playAudio();
    } else {
      audio.pause();
    }
  };

  const changeTrack = (offset) => {
    const next = (trackIndex + offset + tracks.length) % tracks.length;
    selectTrack(next, !audioRef.current?.paused);
  };

  return (
    <div className="music-player-dock" ref={dockRef}>
      <audio
        ref={audioRef}
        preload="none"
        onPlay={() => setPlaying(true)}
        onPause={() => setPlaying(false)}
        onEnded={() => selectTrack((trackIndex + 1) % tracks.length, true)}
        onError={() => setError("Couldn’t load this track. Please try again.")}
      />
      {open && (
        <section className="music-player-popover" aria-label="Music player">
          <div className="music-player-heading">
            <div><span className="music-player-kicker">SCORCHX SOUND</span><h2>Music player</h2></div>
            <button className="music-close-button" type="button" onClick={() => setOpen(false)} aria-label="Close music player">×</button>
          </div>
          <div className="music-track-row">
            <div className={playing ? "music-player-record is-playing" : "music-player-record"} aria-hidden="true"><span /></div>
            <div className="music-track-details"><strong>{tracks[trackIndex].name}</strong><span>{playing ? "Playing" : "Paused"}</span></div>
          </div>
          <div className="music-transport">
            <button type="button" onClick={() => changeTrack(-1)} aria-label="Previous track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 5v14M19 6l-9 6 9 6z" /></svg></button>
            <button className="music-play-button" type="button" onClick={togglePlayback} aria-label={playing ? "Pause" : "Play"}>
              {playing ? <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M8 6v12M16 6v12" /></svg> : <svg viewBox="0 0 24 24" aria-hidden="true"><path d="m8 5 11 7-11 7z" /></svg>}
            </button>
            <button type="button" onClick={() => changeTrack(1)} aria-label="Next track"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 5v14M5 6l9 6-9 6z" /></svg></button>
          </div>
          <label className="music-volume-control">
            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 10v4h4l5 4V6l-5 4H4zm12-2a5 5 0 0 1 0 8m2-11a9 9 0 0 1 0 14" /></svg>
            <input type="range" min="0" max="100" value={volume} onChange={(event) => setVolume(Number(event.target.value))} aria-label="Volume" />
            <span className="music-volume-value">{volume}%</span>
          </label>
          <div className="music-track-list" aria-label="Tracks">
            {tracks.map((track, index) => (
              <button key={track.src} type="button" aria-pressed={index === trackIndex} onClick={() => selectTrack(index, true)}>
                <span>{track.name}</span><span aria-hidden="true">{index === trackIndex && playing ? "♫" : ""}</span>
              </button>
            ))}
          </div>
          {error && <p className="music-player-error" role="status">{error}</p>}
        </section>
      )}
      <button className={playing ? "music-orb is-playing" : "music-orb"} type="button" onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? "Close music player" : "Open music player"}>
        <span className="music-orb-mark" aria-hidden="true">
          <svg viewBox="0 0 40 40">
            <circle className="music-disc" cx="20" cy="20" r="16" />
            <path className="music-groove" d="M9.8 19.5a10.2 10.2 0 0 1 9.7-9.7" />
            <circle className="music-disc-center" cx="20" cy="20" r="2.5" />
          </svg>
        </span>
      </button>
    </div>
  );
};

export default MusicPlayer;
