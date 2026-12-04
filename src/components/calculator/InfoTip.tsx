"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  INFO_TIP_PAD,
  INFO_TIP_PREFERRED_WIDTH,
  computeInfoTipPlacement,
  readViewportOffset,
  readViewportSize,
  type InfoTipPlacement,
} from "./infoTip/placement";

type InfoTipProps = {
  label: string;
  text: string;
};

type PanelStyle = Pick<
  InfoTipPlacement,
  "top" | "left" | "width" | "maxWidth" | "maxHeight" | "placement"
>;

/**
 * Compact “i” trigger + dismissible popover (Mobbin/Gusto-style).
 * Click/tap and keyboard; Escape / outside click / close button dismiss.
 * Panel is portaled to document.body with fixed coords so ancestor
 * transforms (page entrance animations) cannot trap positioning.
 * Placement clamps to the visual viewport (incl. max-height scroll).
 */
export function InfoTip({ label, text }: InfoTipProps) {
  const [open, setOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [panelStyle, setPanelStyle] = useState<PanelStyle | null>(null);
  const rootRef = useRef<HTMLSpanElement>(null);
  const btnRef = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLSpanElement>(null);
  const panelId = useId();

  useEffect(() => {
    setMounted(true);
  }, []);

  useLayoutEffect(() => {
    if (!open) {
      setPanelStyle(null);
      return;
    }

    let raf = 0;
    let cancelled = false;
    let lastKey = "";
    let measuring = false;

    function update() {
      const trigger = btnRef.current;
      const panel = panelRef.current;
      if (!trigger || !panel) return;

      measuring = true;
      try {
        const viewport = readViewportSize();
        const offset = readViewportOffset();
        const maxWidth = Math.max(0, viewport.width - INFO_TIP_PAD * 2);
        const width = Math.min(INFO_TIP_PREFERRED_WIDTH, maxWidth);

        // Width affects wrapping / scrollHeight. Do not touch maxHeight or
        // overflow here — imperative leftovers survive when React bails out
        // of an identical setState and were the PR #5 overflow regression.
        panel.style.width = `${width}px`;
        panel.style.maxWidth = `${maxWidth}px`;

        const next = computeInfoTipPlacement(
          trigger.getBoundingClientRect(),
          { width, height: panel.scrollHeight },
          viewport,
        );

        const top = next.top + offset.top;
        const left = next.left + offset.left;
        // Recompute maxHeight from final top so top + maxHeight always
        // stays within the visual viewport padding.
        const maxHeight = Math.max(
          0,
          offset.top + viewport.height - INFO_TIP_PAD - top,
        );

        const key = `${top}|${left}|${next.width}|${maxHeight}|${next.placement}`;
        if (cancelled || key === lastKey) return;
        lastKey = key;
        setPanelStyle({
          top,
          left,
          width: next.width,
          maxWidth: next.maxWidth,
          maxHeight,
          placement: next.placement,
        });
      } finally {
        measuring = false;
      }
    }

    function schedule() {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        update();
        // Second pass after paint — fonts/wrapping can change height.
        raf = requestAnimationFrame(update);
      });
    }

    schedule();

    const vv = window.visualViewport;
    window.addEventListener("resize", schedule);
    window.addEventListener("scroll", schedule, true);
    vv?.addEventListener("resize", schedule);
    vv?.addEventListener("scroll", schedule);

    // Remeasure when panel body size changes (fonts / late text).
    const ro =
      typeof ResizeObserver !== "undefined"
        ? new ResizeObserver(() => {
            if (!measuring) schedule();
          })
        : null;
    const body = panelRef.current?.querySelector(".info-tip-panel-body");
    if (body) ro?.observe(body);

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      ro?.disconnect();
      window.removeEventListener("resize", schedule);
      window.removeEventListener("scroll", schedule, true);
      vv?.removeEventListener("resize", schedule);
      vv?.removeEventListener("scroll", schedule);
    };
  }, [open, mounted, text, label]);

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
      if (!t) return;
      if (rootRef.current?.contains(t) || panelRef.current?.contains(t)) return;
      setOpen(false);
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

  const panel =
    open && mounted
      ? createPortal(
          <span
            ref={panelRef}
            id={panelId}
            role="dialog"
            aria-label={label}
            className={`info-tip-panel info-tip-panel--${panelStyle?.placement ?? "below"}`}
            style={
              panelStyle
                ? {
                    top: panelStyle.top,
                    left: panelStyle.left,
                    width: panelStyle.width,
                    maxWidth: panelStyle.maxWidth,
                    maxHeight: panelStyle.maxHeight,
                    overflowX: "hidden",
                    overflowY: "auto",
                    visibility: "visible",
                  }
                : {
                    top: 0,
                    left: 0,
                    // Prefer CSS width clamp while hidden; JS sets exact px after measure.
                    visibility: "hidden" as const,
                  }
            }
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
          </span>,
          document.body,
        )
      : null;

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
      {panel}
    </span>
  );
}
