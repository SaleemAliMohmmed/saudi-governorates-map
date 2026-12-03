import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Confetti from "react-confetti";
import L from "leaflet";
import successAudio from "/sound/SuccessSoundEFFECT.mp3";
import GameMap from "./game/GameMap";
import { useGameData } from "./game/useGameData";
import { useGame } from "./game/useGame";
import { PlayCard, RegionsCard, ResultCard, StartCard } from "./game/Panels";
import { toArabicDigits as ar } from "./game/arabic";

const MUTE_KEY = "sa-governorates-muted";

function useWindowSize() {
  const [s, setS] = useState({ w: window.innerWidth, h: window.innerHeight });
  useEffect(() => {
    const on = () => setS({ w: window.innerWidth, h: window.innerHeight });
    window.addEventListener("resize", on);
    return () => window.removeEventListener("resize", on);
  }, []);
  return s;
}

function Logo() {
  return (
    <div className="grid h-10 w-10 place-items-center rounded-xl bg-[color:var(--brand)] text-white shadow-sm">
      <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
        <path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2Z" />
        <path d="M9 4v14M15 6v14" />
      </svg>
    </div>
  );
}

export default function App() {
  const { data, error } = useGameData();
  const { game, best, total, foundSet, start, reset, giveUp, tryAnswer } = useGame(data);
  const [lastFound, setLastFound] = useState(null);
  const [selectedRegion, setSelectedRegion] = useState(null);
  const [flyTarget, setFlyTarget] = useState(null);
  const [muted, setMuted] = useState(() => {
    try {
      return localStorage.getItem(MUTE_KEY) === "1";
    } catch {
      return false;
    }
  });
  const audioRef = useRef(null);
  const { w, h } = useWindowSize();

  useEffect(() => {
    audioRef.current = new Audio(successAudio);
    audioRef.current.volume = 0.35;
  }, []);

  const toggleMute = () =>
    setMuted((m) => {
      try {
        localStorage.setItem(MUTE_KEY, m ? "0" : "1");
      } catch {
        /* ignore */
      }
      return !m;
    });

  const onFound = useCallback(
    (id) => {
      setLastFound({ id, at: Date.now() });
      if (!muted && audioRef.current) {
        audioRef.current.currentTime = 0;
        audioRef.current.play().catch(() => {});
      }
    },
    [muted]
  );

  const regionBounds = useMemo(() => {
    if (!data) return new Map();
    const m = new Map();
    for (const f of data.regions.features) m.set(f.properties.region, L.geoJSON(f).getBounds());
    return m;
  }, [data]);

  const selectRegion = (id) => {
    setSelectedRegion(id);
    setFlyTarget(
      id
        ? { bounds: regionBounds.get(id), key: Date.now() }
        : { bounds: L.latLngBounds([16.2, 34.4], [32.3, 55.8]), key: Date.now() }
    );
  };

  const restart = () => {
    reset();
    setLastFound(null);
  };

  const revealed = game.status === "finished";

  return (
    <div className="flex min-h-screen flex-col bg-[color:var(--bg)] text-stone-900 lg:h-screen">
      {game.status === "finished" && game.endReason === "win" && (
        <Confetti width={w} height={h} recycle={false} numberOfPieces={500} className="!fixed !z-[3000]" />
      )}

      <header className="sticky top-0 z-[1500] border-b border-stone-200 bg-white/90 backdrop-blur">
        <div className="flex h-16 items-center gap-3 px-4 lg:px-6">
          <Logo />
          <div className="min-w-0 flex-1">
            <h1 className="truncate text-base font-extrabold leading-tight sm:text-lg">محافظات المملكة العربية السعودية</h1>
            <p className="truncate text-xs text-stone-500">
              تحدّي الخريطة · {ar(total || 148)} محافظة · {ar(13)} منطقة إدارية
            </p>
          </div>
          {game.status === "playing" && (
            <div className="hidden items-center gap-2 rounded-full border border-stone-200 bg-stone-50 px-3 py-1.5 text-sm font-bold tabular-nums sm:flex">
              <span className="h-2 w-2 animate-pulse rounded-full bg-emerald-500" />
              {ar(game.found.length)} / {ar(total)}
            </div>
          )}
          <button
            onClick={toggleMute}
            title={muted ? "تشغيل الصوت" : "كتم الصوت"}
            aria-label={muted ? "تشغيل الصوت" : "كتم الصوت"}
            className="grid h-10 w-10 place-items-center rounded-xl border border-stone-200 text-stone-600 transition hover:bg-stone-50"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M11 5 6 9H2v6h4l5 4V5Z" />
              {muted ? <path d="m23 9-6 6M17 9l6 6" /> : <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />}
            </svg>
          </button>
        </div>
      </header>

      {error && (
        <div className="m-6 rounded-xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
          تعذّر تحميل بيانات الخريطة. تأكد من الاتصال ثم أعد تحميل الصفحة.
        </div>
      )}

      {!data && !error && (
        <div className="grid flex-1 place-items-center text-stone-500">
          <div className="flex items-center gap-3">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-stone-300 border-t-[color:var(--brand)]" />
            جارٍ تحميل خريطة المحافظات…
          </div>
        </div>
      )}

      {data && (
        <main className="flex flex-1 flex-col gap-4 p-4 lg:grid lg:min-h-0 lg:grid-cols-[400px_1fr] lg:grid-rows-[auto_1fr] lg:p-5">
          <div className="lg:col-start-1 lg:row-start-1">
            {game.status === "idle" && (
              <StartCard total={total} duration={game.duration} best={best} onStart={start} />
            )}
            {game.status === "playing" && (
              <PlayCard
                game={game}
                total={total}
                data={data}
                tryAnswer={tryAnswer}
                onGiveUp={giveUp}
                onRestart={restart}
                onFound={onFound}
              />
            )}
            {game.status === "finished" && (
              <ResultCard game={game} total={total} best={best} onRestart={restart} />
            )}
          </div>

          <div className="relative h-[58vh] min-h-[360px] overflow-hidden rounded-2xl border border-stone-200 bg-[#eef0ec] shadow-sm lg:col-start-2 lg:row-span-2 lg:row-start-1 lg:h-auto">
            <GameMap
              data={data}
              foundSet={foundSet}
              revealed={revealed}
              lastFound={lastFound}
              flyTarget={flyTarget}
            />
            {game.status === "idle" && (
              <div className="pointer-events-none absolute inset-x-0 bottom-4 z-[1000] flex justify-center">
                <div className="rounded-full bg-stone-900/85 px-4 py-2 text-xs font-semibold text-white shadow-lg">
                  اختر مدة التحدي واضغط «ابدأ التحدي»
                </div>
              </div>
            )}
          </div>

          <div className="lg:col-start-1 lg:row-start-2 lg:min-h-0 lg:overflow-y-auto lg:pl-1">
            <RegionsCard
              data={data}
              foundSet={foundSet}
              revealed={revealed}
              selected={selectedRegion}
              onSelect={selectRegion}
            />
            <p className="mt-3 px-1 text-[11px] leading-5 text-stone-400">
              حدود المحافظات: geoBoundaries / © مساهمو OpenStreetMap (CC BY-SA). الحدود تقريبية لأغراض تعليمية.
            </p>
          </div>
        </main>
      )}
    </div>
  );
}
