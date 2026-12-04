import { postcodeArea, priceBandFromPence, priceBandLabel } from "./anonymise";

function assert(cond: unknown, msg: string) {
  if (!cond) throw new Error(msg);
}

assert(postcodeArea("SW1A 1AA") === "SW1A", "outward SW1A");
assert(postcodeArea("sw1a1aa") === "SW1A", "compact outward");
assert(postcodeArea("M1 1AE") === "M1", "single-digit district");
assert(priceBandFromPence(350_000_00) === "350-500k", "350k band");
assert(priceBandLabel("350-500k") === "£350–500k", "band label");

console.log("anonymise tests ok");
