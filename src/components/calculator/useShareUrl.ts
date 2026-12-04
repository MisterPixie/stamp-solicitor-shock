"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  buildShareSearch,
  buildShareUrl,
  parseShareFromSearch,
  type ScenarioState,
  type SharePayload,
} from "@/lib/scenario";

function getOrigin() {
  return window.location.origin;
}

function getServerOrigin() {
  return "";
}

function subscribeNoop() {
  return () => {};
}

/**
 * Hydrate once from `?s=`, then keep the URL in sync via replaceState.
 */
export function useShareUrl(
  scenarioA: ScenarioState,
  scenarioB: ScenarioState | null,
  compareOpen: boolean,
  onHydrate: (payload: SharePayload) => void,
): { shareUrl: string } {
  const onHydrateRef = useRef(onHydrate);
  useEffect(() => {
    onHydrateRef.current = onHydrate;
  });

  const origin = useSyncExternalStore(
    subscribeNoop,
    getOrigin,
    getServerOrigin,
  );

  const [ready, setReady] = useState(false);

  useEffect(() => {
    const payload = parseShareFromSearch(window.location.search);
    if (payload) onHydrateRef.current(payload);
    // Defer ready so hydrated field state commits before we rewrite the URL.
    const id = window.setTimeout(() => setReady(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  const b = compareOpen ? scenarioB : null;

  useEffect(() => {
    if (!ready) return;
    const next = buildShareSearch(scenarioA, b);
    if (window.location.search === next) return;
    window.history.replaceState(null, "", next);
  }, [scenarioA, b, ready]);

  const shareUrl = origin ? buildShareUrl(origin, scenarioA, b) : "";

  return { shareUrl };
}
