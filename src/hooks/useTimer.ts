import { useState, useEffect, useRef } from 'react';

export type TimerMode = 'focus' | 'short_break' | 'long_break';

interface TimerConfig {
  focusTime: number;
  shortBreak: number;
  longBreak: number;
}

export function useTimer(config: TimerConfig) {
  const [mode, setMode] = useState<TimerMode>('focus');
  const [timeLeft, setTimeLeft] = useState(config.focusTime * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionsCompleted, setSessionsCompleted] = useState(0);
  
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  useEffect(() => {
    if (isActive && timeLeft > 0) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => prev - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      handleTimerComplete();
    } else {
      if (timerRef.current) clearInterval(timerRef.current);
    }

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [isActive, timeLeft]);

  useEffect(() => {
    // Reset timer when config or mode changes
    setTimeLeft(getInitialTime(mode));
    setIsActive(false);
  }, [config, mode]);

  const getInitialTime = (currentMode: TimerMode) => {
    switch (currentMode) {
      case 'focus': return config.focusTime * 60;
      case 'short_break': return config.shortBreak * 60;
      case 'long_break': return config.longBreak * 60;
      default: return 25 * 60;
    }
  };

  const handleTimerComplete = () => {
    setIsActive(false);
    if (timerRef.current) clearInterval(timerRef.current);
    
    if (mode === 'focus') {
      setSessionsCompleted((prev) => prev + 1);
      // Auto switch to break if it was a focus session
      setMode('short_break');
    } else {
      setMode('focus');
    }
    
    // Play sound or notification logic could be added here
  };

  const toggleTimer = () => setIsActive(!isActive);

  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(getInitialTime(mode));
  };

  const switchMode = (newMode: TimerMode) => {
    setIsActive(false);
    setMode(newMode);
    setTimeLeft(getInitialTime(newMode));
  };

  return {
    timeLeft,
    isActive,
    mode,
    sessionsCompleted,
    toggleTimer,
    resetTimer,
    switchMode,
  };
}
