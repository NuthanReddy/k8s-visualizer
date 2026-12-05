import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { buildNarrationText } from "./narration.js";

const getSynthesis = () => {
  if (typeof window === "undefined") {
    return null;
  }

  const synthesis = window.speechSynthesis;
  const utterance = window.SpeechSynthesisUtterance;
  if (
    !synthesis ||
    typeof synthesis.speak !== "function" ||
    typeof synthesis.cancel !== "function" ||
    typeof utterance !== "function"
  ) {
    return null;
  }

  return synthesis;
};

const cleanError = (error) => {
  const labels = {
    "audio-busy": "the audio channel is busy",
    "audio-hardware": "audio hardware is unavailable",
    "language-unavailable": "the selected language is unavailable",
    network: "the browser voice service could not be reached",
    "not-allowed": "speech permission was not granted",
    "voice-unavailable": "an installed voice is unavailable",
  };
  return labels[error] ?? "the browser could not play this narration";
};

export function useNarration(flow, activeStep) {
  const synthesis = useMemo(getSynthesis, []);
  const supported = synthesis !== null;
  const text = useMemo(() => buildNarrationText(flow, activeStep), [flow, activeStep]);
  const [status, setStatus] = useState(supported ? "idle" : "unsupported");
  const [sessionActive, setSessionActive] = useState(false);
  const [error, setError] = useState("");
  const statusRef = useRef(status);
  const sessionActiveRef = useRef(false);
  const utteranceRef = useRef(null);
  const generationRef = useRef(0);
  const previousStepRef = useRef({ flowId: flow.id, activeStep });

  const updateStatus = useCallback((nextStatus) => {
    statusRef.current = nextStatus;
    setStatus(nextStatus);
  }, []);

  const updateSession = useCallback((active) => {
    sessionActiveRef.current = active;
    setSessionActive(active);
  }, []);

  const cancelSpeech = useCallback(() => {
    generationRef.current += 1;
    utteranceRef.current = null;
    synthesis?.cancel();
  }, [synthesis]);

  const speak = useCallback(
    (nextText = text) => {
      if (!supported) return;

      cancelSpeech();
      updateSession(true);
      setError("");

      const generation = generationRef.current;
      const utterance = new window.SpeechSynthesisUtterance(nextText);
      const voices = synthesis.getVoices();
      const englishVoice = voices.find(
        (voice) =>
          voice.lang.toLowerCase().startsWith("en") && voice.default,
      ) ??
        voices.find((voice) => voice.lang.toLowerCase().startsWith("en"));

      if (englishVoice) utterance.voice = englishVoice;
      utterance.lang = englishVoice?.lang ?? "en-US";
      utterance.rate = 0.94;
      utterance.pitch = 1;
      utterance.volume = 1;

      const isCurrent = () => generation === generationRef.current;

      utterance.onstart = () => {
        if (isCurrent()) updateStatus("speaking");
      };
      utterance.onpause = () => {
        if (isCurrent()) updateStatus("paused");
      };
      utterance.onresume = () => {
        if (isCurrent()) updateStatus("speaking");
      };
      utterance.onend = () => {
        if (!isCurrent()) return;
        utteranceRef.current = null;
        updateStatus("complete");
      };
      utterance.onerror = ({ error: speechError }) => {
        if (!isCurrent()) return;
        utteranceRef.current = null;
        updateSession(false);
        const interrupted = speechError === "canceled" || speechError === "interrupted";
        if (interrupted) {
          updateStatus("idle");
          setError("");
          return;
        }
        updateStatus("error");
        setError(`Narration stopped: ${cleanError(speechError)}.`);
      };

      utteranceRef.current = utterance;
      updateStatus("speaking");
      try {
        synthesis.speak(utterance);
      } catch (speechError) {
        utteranceRef.current = null;
        updateSession(false);
        updateStatus("error");
        setError(
          `Narration could not start${speechError instanceof Error ? `: ${speechError.message}` : "."}`,
        );
      }
    },
    [cancelSpeech, supported, synthesis, text, updateSession, updateStatus],
  );

  const stop = useCallback(() => {
    updateSession(false);
    cancelSpeech();
    updateStatus(supported ? "idle" : "unsupported");
    setError("");
  }, [cancelSpeech, supported, updateSession, updateStatus]);

  const toggle = useCallback(() => {
    if (!supported) return;

    if (statusRef.current === "speaking" && utteranceRef.current) {
      synthesis.pause();
      updateStatus("paused");
      return;
    }

    if (statusRef.current === "paused") {
      if (utteranceRef.current) {
        synthesis.resume();
        updateStatus("speaking");
      } else {
        speak();
      }
      return;
    }

    speak();
  }, [speak, supported, synthesis, updateStatus]);

  useEffect(() => {
    const previous = previousStepRef.current;
    previousStepRef.current = { flowId: flow.id, activeStep };

    if (!supported || !sessionActiveRef.current) return;

    if (previous.flowId !== flow.id) {
      stop();
      return;
    }

    if (previous.activeStep === activeStep) return;

    if (statusRef.current === "paused") {
      cancelSpeech();
      updateStatus("paused");
      return;
    }

    speak(text);
  }, [activeStep, cancelSpeech, flow.id, speak, stop, supported, text, updateStatus]);

  useEffect(
    () => () => {
      if (utteranceRef.current) {
        generationRef.current += 1;
        utteranceRef.current = null;
        synthesis?.cancel();
      }
    },
    [synthesis],
  );

  return {
    text,
    supported,
    status,
    sessionActive,
    error,
    blocksAutoAdvance:
      sessionActive && (status === "speaking" || status === "paused"),
    toggle,
    stop,
  };
}
