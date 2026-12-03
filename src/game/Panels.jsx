import { useEffect, useRef, useState } from "react";
import { formatTime, toArabicDigits as ar } from "./arabic";

const DURATIONS = [
  { value: 600, label: "١٠ دقائق" },
  { value: 900, label: "١٥ دقيقة" },
  { value: 1200, label: "٢٠ دقيقة" },
  { value: 0, label: "بدون وقت" },
];

const durationLabel = (d) => DURATIONS.find((x) => x.value === d)?.label ?? "";

function ProgressBar({ value, color = "var(--brand)", className = "" }) {
  return (
    <div className={`h-2 w-full overflow-hidden rounded-full bg-stone-200/80 ${className}`}>
      <div
        className="h-full rounded-full transition-[width] duration-500 ease-out"
        style={{ width: `${Math.min(100, value * 100)}%`, background: color }}
      />
    </div>
  );
}

function Stat({ label, value, sub, tone }) {
  return (
    <div className="rounded-xl border border-stone-200 bg-stone-50/70 px-3 py-2.5">
      <div className="text-[11px] font-medium text-stone-500">{label}</div>
      <div className={`mt-0.5 text-2xl font-extrabold tabular-nums tracking-tight ${tone ?? "text-stone-900"}`}>
        {value}
      </div>
      {sub && <div className="text-[11px] text-stone-500">{sub}</div>}
    </div>
  );
}

export function StartCard({ total, duration, best, onStart }) {
  const [d, setD] = useState(duration);
  const b = best[String(d)];
  return (
    <section className="card">
      <h2 className="text-xl font-extrabold text-stone-900">كم محافظة تعرف؟</h2>
      <p className="mt-1.5 text-sm leading-7 text-stone-600">
        اكتب أسماء محافظات المملكة العربية السعودية ({ar(total)} محافظة في {ar(13)} منطقة إدارية). كل
        اسم صحيح يُلوَّن مباشرة على الخريطة بلون منطقته.
      </p>
      <div className="mt-4 text-xs font-semibold text-stone-500">مدة التحدي</div>
      <div className="mt-2 grid grid-cols-4 gap-1 rounded-xl bg-stone-100 p-1">
        {DURATIONS.map((x) => (
          <button
            key={x.value}
            onClick={() => setD(x.value)}
            className={`rounded-lg px-1 py-2 text-xs font-bold transition ${
              d === x.value ? "bg-white text-stone-900 shadow-sm" : "text-stone-500 hover:text-stone-800"
            }`}
          >
            {x.label}
          </button>
        ))}
      </div>
      <button onClick={() => onStart(d)} className="btn-primary mt-4 w-full">
        ابدأ التحدي
      </button>
      <div className="mt-3 text-center text-xs text-stone-500">
        {b
          ? `أفضل نتيجة (${durationLabel(d)}): ${ar(b.count)} من ${ar(total)} محافظة`
          : "لا توجد نتيجة سابقة لهذه المدة"}
      </div>
    </section>
  );
}

const FEEDBACK_TONE = {
  found: "text-emerald-700 bg-emerald-50 border-emerald-200",
  duplicate: "text-amber-800 bg-amber-50 border-amber-200",
  none: "text-rose-700 bg-rose-50 border-rose-200",
  wait: "text-sky-800 bg-sky-50 border-sky-200",
};

