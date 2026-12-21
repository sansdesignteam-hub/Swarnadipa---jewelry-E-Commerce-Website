"use client";

import { useEffect, useState } from "react";

/** Pauses / resumes every autoplaying video on the page (WCAG 2.2.2). Sits in the 48px slot the design reserves. */
export function MotionToggle({ className, dark }: { className?: string; dark?: boolean }) {
  const [paused, setPaused] = useState(false);
  useEffect(() => {
    const sync = () => setPaused(document.documentElement.classList.contains("motion-paused"));
    sync();
    window.addEventListener("motion-toggle", sync);
    return () => window.removeEventListener("motion-toggle", sync);
  }, []);
  return (
    <button
      type="button"
      className={`motion-toggle${dark ? " motion-toggle--dark" : ""} ${className ?? ""}`}
      aria-pressed={paused}
      aria-label={paused ? "Play background videos" : "Pause background videos"}
      onClick={() => {
        document.documentElement.classList.toggle("motion-paused");
        window.dispatchEvent(new Event("motion-toggle"));
      }}
    >
      {paused ? (
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5v11l9-5.5z" fill="currentColor" /></svg>
      ) : (
        <svg width="16" height="16" viewBox="0 0 16 16" aria-hidden="true"><path d="M4 2.5h2.5v11H4zM9.5 2.5H12v11H9.5z" fill="currentColor" /></svg>
      )}
    </button>
  );
}
