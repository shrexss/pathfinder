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
 
/*
 * Styled after zsp3zamosc.pl ("Elektryk"): light, clean Elementor-style layout,
 * navy headings, blue primary, amber accent, white cards with soft shadows.
 * Tweak the palette in the variables below.
 */
const CSS = `
@import url("https://fonts.googleapis.com/css2?family=Roboto:wght@400;500;700;900&display=swap");
 
.map-root{
  --size:46px; --gap:8px;
  --ar:1704 / 1079;
 
  --navy:#14213d;        /* headings, dark surfaces */
  --blue:#0a58ca;        /* primary */
  --blue-dark:#084298;
  --accent:#f5b301;      /* amber accent (electric yellow) */
  --text:#3d4757;
  --muted:#6b7686;
  --bg:#f3f5f9;
  --surface:#ffffff;
  --border:#e3e8ef;
 
  position:fixed; inset:0; width:100vw; height:100dvh; overflow:hidden;
  display:flex; flex-direction:column; text-align:left;
  color:var(--text);
  font-family:"Roboto",system-ui,-apple-system,"Segoe UI",Arial,sans-serif;
  background:var(--bg);
}
/* navy top bar, like the contact strip on the school's site */
.map-root::before{
  content:""; position:absolute; left:0; right:0; top:0; height:6px;
  background:linear-gradient(90deg,var(--navy) 0 70%, var(--accent) 70% 100%);
  pointer-events:none; z-index:3;
}
 
.map-header{ position:relative; padding:34px 32px 0; display:flex; flex-direction:column; gap:6px; }
.map-eyebrow{
  display:flex; align-items:center; gap:10px;
  font-size:13px; font-weight:700; letter-spacing:.16em; text-transform:uppercase; color:var(--blue);
}
.map-eyebrow::before{
  content:""; width:26px; height:4px; border-radius:2px;
  background:var(--accent);
}
.map-title{
  margin:0; font-size:clamp(28px,4.2vw,46px); line-height:1.1; font-weight:900; letter-spacing:-.01em;
  color:var(--navy);
  animation:map-title-in .5s cubic-bezier(.2,.8,.2,1) both;
}
.map-hint{ font-size:14px; color:var(--muted); }
.map-hint kbd{
  display:inline-block; min-width:20px; padding:1px 6px; text-align:center;
  font:inherit; font-size:12px; font-weight:500; color:var(--navy);
  background:var(--surface); border:1px solid var(--border); border-bottom-width:2px; border-radius:4px;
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
  overflow:hidden; border-radius:8px;
  background:
    linear-gradient(rgba(255,255,255,.05) 1px, transparent 1px) 0 0 / 40px 40px,
    linear-gradient(90deg, rgba(255,255,255,.05) 1px, transparent 1px) 0 0 / 40px 40px,
    var(--navy);                                 /* dark "blueprint" bg so white lines are visible */
  border:1px solid var(--navy);
  border-top:4px solid var(--accent);
  box-shadow:0 12px 32px -12px rgba(20,33,61,.45), 0 2px 6px rgba(20,33,61,.15);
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
.map-empty{ color:var(--muted); }
 
.map-rail{
  position:absolute; z-index:2; right:28px; top:50%; transform:translateY(-50%);
  display:flex; flex-direction:column; gap:var(--gap); padding:8px;
  border-radius:calc(var(--size)/2 + 8px);
  background:var(--surface);
  border:1px solid var(--border);
  box-shadow:0 10px 28px -10px rgba(20,33,61,.22);
}
.map-pill{
  position:absolute; left:8px; top:8px; width:var(--size); height:var(--size); border-radius:50%;
  background:var(--blue);
  box-shadow:0 4px 12px rgba(10,88,202,.4), inset 0 0 0 3px var(--accent);
  transform:translateY(calc(var(--d) * (var(--size) + var(--gap))));
  transition:transform .45s cubic-bezier(.3,1.3,.5,1);
}
.map-btn{
  position:relative; z-index:1; width:var(--size); height:var(--size);
  border:0; border-radius:50%; background:transparent; cursor:pointer;
  color:var(--navy); font:700 15px/1 inherit; font-family:inherit;
  transition:color .2s, background .2s;
}
.map-btn:hover{ background:rgba(10,88,202,.08); color:var(--blue-dark); }
.map-btn[aria-pressed="true"]{ color:#fff; background:transparent; }
.map-btn[aria-pressed="true"]:hover{ color:#fff; }
.map-btn:focus-visible{ outline:2px solid var(--blue); outline-offset:2px; }
 
@keyframes map-img-in{
  from{ opacity:0; filter:blur(8px); transform:translateY(calc(var(--dir,1) * 28px)) scale(.985); }
  to{ opacity:1; filter:blur(0); transform:none; }
}
@keyframes map-title-in{
  from{ opacity:0; transform:translateY(calc(var(--dir,1) * 14px)); }
  to{ opacity:1; transform:none; }
}
 
@media (max-width:640px){
  .map-header{ padding:26px 20px 0; }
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
 