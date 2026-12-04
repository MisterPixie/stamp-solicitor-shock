"use client";

import { gbp } from "@/lib/format";
import type { ScenarioState, ScenarioTotals } from "@/lib/scenario";
import { compareDelta } from "@/lib/scenario";
import { BUYERS, SHARED_METHODS } from "./constants";
import { Field } from "./Field";
import { MoneyInput, PctInput } from "./NumericInputs";
import { Segmented } from "./Segmented";
import type { FlowMode } from "./types";

type Props = {
  open: boolean;
  onToggle: (open: boolean) => void;
  flow: FlowMode;
  totalsA: ScenarioTotals;
  totalsB: ScenarioTotals;
  scenarioB: ScenarioState;
  onChangeB: (next: ScenarioState) => void;
  onResetB: () => void;
  onLoadAIntoForm: () => void;
  onLoadBIntoForm: () => void;
};

export function ComparePanel({
  open,
  onToggle,
  flow,
  totalsA,
  totalsB,
  scenarioB,
  onChangeB,
  onResetB,
  onLoadAIntoForm,
  onLoadBIntoForm,
}: Props) {
  const delta = compareDelta(totalsA, totalsB);
  const cheaper = delta === 0 ? null : delta > 0 ? "A" : "B";

  return (
    <section className="compare" aria-label="Scenario compare">
      <div className="compare-head">
        <div>
          <p className="compare-kicker">Scenario compare</p>
          <p className="compare-sub">
            Side-by-side deals — e.g. stages vs election, or two staircase
            steps. No account.
          </p>
        </div>
        <button
          type="button"
          className={`btn ${open ? "primary" : "ghost"}`}
          aria-pressed={open}
          onClick={() => onToggle(!open)}
        >
          {open ? "Hide compare" : "Compare scenarios"}
        </button>
      </div>

      {open ? (
        <div className="compare-body">
          <div className="compare-heroes" aria-live="polite">
            <article className="compare-card">
              <p className="compare-card-label">Scenario A</p>
              <p className="compare-card-title">{totalsA.label}</p>
              <p className="compare-card-total">{gbp(totalsA.dayOne)}</p>
              <p className="compare-card-hint">
                {flow === "staircasing" ? "Cash for this step" : "Day-one cash"}
              </p>
              <button
                type="button"
                className="btn ghost compare-load"
                onClick={onLoadAIntoForm}
              >
                Edit A in form
              </button>
            </article>
            <article className="compare-card compare-card-b">
              <p className="compare-card-label">Scenario B</p>
              <p className="compare-card-title">{totalsB.label}</p>
              <p className="compare-card-total">{gbp(totalsB.dayOne)}</p>
              <p className="compare-card-hint">
                {flow === "staircasing" ? "Cash for this step" : "Day-one cash"}
              </p>
              <button
                type="button"
                className="btn ghost compare-load"
                onClick={onLoadBIntoForm}
              >
                Edit B in form
              </button>
            </article>
          </div>

          <p className="compare-delta">
            {cheaper === null
              ? "Same day-one cash"
              : cheaper === "A"
                ? `A is cheaper by ${gbp(Math.abs(delta))}`
                : `B is cheaper by ${gbp(Math.abs(delta))}`}
          </p>

          <table className="compare-table">
            <thead>
              <tr>
                <th scope="col">Line</th>
                <th scope="col">A</th>
                <th scope="col">B</th>
              </tr>
            </thead>
            <tbody>
              {flow === "staircasing" ? (
                <>
                  <CompareRow
                    label="Premium"
                    a={gbp(totalsA.premium)}
                    b={gbp(totalsB.premium)}
                  />
                  <CompareRow
                    label="Tax"
                    a={gbp(totalsA.tax)}
                    b={gbp(totalsB.tax)}
                  />
                  <CompareRow
                    label="Fees"
                    a={gbp(totalsA.fees)}
                    b={gbp(totalsB.fees)}
                  />
                </>
              ) : (
                <>
                  <CompareRow
                    label="Tax"
                    a={gbp(totalsA.tax)}
                    b={gbp(totalsB.tax)}
                  />
                  <CompareRow
                    label="Deposit"
                    a={gbp(totalsA.deposit)}
                    b={gbp(totalsB.deposit)}
                  />
                  <CompareRow
                    label="Other fees"
                    a={gbp(totalsA.fees)}
                    b={gbp(totalsB.fees)}
                  />
                </>
              )}
              <CompareRow
                label="Total"
                a={gbp(totalsA.dayOne)}
                b={gbp(totalsB.dayOne)}
                strong
              />
            </tbody>
          </table>

          <div className="compare-b-edits">
            <p className="compare-b-title">Tweak scenario B</p>
            <div className="compare-b-grid">
              <Field label="Price / market value">
                <MoneyInput
                  value={scenarioB.price}
                  onChange={(price) => onChangeB({ ...scenarioB, price })}
                  ariaLabel="Scenario B price"
                />
              </Field>

              {flow === "staircasing" ? (
                <>
                  <Field label="Current share %">
                    <PctInput
                      value={scenarioB.currentShare}
                      onChange={(currentShare) =>
                        onChangeB({ ...scenarioB, currentShare })
                      }
                      ariaLabel="Scenario B current share"
                    />
                  </Field>
                  <Field label="Target share %">
                    <PctInput
                      value={scenarioB.targetShare}
                      onChange={(targetShare) =>
                        onChangeB({ ...scenarioB, targetShare })
                      }
                      ariaLabel="Scenario B target share"
                    />
                  </Field>
                </>
              ) : scenarioB.purchaseType === "shared_ownership" ? (
                <>
                  <Field label="Share %">
                    <PctInput
                      value={scenarioB.sharePct}
                      onChange={(sharePct) =>
                        onChangeB({ ...scenarioB, sharePct })
                      }
                      ariaLabel="Scenario B share percent"
                    />
                  </Field>
                  {scenarioB.nation === "scotland" ? (
                    <p className="field-hint" role="note">
                      Scotland: share premium only (no MV election).
                    </p>
                  ) : (
                    <Field label="Tax method">
                      <Segmented
                        options={SHARED_METHODS}
                        value={scenarioB.sharedMethod}
                        onChange={(sharedMethod) =>
                          onChangeB({ ...scenarioB, sharedMethod })
                        }
                        ariaLabel="Scenario B shared tax method"
                      />
                    </Field>
                  )}
                </>
              ) : scenarioB.purchaseType === "right_to_buy" ||
                scenarioB.purchaseType === "right_to_acquire" ? (
                <Field label="Discounted price">
                  <MoneyInput
                    value={scenarioB.discountedPrice}
                    onChange={(discountedPrice) =>
                      onChangeB({ ...scenarioB, discountedPrice })
                    }
                    ariaLabel="Scenario B discounted price"
                  />
                </Field>
              ) : scenarioB.purchaseType === "auction" ? (
                <Field label="Auction buffer">
                  <MoneyInput
                    value={scenarioB.auctionBuffer}
                    onChange={(auctionBuffer) =>
                      onChangeB({ ...scenarioB, auctionBuffer })
                    }
                    ariaLabel="Scenario B auction buffer"
                  />
                </Field>
              ) : (
                <Field label="Buyer type">
                  <Segmented
                    options={BUYERS}
                    value={scenarioB.buyerType}
                    onChange={(buyerType) =>
                      onChangeB({ ...scenarioB, buyerType })
                    }
                    ariaLabel="Scenario B buyer type"
                  />
                </Field>
              )}
            </div>
            <button type="button" className="btn ghost" onClick={onResetB}>
              Reset B from A’s variant
            </button>
          </div>
        </div>
      ) : null}
    </section>
  );
}

function CompareRow({
  label,
  a,
  b,
  strong,
}: {
  label: string;
  a: string;
  b: string;
  strong?: boolean;
}) {
  return (
    <tr className={strong ? "compare-row-total" : undefined}>
      <th scope="row">{label}</th>
      <td>{a}</td>
      <td>{b}</td>
    </tr>
  );
}
