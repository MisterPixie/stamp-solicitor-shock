/** Safe inset from the viewport edges (px). */
export const INFO_TIP_PAD = 12;

/** Gap between the trigger and the panel (px). */
export const INFO_TIP_GAP = 8;

/** Preferred panel width before viewport clamping (px). */
export const INFO_TIP_PREFERRED_WIDTH = 280;

export type InfoTipPlacement = {
  top: number;
  left: number;
  width: number;
  maxWidth: number;
  maxHeight: number;
  placement: "above" | "below";
};

type Size = { width: number; height: number };
type Viewport = { width: number; height: number };

/**
 * Flip / shift an info panel so it stays inside the viewport with padding.
 * Prefer below the trigger; flip above when there is more room there.
 * Tall copy is capped with maxHeight so the panel can scroll instead of
 * spilling past the bottom edge.
 */
export function computeInfoTipPlacement(
  trigger: DOMRectReadOnly,
  panel: Size,
  viewport: Viewport,
  options?: { pad?: number; gap?: number },
): InfoTipPlacement {
  const pad = options?.pad ?? INFO_TIP_PAD;
  const gap = options?.gap ?? INFO_TIP_GAP;

  const maxWidth = Math.max(0, viewport.width - pad * 2);
  const width = Math.min(panel.width, maxWidth);
  const viewportMaxHeight = Math.max(0, viewport.height - pad * 2);
  const height = Math.min(panel.height, viewportMaxHeight);

  const spaceBelow = viewport.height - trigger.bottom - gap - pad;
  const spaceAbove = trigger.top - gap - pad;
  const placement: "above" | "below" =
    spaceBelow < height && spaceAbove > spaceBelow ? "above" : "below";

  let top =
    placement === "below"
      ? trigger.bottom + gap
      : trigger.top - gap - height;

  const minTop = pad;
  const maxTop = Math.max(pad, viewport.height - pad - height);
  top = Math.min(Math.max(top, minTop), maxTop);

  // maxHeight is relative to the chosen top so the box can never extend
  // past the bottom padding — even if content grows before a remeasure.
  const maxHeight = Math.max(0, viewport.height - pad - top);

  let left = trigger.left + trigger.width / 2 - width / 2;
  const minLeft = pad;
  const maxLeft = Math.max(pad, viewport.width - pad - width);
  left = Math.min(Math.max(left, minLeft), maxLeft);

  return { top, left, width, maxWidth, maxHeight, placement };
}

/** Prefer the visual viewport (mobile browser chrome) over layout viewport. */
export function readViewportSize(): Viewport {
  if (typeof window === "undefined") {
    return { width: 0, height: 0 };
  }
  const vv = window.visualViewport;
  return {
    width: vv?.width ?? window.innerWidth,
    height: vv?.height ?? window.innerHeight,
  };
}

/**
 * Fixed-position coords are layout-viewport relative; when the visual
 * viewport is offset (pinch-zoom / some mobile browsers), shift by the
 * visualViewport offset so the panel stays in the visible area.
 */
export function readViewportOffset(): { top: number; left: number } {
  if (typeof window === "undefined") {
    return { top: 0, left: 0 };
  }
  const vv = window.visualViewport;
  return {
    top: vv?.offsetTop ?? 0,
    left: vv?.offsetLeft ?? 0,
  };
}
