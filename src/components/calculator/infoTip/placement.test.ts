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
  assert.equal(tip.maxWidth, viewport.width - INFO_TIP_PAD * 2);
  assert.equal(tip.top, 100 + 18 + INFO_TIP_GAP);
}

{
  const tip = computeInfoTipPlacement(
    rect(340, 100, 18, 18),
    panel,
    viewport,
  );
  assert.equal(tip.placement, "below");
  assert.equal(tip.left, viewport.width - INFO_TIP_PAD - 280);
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
  assert.ok(tip.left >= INFO_TIP_PAD);
  assert.ok(tip.left + tip.maxWidth <= viewport.width - INFO_TIP_PAD + 0.5);
}

console.log("infoTip placement tests passed");
