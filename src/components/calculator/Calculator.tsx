"use client";

import { useDeferredValue, useMemo, useState } from "react";
import type {
  BuyerType,
  Nation,
  PurchaseType,
  SharedTaxMethod,
} from "@/lib/tax";
import {
  estimateLandTax,
  estimateStaircasingTax,
  landTaxLabel,
  projectStaircasingToFull,
  sharePrice,
} from "@/lib/tax";
import { COPY, DEFAULTS } from "@/lib/defaults";
import {
  createCompareVariant,
  computeScenarioTotals,
  type ScenarioState,
  type SharePayload,
} from "@/lib/scenario";
import { BUYERS, FLOWS, NATIONS } from "./constants";
import { BuyingForm } from "./BuyingForm";
import { buildBuyingSummary, buildStairSummary } from "./buildSummary";
import { ComparePanel } from "./ComparePanel";
import { formatPct } from "./formatters";
import { Field } from "./Field";
import { FIELD_HELP } from "./fieldHelp";
import { ResultsPanel } from "./ResultsPanel";
import {
  applyScenario,
  collectScenario,
  type ScenarioSetters,
} from "./scenarioBridge";
import { Segmented } from "./Segmented";
import { ShareControls } from "./ShareControls";
import { StaircasingForm } from "./StaircasingForm";
import { SummaryCta } from "./SummaryCta";
import type { FlowMode, SurveyType } from "./types";
import { useShareUrl } from "./useShareUrl";