export function PlayCard({ game, total, data, tryAnswer, onGiveUp, onRestart, onFound }) {
  const [text, setText] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [shake, setShake] = useState(false);
  const [confirmEnd, setConfirmEnd] = useState(false);
  const inputRef = useRef(null);

  useEffect(() => inputRef.current?.focus(), []);
  useEffect(() => {
    if (!confirmEnd) return;
    const t = setTimeout(() => setConfirmEnd(false), 3500);
    return () => clearTimeout(t);
  }, [confirmEnd]);

  const describe = (id) => {
    const p = data.byId.get(id);
    return { name: p.name, region: data.regionById.get(p.region).name };
  };

  const handle = (value, submitted) => {
    const r = tryAnswer(value, submitted);
    if (r.type === "found") {
      const d = describe(r.id);
      setFeedback({ type: "found", msg: `✓ ${d.name} — ${d.region}` });
      setText("");
      onFound(r.id);
    } else if (r.type === "duplicate") {
      setFeedback({ type: "duplicate", msg: `«${describe(r.id).name}» مُدخلة مسبقاً` });
      if (submitted) inputRef.current?.select();
    } else if (r.type === "wait") {
      setFeedback({ type: "wait", msg: "اضغط Enter للتأكيد، أو أكمل الاسم" });
    } else if (submitted && r.type === "none") {
      setFeedback({ type: "none", msg: "لا توجد محافظة بهذا الاسم" });
      setShake(true);
      setTimeout(() => setShake(false), 400);
      inputRef.current?.select();
    } else if (!submitted) {
      setFeedback(null);
    }
  };

  const remaining = game.duration ? game.duration - game.elapsed : null;
  const low = remaining !== null && remaining <= 60;
  const count = game.found.length;

  return (
    <section className="card">
      <form
        onSubmit={(e) => {
          e.preventDefault();
          handle(text, true);
        }}
      >
        <label htmlFor="gov-input" className="text-xs font-semibold text-stone-500">
          اكتب اسم محافظة
        </label>
        <input
          id="gov-input"
          ref={inputRef}
          value={text}
          autoComplete="off"
          spellCheck={false}
          onChange={(e) => {
            setText(e.target.value);
            handle(e.target.value, false);
          }}
          placeholder="مثال: الخبر، العلا، خميس مشيط"
          className={`mt-2 w-full rounded-xl border border-stone-300 bg-white px-4 py-3.5 text-lg font-semibold text-stone-900 shadow-sm outline-none transition placeholder:font-normal placeholder:text-stone-400 focus:border-[color:var(--brand)] focus:ring-4 focus:ring-[color:var(--brand-ring)] ${
            shake ? "animate-shake" : ""
          }`}
        />
      </form>
      <div className="mt-2 h-9">
        {feedback && (
          <div className={`rounded-lg border px-3 py-1.5 text-sm font-semibold ${FEEDBACK_TONE[feedback.type]}`}>
            {feedback.msg}
          </div>
        )}
      </div>

      <div className="mt-2 grid grid-cols-2 gap-2">
        <Stat
          label={game.duration ? "الوقت المتبقي" : "الوقت المنقضي"}
          value={formatTime(game.duration ? remaining : game.elapsed)}
          tone={low ? "text-rose-600" : undefined}
        />
        <Stat label="المحافظات المكتشفة" value={`${ar(count)} / ${ar(total)}`} />
      </div>
      <div className="mt-3 flex items-center gap-3">
        <ProgressBar value={total ? count / total : 0} />
        <span className="w-10 text-left text-xs font-bold tabular-nums text-stone-600">
          {ar(Math.round((count / (total || 1)) * 100))}٪
        </span>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-2">
        <button
          onClick={() => (confirmEnd ? onGiveUp() : setConfirmEnd(true))}
          className={`btn-secondary ${confirmEnd ? "!border-rose-300 !bg-rose-50 !text-rose-700" : ""}`}
        >
          {confirmEnd ? "تأكيد الإنهاء؟" : "إنهاء وإظهار الإجابات"}
        </button>
        <button onClick={onRestart} className="btn-secondary">
          بداية جديدة
        </button>
      </div>
    </section>
  );
}

const RESULT_TITLE = {
  win: "أحسنت! أكملت جميع المحافظات",
  time: "انتهى الوقت",
  gaveup: "انتهى التحدي",
};

