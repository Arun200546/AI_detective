import React, { useState, useEffect, useRef, memo, useCallback } from 'react';
import { Clock } from 'lucide-react';

/**
 * GameTimer — fully isolated, clock-based countdown.
 *
 * DESIGN RATIONALE:
 *  - remainingMs = max(0, endsAt - (Date.now() + serverOffset))
 *  - Effect dep array: ONLY [endsAt, serverOffset, tickMs].
 *    Chat messages / typing indicators / evidence clicks NEVER recreate this effect.
 *  - visibilitychange + window focus listeners recalculate immediately when
 *    the tab comes back, eliminating background-tab drift.
 *  - onExpire is guarded by a ref so it fires exactly once.
 */

interface GameTimerProps {
  /** Unix epoch ms when the game ends. null = not started or already ended. */
  endsAt: number | null;
  /** serverNow - Date.now() at the moment of the last server response. */
  serverOffset: number;
  /** Called once when countdown reaches 0. */
  onExpire?: () => void;
  /** Show "SOLVED" instead of the countdown. */
  hasSolved?: boolean;
  /** Tick interval in ms (default 250 = 4× per second for smooth display). */
  tickMs?: number;
}

function calcRemainingMs(endsAt: number | null, serverOffset: number): number {
  if (endsAt === null) return 0;
  return Math.max(0, endsAt - (Date.now() + serverOffset));
}

function formatTime(ms: number): string {
  const totalSeconds = Math.floor(ms / 1000);
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
}

export const GameTimer: React.FC<GameTimerProps> = memo(({
  endsAt,
  serverOffset,
  onExpire,
  hasSolved = false,
  tickMs = 250,
}) => {
  const [remainingMs, setRemainingMs] = useState(() => calcRemainingMs(endsAt, serverOffset));
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  const expiredRef  = useRef(false);

  // Keep latest values reachable from the interval without re-creating it
  const endsAtRef       = useRef(endsAt);
  const serverOffsetRef = useRef(serverOffset);
  endsAtRef.current       = endsAt;
  serverOffsetRef.current = serverOffset;

  const recalculate = useCallback(() => {
    setRemainingMs(calcRemainingMs(endsAtRef.current, serverOffsetRef.current));
  }, []); // stable — never changes

  useEffect(() => {
    // Reset expire guard whenever the game timer resets
    expiredRef.current = false;

    // Immediate first calculation
    recalculate();

    // Create interval ONCE per [endsAt, serverOffset] pair.
    // ✅ Dependency array contains ONLY endsAt, serverOffset, recalculate, tickMs.
    //    Chat updates, typing indicators, evidence clicks are EXCLUDED.
    if (intervalRef.current) clearInterval(intervalRef.current);
    intervalRef.current = setInterval(recalculate, tickMs);

    // Recalculate immediately when the tab becomes visible again
    const onVisible = () => {
      if (document.visibilityState === 'visible') recalculate();
    };
    const onFocus = () => recalculate();

    document.addEventListener('visibilitychange', onVisible);
    window.addEventListener('focus', onFocus);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
        intervalRef.current = null;
      }
      document.removeEventListener('visibilitychange', onVisible);
      window.removeEventListener('focus', onFocus);
    };
  }, [endsAt, serverOffset, recalculate, tickMs]); // ← ONLY these four

  // Fire onExpire exactly once
  useEffect(() => {
    if (remainingMs === 0 && !expiredRef.current && onExpire) {
      expiredRef.current = true;
      onExpire();
    }
  }, [remainingMs, onExpire]);

  const isUrgent   = remainingMs <= 300_000 && remainingMs > 0; // < 5 min → amber
  const isCritical = remainingMs <= 60_000  && remainingMs > 0; // < 1 min → red pulse

  const containerClass = [
    'flex items-center gap-2 px-3.5 py-1.5 rounded-xl border font-mono font-bold text-sm sm:text-base transition-colors',
    hasSolved
      ? 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]'
      : isCritical
      ? 'bg-red-950/70 border-red-500/80 text-red-400 shadow-[0_0_20px_rgba(239,68,68,0.35)] game-timer-pulse'
      : isUrgent
      ? 'bg-orange-950/50 border-orange-500/60 text-orange-300 shadow-[0_0_15px_rgba(249,115,22,0.25)]'
      : 'bg-emerald-950/60 border-emerald-500/50 text-emerald-300 shadow-[0_0_15px_rgba(16,185,129,0.2)]',
  ].join(' ');

  return (
    <>
      {/* CSS-only slow pulse for critical state — no JS animation loop */}
      <style>{`
        @keyframes game-timer-slow-pulse {
          0%, 100% { opacity: 1; }
          50%       { opacity: 0.55; }
        }
        .game-timer-pulse {
          animation: game-timer-slow-pulse 1.4s ease-in-out infinite;
        }
      `}</style>
      <div className={containerClass} role="timer" aria-label="Time remaining">
        <Clock className={`w-4 h-4 ${isCritical && !hasSolved ? 'text-red-400' : 'text-emerald-400'}`} />
        <span>⏱ {hasSolved ? 'SOLVED' : formatTime(remainingMs)}</span>
        <span className="text-[10px] font-sans font-bold uppercase tracking-wider text-zinc-400 hidden md:inline ml-1">
          {hasSolved ? 'Case Closed' : isCritical ? '⚠ CRITICAL' : isUrgent ? 'URGENT' : 'LIVE'}
        </span>
      </div>
    </>
  );
});

GameTimer.displayName = 'GameTimer';
