"use client";

import { useEffect, useId, useRef, useState } from "react";

type InfoTipProps = {
  label: string;
  text: string;
};

/**
 * Compact “i” trigger + dismissible popover (Mobbin/Gusto-style).
 * Click/tap and keyboard; Escape / outside click / close button dismiss.
 */
export function InfoTip({ label, text }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelId = useId();

  useEffect(() => {
    if (!open) return;

    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") {
        e.stopPropagation();
        setOpen(false);
        btnRef.current?.focus();
      }
    }

    function onPointer(e: MouseEvent | TouchEvent) {
      const t = e.target as Node | null;
      if (rootRef.current && t && !rootRef.current.contains(t)) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", onKey);
    document.addEventListener("mousedown", onPointer);
    document.addEventListener("touchstart", onPointer);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("mousedown", onPointer);
      document.removeEventListener("touchstart", onPointer);
    };
  }, [open]);

  return (
    <span className={`info-tip ${open ? "is-open" : ""}`} ref={rootRef}>
      <button
        ref={btnRef}
        type="button"
        className="info-tip-btn"
        aria-label={`About ${label}`}
        aria-expanded={open}
        aria-controls={panelId}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <span aria-hidden="true">i</span>
      </button>
      {open ? (
        <span
          id={panelId}
          role="dialog"
          aria-label={label}
          className="info-tip-panel"
        >
          <span className="info-tip-panel-head">
            <span className="info-tip-panel-title">{label}</span>
            <button
              type="button"
              className="info-tip-close"
              aria-label={`Close ${label} help`}
              onClick={() => {
                setOpen(false);
                btnRef.current?.focus();
              }}
            >
              ×
            </button>
          </span>
          <span className="info-tip-panel-body">{text}</span>
        </span>
      ) : null}
    </span>
  );
}
