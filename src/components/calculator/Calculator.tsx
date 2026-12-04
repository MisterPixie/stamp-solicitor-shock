"use client";

import Link from "next/link";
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
import { DEFAULTS } from "@/lib/defaults";
import {
  buildPackNotes,
  PACK_DEFAULTS,
  purchaseTypeShort,
  resolveEquityPrice,
  type Tenure,
} from "@/lib/purchase-pack";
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
import { SITE_NAME } from "@/lib/site";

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
  const [tenure, setTenure] = useState<Tenure>(PACK_DEFAULTS.tenure);
  const [leaseYearsRemaining, setLeaseYearsRemaining] = useState<number>(
    PACK_DEFAULTS.leaseYearsRemaining,
  );
  const [groundRentAnnual, setGroundRentAnnual] = useState<number>(
    PACK_DEFAULTS.groundRentAnnual,
  );
  const [discountedPrice, setDiscountedPrice] = useState<number>(
    PACK_DEFAULTS.discountedPrice,
  );
  const [helpToBuyOn, setHelpToBuyOn] = useState<boolean>(
    PACK_DEFAULTS.helpToBuyOn,
  );
  const [helpToBuyResidual, setHelpToBuyResidual] = useState<number>(
    PACK_DEFAULTS.helpToBuyResidual,
  );
  const [auctionBuffer, setAuctionBuffer] = useState<number>(
    PACK_DEFAULTS.auctionBuffer,
  );
  const [replacingMainResidence, setReplacingMainResidence] = useState<boolean>(
    PACK_DEFAULTS.replacingMainResidence,
  );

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

  const [copied, setCopied] = useState(false);
  const [linkCopied, setLinkCopied] = useState(false);

  const [compareOpen, setCompareOpen] = useState(false);
  const [scenarioB, setScenarioB] = useState<ScenarioState | null>(null);

  function selectNation(next: Nation) {
    setNation(next);
    if (next === "scotland") {
      setSharedMethod("stages");
      setPriorElection(false);
    }
  }

  const setters: ScenarioSetters = {
    setFlow,
    setPrice,
    setNation: selectNation,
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
    setTenure,
    setLeaseYearsRemaining,
    setGroundRentAnnual,
    setDiscountedPrice,
    setHelpToBuyOn,
    setHelpToBuyResidual,
    setAuctionBuffer,
    setReplacingMainResidence,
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
        tenure,
        leaseYearsRemaining,
        groundRentAnnual,
        discountedPrice,
        helpToBuyOn,
        helpToBuyResidual,
        auctionBuffer,
        replacingMainResidence,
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
      tenure,
      leaseYearsRemaining,
      groundRentAnnual,
      discountedPrice,
      helpToBuyOn,
      helpToBuyResidual,
      auctionBuffer,
      replacingMainResidence,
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
  const isDiscounted =
    purchaseType === "right_to_buy" || purchaseType === "right_to_acquire";
  const isAuction = purchaseType === "auction";
  const equityPrice = resolveEquityPrice({
    purchaseType,
    marketValue: deferredPrice,
    sharePct,
    discountedPrice,
    sharePriceFn: sharePrice,
  });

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
        discountedPrice,
        replacingMainResidence,
      }),
    [
      deferredPrice,
      nation,
      buyerType,
      purchaseType,
      sharePct,
      sharedMethod,
      nonUkResident,
      discountedPrice,
      replacingMainResidence,
    ],
  );

  const packNotes = useMemo(
    () =>
      buildPackNotes({
        purchaseType,
        tenure,
        leaseYearsRemaining,
        groundRentAnnual,
        helpToBuyOn,
        helpToBuyResidual,
        replacingMainResidence,
        buyerIsAdditional: buyerType === "additional",
        marketValue: deferredPrice,
        discountedPrice,
      }),
    [
      purchaseType,
      tenure,
      leaseYearsRemaining,
      groundRentAnnual,
      helpToBuyOn,
      helpToBuyResidual,
      replacingMainResidence,
      buyerType,
      deferredPrice,
      discountedPrice,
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
  const auctionBuf = isAuction ? auctionBuffer : 0;

  const buyStack =
    buyTax.amount +
    solicitor +
    searches +
    surveyCost +
    mortgageDue +
    removals +
    furnitureCost +
    auctionBuf;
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
      purchaseType,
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
      tenure,
      discountedPrice,
      isDiscounted,
      isAuction,
      auctionBuffer: auctionBuf,
      helpToBuyOn,
      helpToBuyResidual,
      replacingMainResidence,
      packLines: packNotes.lines,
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
    purchaseType,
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
    tenure,
    discountedPrice,
    isDiscounted,
    isAuction,
    auctionBuf,
    helpToBuyOn,
    helpToBuyResidual,
    replacingMainResidence,
    packNotes.lines,
  ]);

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
          isShared
            ? `Shared ${sharePct}%`
            : purchaseTypeShort(purchaseType),
          !isShared && tenure === "leasehold" ? "Leasehold" : null,
          `${depositPct}% deposit`,
          landTaxLabel(nation),
          replacingMainResidence && buyerType === "additional"
            ? "Main residence relief"
            : null,
          nonUkResident && nation === "england_ni" ? "Non-UK +2%" : null,
          helpToBuyOn ? "HtB residual" : null,
        ]
  ).filter(Boolean) as string[];

  return (
    <div className="calc-shell">
      <header className="hero">
        <p className="brand">{SITE_NAME}</p>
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
        <p className="hero-guide">
          New here?{" "}
          {isStair ? (
            <Link href="/uk-staircasing-costs">
              Read the staircasing costs guide
            </Link>
          ) : isShared ? (
            <Link href="/uk-shared-ownership-stamp-duty-costs">
              Read the shared ownership stamp duty guide
            </Link>
          ) : (
            <Link href="/uk-stamp-duty-buying-costs">
              Read the UK stamp duty &amp; buying costs guide
            </Link>
          )}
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
              setNation={selectNation}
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
              setNation={selectNation}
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
              tenure={tenure}
              setTenure={setTenure}
              leaseYearsRemaining={leaseYearsRemaining}
              setLeaseYearsRemaining={setLeaseYearsRemaining}
              groundRentAnnual={groundRentAnnual}
              setGroundRentAnnual={setGroundRentAnnual}
              discountedPrice={discountedPrice}
              setDiscountedPrice={setDiscountedPrice}
              helpToBuyOn={helpToBuyOn}
              setHelpToBuyOn={setHelpToBuyOn}
              helpToBuyResidual={helpToBuyResidual}
              setHelpToBuyResidual={setHelpToBuyResidual}
              auctionBuffer={auctionBuffer}
              setAuctionBuffer={setAuctionBuffer}
              replacingMainResidence={replacingMainResidence}
              setReplacingMainResidence={setReplacingMainResidence}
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
              nonUkResident={nonUkResident}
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
              nonUkResident={nonUkResident}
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
              isDiscounted={isDiscounted}
              isAuction={isAuction}
              equityPrice={equityPrice}
              auctionBuffer={auctionBuf}
              helpToBuyOn={helpToBuyOn}
              helpToBuyResidual={helpToBuyResidual}
              packLines={packNotes.lines}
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
            summaryText={summaryText}
            shareUrl={shareUrl}
            copied={copied}
            onCopy={copySummary}
          />
        </section>
      </div>
    </div>
  );
}
