/* ============================================================
   ANIMATED EXPLAINER — a step-through SVG scene.
   Each step lists the elements on stage; elements that keep
   their id between steps glide to their new position, and
   elements with `from` travel in from that point.
   Designed by MND CODE Academy.
   ============================================================ */
import { useCallback, useEffect, useState } from "react";
import { Icon } from "./Icon.jsx";
import { reducedMotion } from "../lib/config.js";
import "./explainer.css";

export const XC = { blue: "#3B82F6", cyan: "#22D3EE", purple: "#8B5CF6", ok: "#22C55E", warn: "#F59E0B", bad: "#F43F5E", text: "#F8FAFC", muted: "#94A3B8", dim: "#64748B", surface: "#101625", gold: "#FCD34D" };
const FD = "Space Grotesk,sans-serif", FM = "JetBrains Mono,monospace";

function Glyph({ name, color }) {
  const p = { stroke: color, strokeWidth: 2, fill: "none", strokeLinejoin: "round", strokeLinecap: "round" };
  switch (name) {
    case "laptop": return <g {...p}><rect x="-15" y="-13" width="30" height="20" rx="2" /><path d="M-21 11h42l-4 5h-34z" /></g>;
    case "server": return <g {...p}><rect x="-14" y="-16" width="28" height="13" rx="2" /><rect x="-14" y="2" width="28" height="13" rx="2" /><circle cx="-7" cy="-9.5" r="1.4" fill={color} /><circle cx="-7" cy="8.5" r="1.4" fill={color} /></g>;
    case "eye": return <g {...p}><path d="M-17 0q17-15 34 0q-17 15-34 0z" /><circle r="4.5" fill={color} /></g>;
    case "person": return <g {...p}><circle cy="-8" r="7" /><path d="M-13 16q13-19 26 0" /></g>;
    case "ca": return <g {...p}><path d="M0-17l14 6v8c0 9-6 15-14 19c-8-4-14-10-14-19v-8z" /><path d="M-6 0l4 4l8-8" /></g>;
    default: return null;
  }
}
const Lock = ({ color, x = 0, y = 0 }) => <g transform={`translate(${x},${y})`} stroke={color} strokeWidth="1.8" fill="none"><rect x="-5" y="-1" width="10" height="8" rx="1.5" fill={color} fillOpacity=".25" /><path d="M-3-1v-3a3 3 0 0 1 6 0v3" /></g>;

/* Moves its children to (x, y); starts at `from` when it first appears */
function Pos({ x, y, from, cls = "", children }) {
  const [p, setP] = useState(from && !reducedMotion() ? from : [x, y]);
  useEffect(() => {
    let r2; const r1 = requestAnimationFrame(() => { r2 = requestAnimationFrame(() => setP([x, y])); });
    return () => { cancelAnimationFrame(r1); cancelAnimationFrame(r2); };
  }, [x, y]);
  return <g className={"xp-el " + cls} style={{ transform: `translate(${p[0]}px,${p[1]}px)` }}>{children}</g>;
}

const lines = t => (Array.isArray(t) ? t : [t]);

