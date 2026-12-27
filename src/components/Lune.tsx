"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { Eye, Download, Sparkles, Zap } from "lucide-react";
import "./Lune.css";

// Same resume links as the R button in FloatingControls.
const RESUME_VIEW =
  "https://drive.google.com/file/d/1bUTRIGiDnVjmcPcXjR6VngXr9jBQ21PJ/view?usp=drive_link";
const RESUME_DOWNLOAD =
  "https://drive.google.com/uc?export=download&id=1bUTRIGiDnVjmcPcXjR6VngXr9jBQ21PJ";

// One step per touch, then it loops.
const STEPS = [
  { text: "Hi, I'm Lune, a bot. Want his resume?", actions: false },
  { text: "His resume:", actions: true },
  { text: "Thanks! Glad to help.", actions: false },
] as const;

export default function Lune() {
  const root = useRef<HTMLDivElement>(null);
  const eyes = useRef<HTMLDivElement>(null);
  const step = useRef(0);
  const [open, setOpen] = useState(false);
  const [cur, setCur] = useState(0);
  const [typed, setTyped] = useState("");
  const [typing, setTyping] = useState(false);
  const [pop, setPop] = useState(0);
  const [squint, setSquint] = useState(false);
  const [blink, setBlink] = useState(false);
  const typeTimer = useRef<ReturnType<typeof setInterval>>(undefined);
  const closeTimer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const reduce = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  // Eyes follow the pointer (or the finger): shift and tilt toward it, with easing.
  useEffect(() => {
    let tx = 0, ty = 0, cx = 0, cy = 0, raf = 0;
    const aim = (x: number, y: number) => {
      const r = root.current?.getBoundingClientRect();
      if (!r) return;
      const dx = x - (r.left + r.width / 2);
      const dy = y - (r.top + r.height / 2);
      const d = Math.hypot(dx, dy) || 1;
      const k = Math.min(1, d / 260);
      tx = (dx / d) * k;
      ty = (dy / d) * k;
    };
    const move = (e: PointerEvent) => aim(e.clientX, e.clientY);
    window.addEventListener("pointermove", move, { passive: true });
    window.addEventListener("pointerdown", move, { passive: true });
    const loop = () => {
      const s = reduce() ? 1 : 0.14;
      cx += (tx - cx) * s;
      cy += (ty - cy) * s;
      if (eyes.current) {
        eyes.current.style.transform = `translate(${cx * 12}px,${cy * 10}px) rotate(${cx * 10}deg)`;
      }
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerdown", move);
    };
  }, []);

  // Random blinking.
  useEffect(() => {
    let t: ReturnType<typeof setTimeout>;
    const loop = () => {
      if (!reduce()) {
        setBlink(true);
        setTimeout(() => setBlink(false), 130);
      }
      t = setTimeout(loop, 2400 + Math.random() * 3400);
    };
    t = setTimeout(loop, 2000);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => () => {
    clearInterval(typeTimer.current);
    clearTimeout(closeTimer.current);
  }, []);

  const close = useCallback(() => {
    clearInterval(typeTimer.current);
    clearTimeout(closeTimer.current);
    setOpen(false);
  }, []);

  const touched = useCallback(() => {
    const i = step.current % STEPS.length;
    step.current += 1;
    const { text, actions } = STEPS[i];
    setCur(i);
    setPop((n) => n + 1);
    setSquint(true);
    setTimeout(() => setSquint(false), 260);
    setOpen(true);
    clearInterval(typeTimer.current);
    clearTimeout(closeTimer.current);
    if (reduce()) {
      setTyped(text);
      setTyping(false);
    } else {
      let n = 0;
      setTyped("");
      setTyping(true);
      typeTimer.current = setInterval(() => {
        n += 1;
        setTyped(text.slice(0, n));
        if (n >= text.length) {
          clearInterval(typeTimer.current);
          setTimeout(() => setTyping(false), 400);
        }
      }, 38);
    }
    closeTimer.current = setTimeout(close, actions ? 12000 : 7000);
  }, [close]);

  const Icon = cur === 1 ? Zap : Sparkles;
  const actions = STEPS[cur].actions;

  return (
    <div
      ref={root}
      className={`lune${open ? " lune--open" : ""}${blink ? " lune--blink" : ""}${squint ? " lune--squint" : ""}`}
      role="button"
      tabIndex={0}
      aria-label="Lune, a friendly assistant. Activate to say hello."
      onClick={(e) => {
        if ((e.target as HTMLElement).closest(".lune__bubble")) return;
        touched();
      }}
      onKeyDown={(e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          touched();
        } else if (e.key === "Escape") close();
      }}
    >
      <div className="lune__bubble" role="status" aria-live="polite">
        <Icon className="lune__icon" aria-hidden />
        <span className={typing ? "lune__typing" : undefined}>{typed}</span>
        {actions && !typing && (
          <span className="lune__actions">
            <a className="lune__btn" href={RESUME_VIEW} target="_blank" rel="noreferrer">
              <Eye size={14} /> View
            </a>
            <a className="lune__btn" href={RESUME_DOWNLOAD} target="_blank" rel="noreferrer">
              <Download size={14} /> Download
            </a>
          </span>
        )}
        <button type="button" className="lune__close" aria-label="Close message" onClick={close}>
          ×
        </button>
      </div>
      <div key={pop} className={`lune__orb${pop ? " lune--pop" : ""}`}>
        <div ref={eyes} className="lune__eyes">
          <div className="lune__eye lune__eye--l" />
          <div className="lune__eye lune__eye--r" />
        </div>
      </div>
    </div>
  );
}
