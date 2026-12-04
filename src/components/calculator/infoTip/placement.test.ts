import assert from "node:assert/strict";
import {
  INFO_TIP_GAP,
  INFO_TIP_PAD,
  computeInfoTipPlacement,
} from "./placement";

function rect(
  left: number,
  top: number,
  width: number,
  height: number,
): DOMRectReadOnly {
  return {
    left,
    top,
    width,
    height,
    right: left + width,
    bottom: top + height,
    x: left,
    y: top,
    toJSON() {
      return this;
    },
  };
}

const viewport = { width: 375, height: 667 };
const panel = { width: 280, height: 120 };

{
  const tip = computeInfoTipPlacement(
    rect(20, 100, 18, 18),
    panel,
    viewport,
  );
  assert.equal(tip.placement, "below");
  assert.equal(tip.left, INFO_TIP_PAD);
  assert.equal(tip.width, 280);
  assert.equal(tip.maxWidth, viewport.width - INFO_TIP_PAD * 2);
  assert.equal(tip.top, 100 + 18 + INFO_TIP_GAP);
  assert.equal(tip.maxHeight, viewport.height - INFO_TIP_PAD - tip.top);
}

{
  const tip = computeInfoTipPlacement(
    rect(340, 100, 18, 18),
    panel,
    viewport,
  );
  assert.equal(tip.placement, "below");
  assert.equal(tip.left, viewport.width - INFO_TIP_PAD - 280);
  assert.ok(tip.left + tip.width <= viewport.width - INFO_TIP_PAD + 0.5);
}

{
  const tip = computeInfoTipPlacement(
    rect(180, 600, 18, 18),
    panel,
    viewport,
  );
  assert.equal(tip.placement, "above");
  assert.ok(tip.top + panel.height <= 600 - INFO_TIP_GAP + 0.5);
  assert.ok(tip.top >= INFO_TIP_PAD);
}

{
  const tip = computeInfoTipPlacement(
    rect(180, 40, 18, 18),
    { width: 400, height: 80 },
    viewport,
  );
  assert.equal(tip.maxWidth, viewport.width - INFO_TIP_PAD * 2);
  assert.equal(tip.width, tip.maxWidth);
  assert.ok(tip.left >= INFO_TIP_PAD);
  assert.ok(tip.left + tip.width <= viewport.width - INFO_TIP_PAD + 0.5);
}

{
  // Narrow viewport: width must fit with padding on both sides.
  const narrow = { width: 280, height: 600 };
  const tip = computeInfoTipPlacement(
    rect(250, 80, 18, 18),
    { width: 280, height: 100 },
    narrow,
  );
  assert.equal(tip.width, narrow.width - INFO_TIP_PAD * 2);
  assert.equal(tip.left, INFO_TIP_PAD);
  assert.ok(tip.left + tip.width <= narrow.width - INFO_TIP_PAD + 0.5);
}

{
  // Tall copy: panel is capped so top + maxHeight stays in the viewport.
  const short = { width: 320, height: 568 };
  const tip = computeInfoTipPlacement(
    rect(40, 200, 18, 18),
    { width: 280, height: 900 },
    short,
  );
  assert.ok(tip.top >= INFO_TIP_PAD);
  assert.equal(tip.maxHeight, short.height - INFO_TIP_PAD - tip.top);
  assert.ok(tip.top + tip.maxHeight <= short.height - INFO_TIP_PAD + 0.5);
}

{
  // Bottom-edge trigger with tall panel still stays on-screen.
  const short = { width: 320, height: 568 };
  const tip = computeInfoTipPlacement(
    rect(40, 520, 18, 18),
    { width: 280, height: 400 },
    short,
  );
  assert.equal(tip.placement, "above");
  assert.ok(tip.top >= INFO_TIP_PAD);
  assert.ok(tip.top + tip.maxHeight <= short.height - INFO_TIP_PAD + 0.5);
}

{
  // Mid-viewport tip: maxHeight shrinks with top (cannot spill past bottom).
  const tip = computeInfoTipPlacement(
    rect(40, 100, 18, 18),
    { width: 280, height: 80 },
    { width: 320, height: 568 },
  );
  assert.equal(tip.placement, "below");
  assert.equal(tip.maxHeight, 568 - INFO_TIP_PAD - tip.top);
  assert.ok(tip.top + tip.maxHeight <= 568 - INFO_TIP_PAD + 0.5);
}

console.log("infoTip placement tests passed");
