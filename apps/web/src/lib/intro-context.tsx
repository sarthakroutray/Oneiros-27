'use client';

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from 'react';

const SEEN_KEY = 'oneiros27:intro-seen';

type IntroState = {
  running: boolean;
  finished: boolean;
  finish: () => void;
  replay: () => void;
};

const Ctx = createContext<IntroState | null>(null);

export function IntroProvider({ children }: { children: ReactNode }) {
  const [running, setRunning] = useState(false);
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    if (window.localStorage.getItem(SEEN_KEY)) setFinished(true);
    else setRunning(true);
  }, []);

  const finish = useCallback(() => {
    window.localStorage.setItem(SEEN_KEY, '1');
    setRunning(false);
    setFinished(true);
  }, []);

  const replay = useCallback(() => {
    setFinished(false);
    setRunning(true);
  }, []);

  return (
    <Ctx.Provider value={{ running, finished, finish, replay }}>
      {children}
    </Ctx.Provider>
  );
}

export function useIntro(): IntroState {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useIntro must be used inside IntroProvider');
  return ctx;
}