export function ResultCard({ game, total, best, onRestart }) {
  const count = game.found.length;
  const pct = Math.round((count / (total || 1)) * 100);
  const b = best[String(game.duration)];
  const isBest = b && b.count === count && b.time === game.elapsed && count > 0;
  return (
    <section className="card">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="text-xs font-semibold text-stone-500">{durationLabel(game.duration)}</div>
          <h2 className="mt-0.5 text-xl font-extrabold text-stone-900">{RESULT_TITLE[game.endReason]}</h2>
        </div>
        {isBest && (
          <span className="rounded-full bg-amber-100 px-2.5 py-1 text-[11px] font-bold text-amber-800">
            أفضل نتيجة
          </span>
        )}
      </div>
      <div className="mt-4 grid grid-cols-3 gap-2">
        <Stat label="النتيجة" value={ar(count)} sub={`من ${ar(total)}`} />
        <Stat label="النسبة" value={`${ar(pct)}٪`} />
        <Stat label="الوقت" value={formatTime(game.elapsed)} />
      </div>
      <ProgressBar className="mt-4" value={count / (total || 1)} />
      {game.endReason !== "win" && (
        <p className="mt-3 flex items-center gap-2 text-xs text-stone-600">
          <span className="inline-block h-3 w-3 rounded-sm border border-dashed border-rose-500 bg-rose-200" />
          المحافظات التي لم تُكتشف مظللة بالأحمر على الخريطة
        </p>
      )}
      <button onClick={onRestart} className="btn-primary mt-4 w-full">
        العب مجدداً
      </button>
    </section>
  );
}

export function RegionsCard({ data, foundSet, revealed, selected, onSelect }) {
  const groups = data.regionsMeta.map((r) => {
    const govs = data.governorates.features
      .map((f) => f.properties)
      .filter((p) => p.region === r.id)
      .sort((a, b) => a.name.localeCompare(b.name, "ar"));
    return { ...r, govs, found: govs.filter((g) => foundSet.has(g.id)).length };
  });

  return (
    <section className="card !p-0">
      <div className="flex items-center justify-between border-b border-stone-200 px-4 py-3">
        <h3 className="text-sm font-extrabold text-stone-900">المناطق الإدارية</h3>
        <span className="text-[11px] text-stone-500">اضغط على منطقة لتكبيرها</span>
      </div>
      <ul className="divide-y divide-stone-100">
        {groups.map((r) => {
          const open = selected === r.id;
          const done = r.found === r.count;
          return (
            <li key={r.id}>
              <button
                onClick={() => onSelect(open ? null : r.id)}
                className={`flex w-full items-center gap-3 px-4 py-2.5 text-right transition hover:bg-stone-50 ${
                  open ? "bg-stone-50" : ""
                }`}
              >
                <span className="h-3 w-3 shrink-0 rounded-[4px]" style={{ background: r.color }} />
                <span className="flex-1">
                  <span className="flex items-center justify-between gap-2">
                    <span className="text-sm font-bold text-stone-800">{r.name}</span>
                    <span className={`text-xs font-bold tabular-nums ${done ? "text-emerald-700" : "text-stone-500"}`}>
                      {done ? "✓ " : ""}
                      {ar(r.found)} / {ar(r.count)}
                    </span>
                  </span>
                  <ProgressBar className="mt-1.5 !h-1" value={r.found / r.count} color={r.color} />
                </span>
              </button>
              {open && (
                <div className="flex flex-wrap gap-1.5 bg-stone-50 px-4 pb-3 pt-1">
                  {r.govs.map((g) =>
                    foundSet.has(g.id) ? (
                      <span
                        key={g.id}
                        className="rounded-md px-2 py-0.5 text-xs font-semibold text-white"
                        style={{ background: r.color }}
                      >
                        {g.name}
                      </span>
                    ) : revealed ? (
                      <span
                        key={g.id}
                        className="rounded-md border border-dashed border-rose-300 bg-rose-50 px-2 py-0.5 text-xs font-semibold text-rose-700"
                      >
                        {g.name}
                      </span>
                    ) : (
                      <span
                        key={g.id}
                        className="rounded-md border border-stone-200 bg-white px-2 py-0.5 text-xs text-stone-300"
                      >
                        ؟؟؟
                      </span>
                    )
                  )}
                </div>
              )}
            </li>
          );
        })}
      </ul>
    </section>
  );
}
