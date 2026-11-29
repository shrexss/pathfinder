import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import pietro0 from "./assets/Pietro-0.svg";
import pietro1 from "./assets/Pietro-1.svg";
import pietro2 from "./assets/Pietro-2.svg";
import pietro3 from "./assets/Pietro-3.svg";
import pietro4 from "./assets/Pietro-4.svg";
import pietro5 from "./assets/Pietro-5.svg";

export const FLOORS = {
  0: pietro0,
  1: pietro1,
  2: pietro2,
  3: pietro3,
  4: pietro4,
  5: pietro5,
};

const DEFAULT_IMAGES = FLOORS;

const defaultLabel = (n) => (n === 0 ? "Ground floor" : `Floor ${n}`);

/**
 * Props
 *  - floor:         which floor to show (also keeps in sync if the parent changes it)
 *  - images:        { [floor]: svgUrl }
 *  - labels:        optional { [floor]: "Custom name" }
 *  - onFloorChange: called with the new floor when the user picks one
 */
export default function Map({
  floor = 1,
  images = DEFAULT_IMAGES,
  labels = {},
  onFloorChange,
}) {
  const floors = useMemo(
    () =>
      Object.keys(images)
        .map(Number)
        .sort((a, b) => a - b),
    [images]
  );
  const descending = useMemo(() => [...floors].reverse(), [floors]);

  // dir = +1 when moving up, -1 when moving down (drives the transition)
  const [state, setState] = useState({ floor, dir: 1 });
  const cardRef = useRef(null);

  // Follow the prop when the parent changes it
  useEffect(() => {
    setState((s) =>
      s.floor === floor ? s : { floor, dir: floor > s.floor ? 1 : -1 }
    );
  }, [floor]);

  const go = useCallback(
    (n) => {
      setState((s) =>
        s.floor === n ? s : { floor: n, dir: n > s.floor ? 1 : -1 }
      );
      onFloorChange?.(n);
    },
    [onFloorChange]
  );

  // ↑ / ↓ switch floors
  useEffect(() => {
    const onKey = (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      if (e.target.closest?.("input, textarea, select, [contenteditable]"))
        return;
      const step = e.key === "ArrowUp" ? 1 : e.key === "ArrowDown" ? -1 : 0;
      if (!step) return;
      const next = floors[floors.indexOf(state.floor) + step];
      if (next === undefined) return;
      e.preventDefault();
      go(next);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [floors, state.floor, go]);

  // Subtle 3D tilt that follows the cursor (no re-renders, just CSS vars)
  const onPointerMove = (e) => {
    const card = cardRef.current;
    if (!card || e.pointerType === "touch") return;
    const r = e.currentTarget.getBoundingClientRect();
    const x = (e.clientX - r.left) / r.width - 0.5;
    const y = (e.clientY - r.top) / r.height - 0.5;
    card.style.setProperty("--rx", `${(-y * 6).toFixed(2)}deg`);
    card.style.setProperty("--ry", `${(x * 8).toFixed(2)}deg`);
  };
  const onPointerLeave = () => {
    const card = cardRef.current;
    if (!card) return;
    card.style.setProperty("--rx", "0deg");
    card.style.setProperty("--ry", "0deg");
  };

  const current = state.floor;
  const src = images[current];
  const label = labels[current] ?? defaultLabel(current);
  const descIndex = descending.indexOf(current);
  const ascIndex = floors.indexOf(current);

  return (
    <div className="map-root" style={{ "--dir": state.dir }}>
      <style>{CSS}</style>

      <header className="map-header">
        <span className="map-eyebrow">Floor plan</span>
        <h1 className="map-title" key={`t-${current}`}>
          {label}
        </h1>
        <span className="map-hint">
          Use <kbd>↑</kbd> <kbd>↓</kbd> to switch floors
        </span>
      </header>

      <main
        className="map-stage"
        onPointerMove={onPointerMove}
        onPointerLeave={onPointerLeave}
      >
        {src ? (
          <div className="map-card" ref={cardRef}>
            <img
              key={current}
              className="map-img"
              src={src}
              alt={label}
              draggable={false}
            />
          </div>
        ) : (
          <p className="map-empty">No image for “{label}”</p>
        )}
      </main>

      <nav className="map-rail" role="group" aria-label="Floors">
        {ascIndex >= 0 && (
          <span
            className="map-pill"
            style={{ "--d": descIndex, "--a": ascIndex }}
          />
        )}
        {descending.map((f) => (
          <button
            key={f}
            type="button"
            className="map-btn"
            aria-pressed={f === current}
            aria-label={labels[f] ?? defaultLabel(f)}
            title={labels[f] ?? defaultLabel(f)}
            onClick={() => go(f)}
          >
            {f}
          </button>
        ))}
      </nav>
    </div>
  );
}

const CSS = `
.map-root{
  --size:46px; --gap:8px;
  --ar:1704 / 1079;
  position:fixed; inset:0; width:100vw; height:100dvh; overflow:hidden;
  display:flex; flex-direction:column; text-align:left;
  color:#e6edf7; font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif;
  background:
    radial-gradient(1200px 600px at 72% -10%, rgba(56,189,248,.18), transparent 60%),
    radial-gradient(900px 500px at -10% 110%, rgba(167,139,250,.16), transparent 60%),
    #070b16;
}
.map-root::before{
  content:""; position:absolute; inset:0; pointer-events:none;
  background-image:
    linear-gradient(rgba(148,163,184,.07) 1px, transparent 1px),
    linear-gradient(90deg, rgba(148,163,184,.07) 1px, transparent 1px);
  background-size:44px 44px;
  -webkit-mask-image:radial-gradient(ellipse at center, #000 30%, transparent 75%);
          mask-image:radial-gradient(ellipse at center, #000 30%, transparent 75%);
}

.map-header{ position:relative; padding:28px 32px 0; display:flex; flex-direction:column; gap:6px; }
.map-eyebrow{
  display:flex; align-items:center; gap:10px;
  font-size:12px; letter-spacing:.22em; text-transform:uppercase; color:#7dd3fc;
}
.map-eyebrow::before{
  content:""; width:22px; height:2px; border-radius:2px;
  background:linear-gradient(90deg,#38bdf8,#a78bfa);
}
.map-title{
  margin:0; font-size:clamp(28px,4.2vw,46px); line-height:1.05; font-weight:750; letter-spacing:-.02em;
  background:linear-gradient(180deg,#fff,#9fb4d0); -webkit-background-clip:text; background-clip:text; color:transparent;
  animation:map-title-in .5s cubic-bezier(.2,.8,.2,1) both;
}
.map-hint{ font-size:13px; color:#8a9bb4; }
.map-hint kbd{
  display:inline-block; min-width:20px; padding:1px 6px; text-align:center;
  font:inherit; font-size:12px; color:#cbd5e1;
  background:rgba(255,255,255,.06); border:1px solid rgba(255,255,255,.12); border-radius:6px;
}

.map-stage{
  position:relative; flex:1; min-height:0;
  container-type:size;              /* lets the card fit itself to the free space */
  display:flex; align-items:center; justify-content:center;
  padding:8px 96px 24px 24px;       /* right side leaves room for the floor rail */
}
.map-card{
  --rx:0deg; --ry:0deg;
  box-sizing:border-box;
  width:min(100cqw, calc(100cqh * var(--ar)));   /* largest size that fits, never overflows */
  aspect-ratio:var(--ar);
  padding:clamp(16px, 2.5vw, 40px);              /* padding around the image */
  overflow:hidden; border-radius:18px;
  background:#0f172a;
  border:1px solid rgba(255,255,255,.12);
  box-shadow:0 40px 80px -30px rgba(0,0,0,.7), 0 0 90px rgba(56,189,248,.14);
  transform:perspective(1400px) rotateX(var(--rx)) rotateY(var(--ry));
  transition:transform .25s ease-out;
  will-change:transform;
}
.map-img{
  display:block; width:100%; height:100%;
  object-fit:contain;
  animation:map-img-in .55s cubic-bezier(.2,.8,.2,1) both;
  user-select:none;
}
.map-empty{ color:#8a9bb4; }

.map-rail{
  position:absolute; z-index:2; right:28px; top:50%; transform:translateY(-50%);
  display:flex; flex-direction:column; gap:var(--gap); padding:8px;
  border-radius:calc(var(--size)/2 + 8px);
  background:rgba(15,23,42,.6);
  -webkit-backdrop-filter:blur(14px); backdrop-filter:blur(14px);
  border:1px solid rgba(255,255,255,.1);
  box-shadow:0 20px 50px -20px rgba(0,0,0,.7);
}
.map-pill{
  position:absolute; left:8px; top:8px; width:var(--size); height:var(--size); border-radius:50%;
  background:linear-gradient(135deg,#38bdf8,#a78bfa);
  box-shadow:0 0 24px rgba(56,189,248,.55);
  transform:translateY(calc(var(--d) * (var(--size) + var(--gap))));
  transition:transform .45s cubic-bezier(.3,1.3,.5,1);
}
.map-btn{
  position:relative; z-index:1; width:var(--size); height:var(--size);
  border:0; border-radius:50%; background:transparent; cursor:pointer;
  color:#9fb0c8; font:600 15px/1 inherit; font-family:inherit;
  transition:color .2s, background .2s;
}
.map-btn:hover{ color:#fff; background:rgba(255,255,255,.08); }
.map-btn[aria-pressed="true"]{ color:#04101f; background:transparent; }
.map-btn:focus-visible{ outline:2px solid #7dd3fc; outline-offset:2px; }

@keyframes map-img-in{
  from{ opacity:0; filter:blur(8px); transform:translateY(calc(var(--dir,1) * 28px)) scale(.985); }
  to{ opacity:1; filter:blur(0); transform:none; }
}
@keyframes map-title-in{
  from{ opacity:0; transform:translateY(calc(var(--dir,1) * 14px)); }
  to{ opacity:1; transform:none; }
}

@media (max-width:640px){
  .map-header{ padding:20px 20px 0; }
  .map-stage{ padding:12px 16px 96px; }
  .map-img{ max-height:calc(100vh - 270px); }
  .map-rail{
    top:auto; bottom:18px; right:auto; left:50%;
    transform:translateX(-50%); flex-direction:row-reverse;
  }
  .map-pill{ transform:translateX(calc(var(--a) * (var(--size) + var(--gap)))); }
}
@media (hover:none){ .map-hint{ display:none; } }
@media (prefers-reduced-motion:reduce){
  .map-img, .map-title{ animation:none; }
  .map-card{ transform:none; transition:none; }
  .map-pill{ transition:none; }
}
`;