function El({ e }) {
  const c = e.color || XC.blue;
  switch (e.t) {
    case "line": return <line x1={e.x1} y1={e.y1} x2={e.x2} y2={e.y2} stroke={c} strokeOpacity={e.op ?? 0.5} strokeWidth={e.sw || 2} strokeDasharray={e.dash ? "6 6" : undefined} className={e.dash ? "xp-fade xp-dash" : "xp-fade"} />;
    case "node": {
      const w = e.w || 160, h = e.h || 84;
      return <Pos x={e.x} y={e.y} from={e.from}>
        <rect width={w} height={h} rx="14" fill={XC.surface} stroke={c} strokeOpacity={e.hot ? 1 : 0.6} strokeWidth={e.hot ? 2.4 : 1.6} className={e.hot ? "xp-glow" : ""} />
        <g transform={`translate(34,${h / 2})`}><Glyph name={e.icon} color={c} /></g>
        <text x="62" y={h / 2 - (e.sub ? 3 : -5)} fill={XC.text} fontSize="16" fontFamily={FD} fontWeight="600">{e.label}</text>
        {e.sub && <text x="62" y={h / 2 + 16} fill={XC.muted} fontSize="11" fontFamily={FM}>{e.sub}</text>}
      </Pos>;
    }
    case "packet": {
      const w = e.w || e.label.length * 7.3 + (e.lock ? 40 : 26);
      return <Pos x={e.x} y={e.y} from={e.from} cls={e.from ? "xp-travel" : ""}>
        <rect width={w} height="30" rx="15" fill={c} fillOpacity=".16" stroke={c} strokeOpacity=".85" strokeWidth="1.6" />
        {e.lock && <Lock color={c} x={16} y={12} />}
        <text x={e.lock ? 28 : 13} y="19.5" fill={e.tc || XC.text} fontSize="12" fontFamily={FM}>{e.label}</text>
      </Pos>;
    }
    case "key": return <Pos x={e.x} y={e.y} from={e.from}>
      <g stroke={c} strokeWidth="2.2" fill="none" strokeLinecap="round"><circle cx="8" cy="0" r="6.5" fill={c} fillOpacity=".2" /><path d="M14.5 0h17m-5 0v6m-6-6v5" /></g>
      <text x="40" y="4.5" fill={c} fontSize="13" fontFamily={FM}>{e.label}</text>
    </Pos>;
    case "badge": {
      const w = e.w || e.label.length * 7.3 + 26;
      return <Pos x={e.x} y={e.y} from={e.from}>
        <rect width={w} height="26" rx="7" fill={c} fillOpacity=".14" stroke={c} strokeOpacity=".7" />
        <text x={w / 2} y="17.5" textAnchor="middle" fill={c} fontSize="12" fontFamily={FM}>{e.label}</text>
      </Pos>;
    }
    case "panel": return <Pos x={e.x} y={e.y}>
      <rect width={e.w} height={e.h} rx="12" fill="#0B1120" stroke={c} strokeOpacity=".55" strokeDasharray="4 4" />
      <text x="14" y="22" fill={c} fontSize="10.5" fontFamily={FM} letterSpacing="1.4">{e.title}</text>
      {lines(e.lines).map((l, i) => <text key={i + l} className="xp-fade" x="14" y={44 + i * 19} fill={l.startsWith("✗") ? XC.bad : l.startsWith("✓") ? XC.ok : l.startsWith("!") ? XC.warn : XC.text} fontSize="12" fontFamily={FM}>{l}</text>)}
    </Pos>;
    case "text": return <Pos x={e.x} y={e.y}>
      <text textAnchor={e.anchor || "start"} style={{ whiteSpace: "pre" }} fill={c} fontSize={e.size || 13} fontFamily={e.mono ? FM : FD} fontWeight={e.bold ? 600 : 400}>
        {lines(e.text).map((l, i) => <tspan key={i} x="0" dy={i ? (e.size || 13) * 1.45 : 0}>{l}</tspan>)}
      </text>
    </Pos>;
    default: return null;
  }
}

export function ExplainerScene({ ex, step, still = false }) {
  const s = ex.steps[step];
  const els = [...(ex.base || []), ...s.els];
  return (
    <svg viewBox={`0 0 ${ex.w || 720} ${ex.h || 380}`} className={"xp-svg" + (still ? " still" : "")} role="img" aria-label={`${ex.title}, step ${step + 1}: ${s.title}`}>
      {els.map(e => <El key={e.id} e={e} />)}
    </svg>
  );
}

export function Explainer({ ex }) {
  const [i, setI] = useState(0);
  const [play, setPlay] = useState(false);
  const n = ex.steps.length;
  const go = useCallback(k => setI(Math.max(0, Math.min(n - 1, k))), [n]);
  useEffect(() => {
    if (!play) return;
    if (i >= n - 1) { setPlay(false); return; }
    const t = setTimeout(() => setI(i + 1), 5500);
    return () => clearTimeout(t);
  }, [play, i, n]);
  const s = ex.steps[i];
  return (
    <figure className="xp" tabIndex={0} aria-label={`Animated explainer: ${ex.title}. Use the left and right arrow keys to change step.`}
      onKeyDown={e => { if (e.key === "ArrowRight") { e.preventDefault(); go(i + 1); } if (e.key === "ArrowLeft") { e.preventDefault(); go(i - 1); } }}>
      <div className="xp-stage"><ExplainerScene ex={ex} step={i} /></div>
      <div className="xp-swipe">Swipe the diagram sideways to see both sides →</div>
      <figcaption className="xp-cap" aria-live="polite">
        <span className="mono xs xp-count">STEP {i + 1} / {n}</span>
        <h3>{s.title}</h3>
        {lines(s.text).map((p, k) => <p key={k}>{p}</p>)}
      </figcaption>
      <div className="xp-ctrl">
        <button className="btn btn-ghost btn-sm" type="button" onClick={() => go(i - 1)} disabled={i === 0}><Icon name="left" />Back</button>
        <div className="xp-dots" role="tablist" aria-label="Steps">{ex.steps.map((st, k) => (
          <button key={k} type="button" role="tab" aria-selected={k === i} aria-label={`Step ${k + 1}: ${st.title}`} className={"xp-dot" + (k === i ? " on" : k < i ? " seen" : "")} onClick={() => go(k)} />
        ))}</div>
        <div className="row" style={{ gap: 8 }}>
          <button className="btn btn-quiet btn-sm" type="button" onClick={() => { if (i >= n - 1) setI(0); setPlay(!play); }} aria-pressed={play}><Icon name={play ? "x" : "play"} />{play ? "Stop" : i >= n - 1 ? "Replay" : "Play"}</button>
          <button className="btn btn-primary btn-sm" type="button" onClick={() => go(i + 1)} disabled={i === n - 1}>Next<Icon name="arrow" /></button>
        </div>
      </div>
      <div className="xp-credit">Animated explainer · designed by MND CODE Academy</div>
    </figure>
  );
}
