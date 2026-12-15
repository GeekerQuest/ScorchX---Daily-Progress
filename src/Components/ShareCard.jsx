import { useEffect, useRef, useState } from "react";
import { createStreakPoster } from "../utils/shareImage.js";

const ShareCard = ({ name, dayNumber, duration, streak, completedDates, todayKey }) => {
  const [dialogOpen, setDialogOpen] = useState(false);
  const [imageFile, setImageFile] = useState(null);
  const [imageUrl, setImageUrl] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [message, setMessage] = useState("");
  const closeButtonRef = useRef(null);
  const completedDatesKey = completedDates.join("|");

  useEffect(() => {
    if (!dialogOpen) return undefined;
    let cancelled = false;
    let objectUrl = "";
    setIsGenerating(true);
    setMessage("");
    createStreakPoster({ name, challengeDay: dayNumber, duration, streak, completedDates: completedDatesKey ? completedDatesKey.split("|") : [], todayKey })
      .then((file) => {
        if (cancelled) return;
        objectUrl = URL.createObjectURL(file);
        setImageFile(file);
        setImageUrl(objectUrl);
      })
      .catch(() => setMessage("Could not create the recap image. Please try again."))
      .finally(() => { if (!cancelled) setIsGenerating(false); });
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setDialogOpen(false);
    };
    window.addEventListener("keydown", closeOnEscape);
    window.setTimeout(() => closeButtonRef.current?.focus(), 0);
    return () => {
      cancelled = true;
      if (objectUrl) URL.revokeObjectURL(objectUrl);
      window.removeEventListener("keydown", closeOnEscape);
    };
  }, [dialogOpen, name, dayNumber, duration, streak, completedDatesKey, todayKey]);

  if (streak < 7) return null;

  const shareImage = async () => {
    if (!imageFile) return;
    if (!navigator.share || !navigator.canShare?.({ files: [imageFile] })) {
      setMessage("Image sharing isn’t supported here. Download the recap to post it from another app.");
      return;
    }
    try {
      await navigator.share({ files: [imageFile], title: "My ScorchX streak", text: "A promise, kept daily." });
      setDialogOpen(false);
    } catch (error) {
      if (error.name !== "AbortError") setMessage("Could not open the share menu. You can download the image instead.");
    }
  };

  const downloadImage = () => {
    if (!imageUrl) return;
    const link = document.createElement("a");
    link.href = imageUrl;
    link.download = imageFile?.name || "scorchx-streak.png";
    document.body.appendChild(link);
    link.click();
    link.remove();
  };

  return (
    <>
      <section className="share-card" aria-label="Share your streak recap">
        <div className="share-copy">
          <h2>Your {streak}-day streak is ready to share</h2>
          <p>Make a ScorchX recap image from your check-ins.</p>
        </div>
        <button className="share-button" type="button" onClick={() => setDialogOpen(true)}>
          <svg viewBox="0 0 24 24" fill="none" aria-hidden="true">
            <circle cx="18" cy="5" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="6" cy="12" r="3" stroke="currentColor" strokeWidth="1.8" />
            <circle cx="18" cy="19" r="3" stroke="currentColor" strokeWidth="1.8" />
            <path d="m8.7 10.7 6.6-4.4M8.7 13.3l6.6 4.4" stroke="currentColor" strokeWidth="1.8" />
          </svg>
          Share recap
        </button>
      </section>

      {dialogOpen && (
        <div
          className="share-backdrop"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setDialogOpen(false);
          }}
        >
          <section className="share-dialog share-recap-dialog" role="dialog" aria-modal="true" aria-labelledby="share-title">
            <div className="share-dialog-heading">
              <div>
                <p className="share-dialog-eyebrow">SCORCHX · STREAK RECAP</p>
                <h2 id="share-title">Your hard work, in a snapshot</h2>
              </div>
              <button ref={closeButtonRef} className="share-dialog-close" type="button" onClick={() => setDialogOpen(false)} aria-label="Close share options">×</button>
            </div>
            <div className="share-image-frame">
              {imageUrl ? <img className="share-image-preview" src={imageUrl} alt={`ScorchX recap for ${name}, showing a ${streak}-day streak`} /> : (
                <div className="share-image-loading" role="status">{isGenerating ? "Creating your recap…" : "Recap preview unavailable"}</div>
              )}
            </div>
            <div className="share-recap-actions">
              <button className="share-button" type="button" onClick={shareImage} disabled={!imageFile}>
                <svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M12 16V4m0 0L8 8m4-4 4 4M5 13v5a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" /></svg>
                Share image
              </button>
              <button className="share-download-button" type="button" onClick={downloadImage} disabled={!imageUrl}>
                Download image
              </button>
            </div>
            {message && <p className="share-dialog-message" role="status">{message}</p>}
            <p className="share-recap-hint">Use your device’s share menu to send the image to supported apps, or download it to post anywhere.</p>
          </section>
        </div>
      )}
    </>
  );
};

export default ShareCard;
