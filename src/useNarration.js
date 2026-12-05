import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildNarrationText } from "./narration.js";
import { NarrationPlayer } from "./narrationPlayer.js";
import assets from "./narrationAssets.json";

export function useNarration(flow, activeStep) {
  const supported = typeof window !== "undefined" && typeof window.Audio === "function";
  const text = useMemo(() => buildNarrationText(flow, activeStep), [flow, activeStep]);
  const [status, setStatus] = useState(supported ? "idle" : "unsupported");
  const [sessionActive, setSessionActive] = useState(false);
  const [error, setError] = useState("");
  const statusRef = useRef(status);
  const sessionActiveRef = useRef(false);
  const playerRef = useRef(null);
  const previousStepRef = useRef({ flowId: flow.id, activeStep });

  const updateStatus = useCallback((nextStatus, message = "") => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
    setError(message);
    if (nextStatus === "error") {
      sessionActiveRef.current = false;
      setSessionActive(false);
    }
  }, []);

  const updateSession = useCallback((active) => {
    sessionActiveRef.current = active;
    setSessionActive(active);
  }, []);

  const cancelAudio = useCallback(() => playerRef.current?.cancel(), []);

  const speak = useCallback(() => {
    if (!supported) return;
    const asset = assets.flows[flow.id]?.[activeStep];
    cancelAudio();
    if (!asset || asset.text !== text) {
      updateStatus("error", "This step's audio needs to be regenerated. Read the transcript below.");
      return;
    }
    if (!playerRef.current) playerRef.current = new NarrationPlayer(updateStatus);
    updateSession(true);
    playerRef.current.start(`${import.meta.env.BASE_URL}narration/${asset.file}`);
  }, [activeStep, cancelAudio, flow.id, supported, text, updateSession, updateStatus]);

  const stop = useCallback(() => {
    updateSession(false);
    cancelAudio();
    updateStatus(supported ? "idle" : "unsupported");
  }, [cancelAudio, supported, updateSession, updateStatus]);

  const toggle = useCallback(() => {
    if (!supported) return;
    if (statusRef.current === "speaking" || statusRef.current === "loading") {
      playerRef.current?.pause();
    } else if (statusRef.current === "paused" && playerRef.current?.audio) {
      playerRef.current.resume();
    } else {
      speak();
    }
  }, [speak, supported]);

  useEffect(() => {
    const previous = previousStepRef.current;
    previousStepRef.current = { flowId: flow.id, activeStep };
    if (!supported || !sessionActiveRef.current) return;
    if (previous.flowId !== flow.id) {
      stop();
    } else if (previous.activeStep !== activeStep) {
      if (statusRef.current === "paused") {
        cancelAudio();
        updateStatus("paused");
      } else {
        speak();
      }
    }
  }, [activeStep, cancelAudio, flow.id, speak, stop, supported, updateStatus]);

  useEffect(() => () => cancelAudio(), [cancelAudio]);

  return {
    text,
    supported,
    status,
    sessionActive,
    error,
    blocksAutoAdvance:
      sessionActive && ["loading", "speaking", "paused"].includes(status),
    toggle,
    stop,
  };
}
