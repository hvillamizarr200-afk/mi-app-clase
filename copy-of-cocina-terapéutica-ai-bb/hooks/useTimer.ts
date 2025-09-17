
import { useState, useEffect, useCallback } from 'react';
import useLocalStorage from './useLocalStorage';

interface TimerState {
  remainingTime: number;
  isRunning: boolean;
}

export const useTimer = (initialMinutes: number, timerId: string) => {
  const totalSeconds = initialMinutes * 60;
  
  const [timerState, setTimerState] = useLocalStorage<TimerState>(`timer-${timerId}`, {
    remainingTime: totalSeconds,
    isRunning: false,
  });

  const { remainingTime, isRunning } = timerState;

  const updateTimerState = useCallback((updates: Partial<TimerState>) => {
    setTimerState(prev => ({ ...prev, ...updates }));
  }, [setTimerState]);

  useEffect(() => {
    // FIX: Replaced NodeJS.Timeout with a browser-compatible type.
    let interval: ReturnType<typeof setTimeout> | null = null;
    if (isRunning && remainingTime > 0) {
      interval = setInterval(() => {
        updateTimerState({ remainingTime: remainingTime - 1 });
      }, 1000);
    } else if (isRunning && remainingTime === 0) {
        updateTimerState({ isRunning: false });
        // Play sound alert
        const audio = new Audio("data:audio/mp3;base64,SUQzBAAAAAAAI1RTU0UAAAAPAAADTGF2ZjU3LjgyLjEwMAAAAAAAAAAAAAAA//OEAAAAAAAAAAAAAAAAAAAAAAAASW5mbwAAAA8AAAAEAAABIADAwMDAwMDAwMDAwMDAwMDAwMDAwMDAwMDV1dXV1dXV1dXV1dXV1dXV1dXV1dXV1dXV6urq6urq6urq6urq6urq6urq6urq6urq6v////////////////////////////////8AAAAATGF2YzU3Ljg5AAAAAAAAAAAAAAAAJAUHAAAAAAAAAAAA//OIxQADgAf/4MAgAABDVwAUg0ACAFCEAAFCFAAEBXWCAACYg4AABIAcAAADgAADEpIAAAPtAAAEzSAAAE5gAADvIAAE/gAAAE5gAADyAAAE5gAABABEgAABpAAAAcAAAAMgAAAEaAAAAjIAAAA1AAAAZgAAAOAAAAD0AAAATgAAAEsAAADKAAAA4AAAAAgAAABkAAAAxgAAAPAAAABQAAAAaAAAAA4AAACMAAAA4AAAADwAAABsAAAA9AAAAMgAAAB2AAAA8AAAANwAAAB/AAAA9AAAAPAAAACAAAAA+AAAAEIAAACJAAAA+wAAAEwAAACXAAAA/gAAAFQAAACgAAABAAAAAGwAAACjAAAAAgAAAHQAAACmAAAAAwAAAHwAAACrAAAABAABAIAAAAEAAAECAAEBAgADAgYABAYIABgYIAAA//OIxQADgAf/4MAgAABDVwAUg0ACAFCEAAFCFAAEBXWCAACYg4AABIAcAAADgAADEpIAAAPtAAAEzSAAAE5gAADvIAAE/gAAAE5gAADyAAAE5gAABABEgAABpAAAAcAAAAMgAAAEaAAAAjIAAAA1AAAAZgAAAOAAAAD0AAAATgAAAEsAAADKAAAA4AAAAAgAAABkAAAAxgAAAPAAAABQAAAAaAAAAA4AAACMAAAA4AAAADwAAABsAAAA9AAAAMgAAAB2AAAA8AAAANwAAAB/AAAA9AAAAPAAAACAAAAA+AAAAEIAAACJAAAA+wAAAEwAAACXAAAA/gAAAFQAAACgAAABAAAAAGwAAACjAAAAAgAAAHQAAACmAAAAAwAAAHwAAACrAAAABAABAIAAAAEAAAECAAEBAgADAgYABAYIABgYIAAA");
        audio.play().catch(e => console.error("Error playing sound:", e));
    }

    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isRunning, remainingTime, updateTimerState]);

  const start = () => updateTimerState({ isRunning: true });
  const pause = () => updateTimerState({ isRunning: false });
  const reset = () => updateTimerState({ remainingTime: totalSeconds, isRunning: false });
  
  const adjustTime = (seconds: number) => {
    updateTimerState({ remainingTime: Math.max(0, remainingTime + seconds) });
  };
  
  const minutes = Math.floor(remainingTime / 60);
  const seconds = remainingTime % 60;
  const progress = (totalSeconds - remainingTime) / totalSeconds * 100;

  return { minutes, seconds, isRunning, progress, start, pause, reset, adjustTime };
};