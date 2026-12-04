"use client";

import { useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import {
  INFO_TIP_PAD,
  INFO_TIP_PREFERRED_WIDTH,
  computeInfoTipPlacement,
  type InfoTipPlacement,
} from "./infoTip/placement";

type InfoTipProps = {
  label: string;
  text: string;
};

type PanelStyle = Pick<InfoTipPlacement, "top" | "left" | "maxWidth"> & {
  width: number;
  placement: InfoTipPlacement["placement"];
};

/**
 * Compact “i” trigger + dismissible popover (Mobbin/Gusto-style).
 * Click/tap and keyboard; Escape / outside click / close button dismiss.
 * Panel is portaled to document.body with fixed coords so ancestor
 * transforms (page entrance animations) cannot trap positioning.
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

    function update() {
      const trigger = btnRef.current;
      const panel = panelRef.current;
      if (!trigger || !panel) return;

      const triggerRect = trigger.getBoundingClientRect();
      const maxWidth = Math.max(0, window.innerWidth - INFO_TIP_PAD * 2);
      const width = Math.min(INFO_TIP_PREFERRED_WIDTH, maxWidth);
      panel.style.width = `${width}px`;
      panel.style.maxWidth = `${maxWidth}px`;

      const panelRect = panel.getBoundingClientRect();
      const next = computeInfoTipPlacement(
        triggerRect,
        { width: panelRect.width, height: panelRect.height },
        { width: window.innerWidth, height: window.innerHeight },
      );
      setPanelStyle({
        top: next.top,
        left: next.left,
        width,
        maxWidth: next.maxWidth,
        placement: next.placement,
      });
    }

    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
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
                    visibility: "visible",
                  }
                : {
                    top: 0,
                    left: 0,
                    visibility: "hidden",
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
