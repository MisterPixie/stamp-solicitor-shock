/** Safe inset from the viewport edges (px). */
export const INFO_TIP_PAD = 12;

/** Gap between the trigger and the panel (px). */
export const INFO_TIP_GAP = 8;

/** Preferred panel width before viewport clamping (px). */
export const INFO_TIP_PREFERRED_WIDTH = 280;

export type InfoTipPlacement = {
  top: number;
  left: number;
  maxWidth: number;
  placement: "above" | "below";
};

type Size = { width: number; height: number };
type Viewport = { width: number; height: number };

/**
 * Flip / shift an info panel so it stays inside the viewport with padding.
 * Prefer below the trigger; flip above when there is more room there.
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
  const height = panel.height;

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

  let left = trigger.left + trigger.width / 2 - width / 2;
  const minLeft = pad;
  const maxLeft = Math.max(pad, viewport.width - pad - width);
  left = Math.min(Math.max(left, minLeft), maxLeft);

  return { top, left, maxWidth, placement };
}
