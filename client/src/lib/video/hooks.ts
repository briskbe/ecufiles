import { useState, useEffect, useRef, useCallback } from "react";

declare global {
  interface Window {
    startRecording?: () => void;
    stopRecording?: () => void;
  }
}

interface UseVideoPlayerProps {
  durations: Record<string, number>;
}

export function useVideoPlayer({ durations }: UseVideoPlayerProps) {
  const sceneKeys = useRef(Object.keys(durations)).current;
  const sceneDurations = useRef(Object.values(durations)).current;
  const totalScenes = sceneKeys.length;

  const [currentScene, setCurrentScene] = useState(0);
  const hasCompletedFirstPass = useRef(false);
  const timerRef = useRef<ReturnType<typeof setTimeout>>();

  useEffect(() => {
    window.startRecording?.();
  }, []);

  const advanceScene = useCallback(() => {
    setCurrentScene((prev) => {
      const next = (prev + 1) % totalScenes;
      if (next === 0 && !hasCompletedFirstPass.current) {
        hasCompletedFirstPass.current = true;
        window.stopRecording?.();
      }
      return next;
    });
  }, [totalScenes]);

  useEffect(() => {
    const duration = sceneDurations[currentScene];
    timerRef.current = setTimeout(advanceScene, duration);
    return () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    };
  }, [currentScene, sceneDurations, advanceScene]);

  return { currentScene };
}