export default function Calculator() {
  const [flow, setFlow] = useState<FlowMode>("buying");
  const [price, setPrice] = useState<number>(DEFAULTS.purchasePrice);
  const [nation, setNation] = useState<Nation>("england_ni");
  const [buyerType, setBuyerType] = useState<BuyerType>("first_time");
  const [purchaseType, setPurchaseType] = useState<PurchaseType>("standard");
  const [sharePct, setSharePct] = useState<number>(40);
  const [sharedMethod, setSharedMethod] =
    useState<SharedTaxMethod>("stages");
  const [nonUkResident, setNonUkResident] = useState(false);
  const [depositPct, setDepositPct] = useState<number>(DEFAULTS.depositPct);
  const [solicitor, setSolicitor] = useState<number>(DEFAULTS.solicitor);
  const [searches, setSearches] = useState<number>(DEFAULTS.searches);
  const [surveyType, setSurveyType] = useState<SurveyType>("level2");
  const [mortgageFees, setMortgageFees] = useState<number>(DEFAULTS.mortgageFees);
  const [rollMortgage, setRollMortgage] = useState(false);
  const [removals, setRemovals] = useState<number>(DEFAULTS.removals);
  const [furnitureOn, setFurnitureOn] = useState(false);
  const [furniture, setFurniture] = useState<number>(DEFAULTS.furniture);

  const [currentShare, setCurrentShare] = useState<number>(
    DEFAULTS.stairCurrentShare,
  );
  const [targetShare, setTargetShare] = useState<number>(
    DEFAULTS.stairTargetShare,
  );
  const [priorElection, setPriorElection] = useState(false);
  const [priorPaidOverride, setPriorPaidOverride] = useState(false);
  const [priorPaid, setPriorPaid] = useState<number>(0);
  const [landlord, setLandlord] = useState("");
  const [stairSolicitor, setStairSolicitor] = useState<number>(
    DEFAULTS.stairSolicitor,
  );
  const [stairValuation, setStairValuation] = useState<number>(
    DEFAULTS.stairValuation,
  );
  const [stairHaAdmin, setStairHaAdmin] = useState<number>(
    DEFAULTS.stairHaAdmin,
  );
  const [stairMortgage, setStairMortgage] = useState<number>(
    DEFAULTS.stairMortgageFees,
  );
  const [rollStairMortgage, setRollStairMortgage] = useState(false);
  const [showProjection, setShowProjection] = useState(true);
  const [stepSize, setStepSize] = useState<number>(DEFAULTS.stairStepSize);

  const [leadName, setLeadName] = useState("");
  const [leadEmail, setLeadEmail] = useState("");
  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const [compareOpen, setCompareOpen] = useState(false);
  const [scenarioB, setScenarioB] = useState<ScenarioState | null>(null);

  const setters: ScenarioSetters = {
    setFlow,
    setPrice,
    setNation,
    setBuyerType,
    setPurchaseType,
    setSharePct,
    setSharedMethod,
    setNonUkResident,
    setDepositPct,
    setSolicitor,
    setSearches,
    setSurveyType,
    setMortgageFees,
    setRollMortgage,
    setRemovals,
    setFurnitureOn,
    setFurniture,
    setCurrentShare,
    setTargetShare,
    setPriorElection,
    setPriorPaidOverride,
    setPriorPaid,
    setLandlord,
    setStairSolicitor,
    setStairValuation,
    setStairHaAdmin,
    setStairMortgage,
    setRollStairMortgage,
    setShowProjection,
    setStepSize,
  };

  const scenarioA = useMemo(
    () =>
      collectScenario({
        flow,
        price,
        nation,
        buyerType,
        purchaseType,
        sharePct,
        sharedMethod,
        nonUkResident,
        depositPct,
        solicitor,
        searches,
        surveyType,
        mortgageFees,
        rollMortgage,
        removals,
        furnitureOn,
        furniture,
        currentShare,
        targetShare,
        priorElection,
        priorPaidOverride,
        priorPaid,
        landlord,
        stairSolicitor,
        stairValuation,
        stairHaAdmin,
        stairMortgage,
        rollStairMortgage,
        showProjection,
        stepSize,
      }),
    [
      flow,
      price,
      nation,
      buyerType,
      purchaseType,
      sharePct,
      sharedMethod,
      nonUkResident,
      depositPct,
      solicitor,
      searches,
      surveyType,
      mortgageFees,
      rollMortgage,
      removals,
      furnitureOn,
      furniture,
      currentShare,
      targetShare,
      priorElection,
      priorPaidOverride,
      priorPaid,
      landlord,
      stairSolicitor,
      stairValuation,
      stairHaAdmin,
      stairMortgage,
      rollStairMortgage,
      showProjection,
      stepSize,
    ],
  );

  function hydrateFromShare(payload: SharePayload) {
    applyScenario(payload.a, setters);
    if (payload.b) {
      setScenarioB(payload.b);
      setCompareOpen(true);
    }
  }

  const { shareUrl } = useShareUrl(
    scenarioA,
    scenarioB,
    compareOpen,
    hydrateFromShare,
  );

  const deferredPrice = useDeferredValue(price);
  const isStair = flow === "staircasing";
  const isShared = purchaseType === "shared_ownership";
  const equityPrice = isShared
    ? sharePrice(deferredPrice, sharePct)
    : deferredPrice;

  const surveyCost =
    surveyType === "level2"
      ? DEFAULTS.surveyLevel2
      : surveyType === "level3"
        ? DEFAULTS.surveyLevel3
        : 0;

  const buyTax = useMemo(
    () =>
      estimateLandTax({
        marketValue: deferredPrice,
        nation,
        buyerType,
        purchaseType,
        sharePct,
        sharedMethod,
        nonUkResident,
      }),
    [
      deferredPrice,
      nation,
      buyerType,
      purchaseType,
      sharePct,
      sharedMethod,
      nonUkResident,
    ],
  );

  const stairBuyer: BuyerType =
    buyerType === "additional" ? "additional" : "next_home";

  const stairTax = useMemo(
    () =>
      estimateStaircasingTax({
        marketValue: deferredPrice,
        currentSharePct: currentShare,
        targetSharePct: targetShare,
        nation,
        buyerType: stairBuyer,
        priorMarketValueElection: priorElection,
        priorConsiderationPaid: priorPaidOverride ? priorPaid : undefined,
        nonUkResident,
      }),
    [
      deferredPrice,
      currentShare,
      targetShare,
      nation,
      stairBuyer,
      priorElection,
      priorPaidOverride,
      priorPaid,
      nonUkResident,
    ],
  );

  const deposit = Math.round((equityPrice * depositPct) / 100);
  const furnitureCost = furnitureOn ? furniture : 0;
  const mortgageDue = rollMortgage ? 0 : mortgageFees;
  const stairMortgageDue = rollStairMortgage ? 0 : stairMortgage;

  const buyStack =
    buyTax.amount +
    solicitor +
    searches +
    surveyCost +
    mortgageDue +
    removals +
    furnitureCost;
  const buyDayOne = deposit + buyStack;

  const stairFees =
    stairSolicitor + stairValuation + stairHaAdmin + stairMortgageDue;
  const stairCash = stairTax.stepPremium + stairTax.amount + stairFees;

  const projection = useMemo(() => {
    if (!isStair || !showProjection) {
      return { steps: [], totalCash: 0 };
    }
    return projectStaircasingToFull(
      targetShare,
      deferredPrice,
      nation,
      stairBuyer,
      priorElection,
      stairTax.totalPaidToDate,
      stepSize,
      stairSolicitor + stairValuation + stairHaAdmin + stairMortgageDue,
      nonUkResident,
    );
  }, [
    isStair,
    showProjection,
    targetShare,
    deferredPrice,
    nation,
    stairBuyer,
    priorElection,
    stairTax.totalPaidToDate,
    stepSize,
    stairSolicitor,
    stairValuation,
    stairHaAdmin,
    stairMortgageDue,
    nonUkResident,
  ]);

  const dayOne = isStair ? stairCash : buyDayOne;
  const tax = isStair ? stairTax : buyTax;

  const summaryText = useMemo(() => {
    if (isStair) {
      return buildStairSummary({
        deferredPrice,
        nation,
        currentShare,
        targetShare,
        stepPct: stairTax.stepPct,
        stepPremium: stairTax.stepPremium,
        landlord,
        priorElection,
        tax,
        stairSolicitor,
        stairValuation,
        stairHaAdmin,
        stairMortgage,
        rollStairMortgage,
        stairCash,
        showProjection,
        stepSize,
        projection,
      });
    }
    return buildBuyingSummary({
      deferredPrice,
      nation,
      buyerType,
      isShared,
      sharePct,
      equityPrice,
      sharedMethod,
      nonUkResident,
      depositPct,
      deposit,
      tax,
      solicitor,
      searches,
      surveyCost,
      mortgageFees,
      rollMortgage,
      removals,
      furnitureOn,
      furniture,
      buyDayOne,
    });
  }, [
    isStair,
    deferredPrice,
    nation,
    currentShare,
    targetShare,
    stairTax,
    landlord,
    priorElection,
    tax,
    stairSolicitor,
    stairValuation,
    stairHaAdmin,
    stairMortgage,
    rollStairMortgage,
    stairCash,
    showProjection,
    projection,
    stepSize,
    buyerType,
    isShared,
    sharePct,
    equityPrice,
    sharedMethod,
    nonUkResident,
    depositPct,
    deposit,
    solicitor,
    searches,
    surveyCost,
    mortgageFees,
    rollMortgage,
    removals,
    furnitureOn,
    furniture,
    buyDayOne,
  ]);

  const mailto = `mailto:?subject=${encodeURIComponent(
    isStair
      ? "Stamp + Solicitor Shock staircasing estimate"
      : "Stamp + Solicitor Shock estimate",
  )}&body=${encodeURIComponent(
    `${leadName ? `From: ${leadName}\n` : ""}${leadEmail ? `Email: ${leadEmail}\n\n` : ""}${summaryText}\n\nShare: ${shareUrl}\n\n${COPY.cta}`,
  )}`;

  async function copySummary() {
    try {
      await navigator.clipboard.writeText(summaryText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      window.prompt("Copy summary:", summaryText);
    }
  }

  async function copyLink() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setLinkCopied(true);
      setTimeout(() => setLinkCopied(false), 2000);
    } catch {
      window.prompt("Copy link:", shareUrl);
    }
  }

  function openCompare(next: boolean) {
    if (next) {
      setScenarioB((prev) => prev ?? createCompareVariant(scenarioA));
      setCompareOpen(true);
      return;
    }
    setCompareOpen(false);
  }

  function resetScenarioB() {
    setScenarioB(createCompareVariant(scenarioA));
  }

  const activeB = scenarioB ?? createCompareVariant(scenarioA);
  const totalsA = useMemo(
    () => computeScenarioTotals(scenarioA),
    [scenarioA],
  );
  const totalsB = useMemo(() => computeScenarioTotals(activeB), [activeB]);

  const chips = (
    isStair
      ? [
          NATIONS.find((n) => n.id === nation)?.label,
          "Staircasing",
          `${formatPct(currentShare) || 0}% → ${formatPct(targetShare) || 0}%`,
          landTaxLabel(nation),
          priorElection ? "MV election" : "Stages path",
          nonUkResident && nation === "england_ni" ? "Non-UK +2%" : null,
        ]
      : [
          NATIONS.find((n) => n.id === nation)?.label,
          BUYERS.find((b) => b.id === buyerType)?.label,
          isShared ? `Shared ${sharePct}%` : "Standard",
          `${depositPct}% deposit`,
          landTaxLabel(nation),
          nonUkResident && nation === "england_ni" ? "Non-UK +2%" : null,
        ]
  ).filter(Boolean) as string[];

  return (
    <div className="calc-shell">
      <header className="hero">
        <p className="brand">Stamp + Solicitor Shock</p>
        <h1 className="hero-line">
          {isStair
            ? "What buying the next share really costs — tax, valuation, and the HA fees."
            : "The cash you need on top of the mortgage — before you celebrate the offer."}
        </h1>
        <p className="hero-sub">
          {isStair
            ? "For shared owners staircasing up. Live UK estimate for the premium, stamp / land tax, and the staircasing fee stack."
            : "Live UK estimate for stamp / land tax, conveyancing, survey, and the buffers people forget. Mobile-first. No login."}
        </p>
      </header>

      <div className="calc-grid">
        <section className="panel inputs" aria-label="Purchase inputs">
          <Field label="Mode" info={FIELD_HELP.mode}>
            <Segmented
              options={FLOWS}
              value={flow}
              onChange={setFlow}
              ariaLabel="Calculator mode"
            />
          </Field>

          {isStair ? (
            <StaircasingForm
              price={price}
              setPrice={setPrice}
              nation={nation}
              setNation={setNation}
              stairBuyer={stairBuyer}
              setBuyerType={setBuyerType}
              currentShare={currentShare}
              setCurrentShare={setCurrentShare}
              targetShare={targetShare}
              setTargetShare={setTargetShare}
              stepPremium={stairTax.stepPremium}
              stepPct={stairTax.stepPct}
              landlord={landlord}
              setLandlord={setLandlord}
              priorElection={priorElection}
              setPriorElection={setPriorElection}
              priorPaidOverride={priorPaidOverride}
              setPriorPaidOverride={setPriorPaidOverride}
              priorPaid={priorPaid}
              setPriorPaid={setPriorPaid}
              deferredPrice={deferredPrice}
              nonUkResident={nonUkResident}
              setNonUkResident={setNonUkResident}
              stairSolicitor={stairSolicitor}
              setStairSolicitor={setStairSolicitor}
              stairValuation={stairValuation}
              setStairValuation={setStairValuation}
              stairHaAdmin={stairHaAdmin}
              setStairHaAdmin={setStairHaAdmin}
              stairMortgage={stairMortgage}
              setStairMortgage={setStairMortgage}
              rollStairMortgage={rollStairMortgage}
              setRollStairMortgage={setRollStairMortgage}
              showProjection={showProjection}
              setShowProjection={setShowProjection}
              stepSize={stepSize}
              setStepSize={setStepSize}
            />
          ) : (
            <BuyingForm
              price={price}
              setPrice={setPrice}
              nation={nation}
              setNation={setNation}
              buyerType={buyerType}
              setBuyerType={setBuyerType}
              purchaseType={purchaseType}
              setPurchaseType={setPurchaseType}
              sharePct={sharePct}
              setSharePct={setSharePct}
              sharedMethod={sharedMethod}
              setSharedMethod={setSharedMethod}
              nonUkResident={nonUkResident}
              setNonUkResident={setNonUkResident}
              deposit={deposit}
              depositPct={depositPct}
              setDepositPct={setDepositPct}
              equityPrice={equityPrice}
              deferredPrice={deferredPrice}
              isShared={isShared}
              solicitor={solicitor}
              setSolicitor={setSolicitor}
              searches={searches}
              setSearches={setSearches}
              surveyType={surveyType}
              setSurveyType={setSurveyType}
              mortgageFees={mortgageFees}
              setMortgageFees={setMortgageFees}
              rollMortgage={rollMortgage}
              setRollMortgage={setRollMortgage}
              removals={removals}
              setRemovals={setRemovals}
              furnitureOn={furnitureOn}
              setFurnitureOn={setFurnitureOn}
              furniture={furniture}
              setFurniture={setFurniture}
            />
          )}
        </section>

        <section
          className="panel results"
          aria-label={
            isStair ? "Staircasing cash results" : "Day-one cash results"
          }
        >
          {isStair ? (
            <ResultsPanel
              mode="staircasing"
              nation={nation}
              tax={tax}
              dayOne={dayOne}
              chips={chips}
              stepPremium={stairTax.stepPremium}
              stepPct={stairTax.stepPct}
              deferredPrice={deferredPrice}
              stairSolicitor={stairSolicitor}
              stairValuation={stairValuation}
              stairHaAdmin={stairHaAdmin}
              stairMortgageDue={stairMortgageDue}
              rollStairMortgage={rollStairMortgage}
              showProjection={showProjection}
              stepSize={stepSize}
              projection={projection}
              stairCash={stairCash}
            />
          ) : (
            <ResultsPanel
              mode="buying"
              nation={nation}
              tax={tax}
              dayOne={dayOne}
              chips={chips}
              solicitor={solicitor}
              searches={searches}
              surveyType={surveyType}
              surveyCost={surveyCost}
              mortgageDue={mortgageDue}
              rollMortgage={rollMortgage}
              removals={removals}
              furnitureOn={furnitureOn}
              furnitureCost={furnitureCost}
              deposit={deposit}
              depositPct={depositPct}
              isShared={isShared}
              equityPrice={equityPrice}
            />
          )}

          <ComparePanel
            open={compareOpen}
            onToggle={openCompare}
            flow={flow}
            totalsA={totalsA}
            totalsB={totalsB}
            scenarioB={activeB}
            onChangeB={setScenarioB}
            onResetB={resetScenarioB}
            onLoadAIntoForm={() => applyScenario(scenarioA, setters)}
            onLoadBIntoForm={() => applyScenario(activeB, setters)}
          />

          <ShareControls
            shareUrl={shareUrl}
            linkCopied={linkCopied}
            onCopyLink={copyLink}
          />

          <SummaryCta
            mailto={mailto}
            leadName={leadName}
            setLeadName={setLeadName}
            leadEmail={leadEmail}
            setLeadEmail={setLeadEmail}
            copied={copied}
            onCopy={copySummary}
          />
        </section>
      </div>
    </div>
  );
}
