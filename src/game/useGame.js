import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { normalizeArabic } from "./arabic";

const STORE_KEY = "sa-governorates-game-v1";
const BEST_KEY = "sa-governorates-best-v1";

const readJSON = (key, fallback) => {
  try {
    const v = localStorage.getItem(key);
    return v ? JSON.parse(v) : fallback;
  } catch {
    return fallback;
  }
};
const writeJSON = (key, value) => {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* storage unavailable: game still works, just not persisted */
  }
};

const INITIAL = { status: "idle", duration: 900, elapsed: 0, found: [], endReason: null };

export function useGame(data) {
  const [game, setGame] = useState(() => ({ ...INITIAL, ...readJSON(STORE_KEY, {}) }));
  const [best, setBest] = useState(() => readJSON(BEST_KEY, {}));
  const total = data?.governorates.features.length ?? 0;
  const foundSet = useMemo(() => new Set(game.found), [game.found]);
  const gameRef = useRef(game);
  gameRef.current = game;

  useEffect(() => writeJSON(STORE_KEY, game), [game]);

  const finish = useCallback((reason) => {
    setGame((g) => (g.status === "playing" ? { ...g, status: "finished", endReason: reason } : g));
  }, []);

  // Record best score once a game ends.
  useEffect(() => {
    if (game.status !== "finished") return;
    setBest((b) => {
      const k = String(game.duration);
      const prev = b[k];
      if (prev && (prev.count > game.found.length || (prev.count === game.found.length && prev.time <= game.elapsed)))
        return b;
      const next = { ...b, [k]: { count: game.found.length, time: game.elapsed } };
      writeJSON(BEST_KEY, next);
      return next;
    });
  }, [game.status]); // eslint-disable-line react-hooks/exhaustive-deps

  // Clock.
  useEffect(() => {
    if (game.status !== "playing") return;
    const id = setInterval(() => {
      setGame((g) => {
        if (g.status !== "playing") return g;
        const elapsed = g.elapsed + 1;
        if (g.duration && elapsed >= g.duration)
          return { ...g, elapsed: g.duration, status: "finished", endReason: "time" };
        return { ...g, elapsed };
      });
    }, 1000);
    return () => clearInterval(id);
  }, [game.status]);

  // Win check.
  useEffect(() => {
    if (total && game.status === "playing" && game.found.length >= total) finish("win");
  }, [game.found.length, game.status, total, finish]);

  const start = useCallback((duration) => {
    setGame({ ...INITIAL, duration, status: "playing" });
  }, []);

  const reset = useCallback(() => {
    setGame((g) => ({ ...INITIAL, duration: g.duration }));
  }, []);

  const giveUp = useCallback(() => finish("gaveup"), [finish]);

  /**
   * Try to match the typed text.
   * Returns { type: 'found' | 'duplicate' | 'wait' | 'none' | 'empty', id? }.
   * On keystrokes (submitted=false) a match that is also the beginning of another,
   * still-missing name (e.g. "بدر" vs "بدر الجنوب") waits for Enter.
   */
  const tryAnswer = useCallback(
    (text, submitted) => {
      if (!data) return { type: "none" };
      const k = normalizeArabic(text);
      if (!k) return { type: "empty" };
      const id = data.keyIndex.get(k);
      const found = new Set(gameRef.current.found);
      if (!id) return { type: "none" };
      if (found.has(id)) return { type: "duplicate", id };
      if (!submitted) {
        for (const [key, otherId] of data.keyIndex) {
          if (otherId !== id && !found.has(otherId) && key.length > k.length && key.startsWith(k))
            return { type: "wait", id };
        }
      }
      setGame((g) => (g.found.includes(id) ? g : { ...g, found: [...g.found, id] }));
      return { type: "found", id };
    },
    [data]
  );

  return { game, best, total, foundSet, start, reset, giveUp, tryAnswer };
}
