import { useEffect, useRef, useState } from "react";
import { gameAudio } from "./audio";
import type { IntermissionDef } from "./seasons/types";
import {
  dialogueLines,
  dialogueStart,
  hitSkip,
  layoutFor,
  loadIntermissionAssets,
  renderIntermission,
  sceneDuration,
  LINE_SPAN,
  type IntermissionAssets,
  type Layout,
} from "./vanIntermissionRender";

type Props = {
  scene: IntermissionDef;
  onFinished: (info: { dialogueHeard: boolean }) => void;
};

export function VanIntermission({ scene, onFinished }: Props) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const assetsRef = useRef<IntermissionAssets | null>(null);
  const timeRef = useRef(0);
  const layoutRef = useRef<Layout>(layoutFor(960, 540));
  const finishedRef = useRef(false);
  const dialogueHeardRef = useRef(false);
  const skippedRef = useRef(false);
  const holdRef = useRef(false);
  const [ready, setReady] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;
    setReady(false);
    setError(null);
    timeRef.current = 0;
    finishedRef.current = false;
    dialogueHeardRef.current = false;
    skippedRef.current = false;
    void loadIntermissionAssets(scene)
      .then((assets) => {
        if (cancelled) return;
        assetsRef.current = assets;
        setReady(true);
      })
      .catch((err: unknown) => {
        if (cancelled) return;
        setError(err instanceof Error ? err.message : "Scene failed to load");
      });
    return () => {
      cancelled = true;
    };
  }, [scene]);

  useEffect(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const fit = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const cssW = Math.max(1, Math.round(rect.width));
      const cssH = Math.max(1, Math.round(rect.height));
      canvas.width = Math.round(cssW * dpr);
      canvas.height = Math.round(cssH * dpr);
      canvas.style.width = `${cssW}px`;
      canvas.style.height = `${cssH}px`;
      layoutRef.current = layoutFor(cssW, cssH, scene.shieldAlreadyUp || scene.raiseShieldAtEnd);
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    window.addEventListener("resize", fit);
    window.addEventListener("orientationchange", fit);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", fit);
      window.removeEventListener("orientationchange", fit);
    };
  }, [ready, scene]);

  useEffect(() => {
    if (!ready) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    let raf = 0;
    let last = performance.now();
    const tick = (now: number) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!holdRef.current) timeRef.current += dt;
      const L = layoutRef.current;
      const dpr = canvas.width / Math.max(1, L.W);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = "high";
      const assets = assetsRef.current;
      if (assets) renderIntermission(ctx, scene, assets, L, timeRef.current);
      const lines = dialogueLines(scene);
      const lastLineAt = dialogueStart(scene) + Math.max(0, lines.length - 1) * LINE_SPAN;
      if (!skippedRef.current && lines.length > 0 && timeRef.current >= lastLineAt + 0.35) {
        dialogueHeardRef.current = true;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);

    const finish = () => {
      if (finishedRef.current) return;
      finishedRef.current = true;
      onFinished({ dialogueHeard: dialogueHeardRef.current });
    };
    const skipOrAdvance = () => {
      holdRef.current = false;
      // Cut the theft sting on the same tap. A short gain ramp avoids a click.
      gameAudio.restoreAfterVanTheft(true);
      const t = timeRef.current;
      const dial = dialogueStart(scene);
      const lines = dialogueLines(scene);
      const lastLineAt = dial + Math.max(0, lines.length - 1) * LINE_SPAN;
      // A skip before the last locked line has been on screen must not count as heard.
      // The next brief then still plays the opening instead of muting it.
      if (lines.length > 0 && t < lastLineAt + 0.35) {
        skippedRef.current = true;
        dialogueHeardRef.current = false;
      }
      if (t < dial) {
        timeRef.current = dial;
        return;
      }
      const linesEnd = sceneDuration(scene);
      if (t < linesEnd - 0.15) {
        const idx = Math.max(0, Math.floor((t - dial) / LINE_SPAN));
        if (idx < lines.length - 1) {
          timeRef.current = dial + (idx + 1) * LINE_SPAN;
          return;
        }
        timeRef.current = linesEnd;
        return;
      }
      finish();
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape" || e.key === "Enter" || e.key === " " || e.key === "s" || e.key === "S") {
        e.preventDefault();
        skipOrAdvance();
      }
    };
    const onPointer = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      const x = e.clientX - rect.left;
      const y = e.clientY - rect.top;
      if (hitSkip(layoutRef.current, x, y) || timeRef.current >= dialogueStart(scene)) {
        skipOrAdvance();
      }
    };
    window.addEventListener("keydown", onKey);
    canvas.addEventListener("pointerdown", onPointer);

    const api = {
      seek: (t: number) => {
        timeRef.current = Math.max(0, t);
        holdRef.current = true;
        const lines = dialogueLines(scene);
        const lastLineAt = dialogueStart(scene) + Math.max(0, lines.length - 1) * LINE_SPAN;
        if (lines.length > 0 && timeRef.current >= lastLineAt) dialogueHeardRef.current = true;
      },
      getTime: () => timeRef.current,
      skip: skipOrAdvance,
      finish,
      duration: () => sceneDuration(scene),
      dialogueAt: () => dialogueStart(scene),
    };
    (window as unknown as { __vanIntermission?: typeof api }).__vanIntermission = api;

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("keydown", onKey);
      canvas.removeEventListener("pointerdown", onPointer);
      delete (window as unknown as { __vanIntermission?: typeof api }).__vanIntermission;
    };
  }, [ready, scene, onFinished]);

  return (
    <div ref={wrapRef} className="van-intermission">
      <canvas ref={canvasRef} className="van-intermission-canvas" />
      {!ready && !error && <p className="van-intermission-load">Back at the van…</p>}
      {error && (
        <button type="button" className="van-intermission-load" onClick={() => onFinished({ dialogueHeard: false })}>
          Continue
        </button>
      )}
    </div>
  );
}
