import { useEffect, useRef } from "react";
import { useAppStore } from "../state/useAppStore";
import { touchInput } from "../systems/touchInput";
import { getInteractable } from "../systems/interactables";

/**
 * Kontrol sentuh: joystick virtual (separuh kiri layar) + drag kamera
 * (separuh kanan) + tombol interaksi besar saat ada objek di dekat pemain.
 */
export function TouchControls() {
  const isTouch = useAppStore((s) => s.isTouch);
  const mode = useAppStore((s) => s.mode);
  const activePrompt = useAppStore((s) => s.activePrompt);
  const activeId = useAppStore((s) => s.activeInteractableId);

  const baseRef = useRef<HTMLDivElement>(null);
  const knobRef = useRef<HTMLDivElement>(null);
  const joyTouch = useRef<{ id: number; cx: number; cy: number } | null>(null);
  const lookTouch = useRef<{ id: number; x: number; y: number } | null>(null);

  useEffect(() => {
    if (!isTouch) return;

    const onStart = (e: TouchEvent) => {
      if (useAppStore.getState().mode !== "explore") return;
      for (const t of Array.from(e.changedTouches)) {
        const leftHalf = t.clientX < window.innerWidth / 2;
        if (leftHalf && !joyTouch.current) {
          joyTouch.current = { id: t.identifier, cx: t.clientX, cy: t.clientY };
          if (baseRef.current) {
            baseRef.current.style.left = `${t.clientX - 60}px`;
            baseRef.current.style.top = `${t.clientY - 60}px`;
            baseRef.current.style.opacity = "1";
          }
          useAppStore.getState().hideHint();
        } else if (!leftHalf && !lookTouch.current) {
          lookTouch.current = { id: t.identifier, x: t.clientX, y: t.clientY };
        }
      }
    };

    const onMove = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (joyTouch.current && t.identifier === joyTouch.current.id) {
          const dx = t.clientX - joyTouch.current.cx;
          const dy = t.clientY - joyTouch.current.cy;
          const len = Math.hypot(dx, dy);
          const max = 48;
          const scale = len > max ? max / len : 1;
          touchInput.moveX = (dx * scale) / max;
          touchInput.moveY = -(dy * scale) / max;
          if (knobRef.current) {
            knobRef.current.style.transform = `translate(${dx * scale}px, ${dy * scale}px)`;
          }
        } else if (lookTouch.current && t.identifier === lookTouch.current.id) {
          touchInput.lookDX += t.clientX - lookTouch.current.x;
          touchInput.lookDY += t.clientY - lookTouch.current.y;
          lookTouch.current.x = t.clientX;
          lookTouch.current.y = t.clientY;
        }
      }
    };

    const onEnd = (e: TouchEvent) => {
      for (const t of Array.from(e.changedTouches)) {
        if (joyTouch.current && t.identifier === joyTouch.current.id) {
          joyTouch.current = null;
          touchInput.moveX = 0;
          touchInput.moveY = 0;
          if (knobRef.current) knobRef.current.style.transform = "translate(0px, 0px)";
          if (baseRef.current) baseRef.current.style.opacity = "0.35";
        }
        if (lookTouch.current && t.identifier === lookTouch.current.id) {
          lookTouch.current = null;
        }
      }
    };

    window.addEventListener("touchstart", onStart, { passive: true });
    window.addEventListener("touchmove", onMove, { passive: true });
    window.addEventListener("touchend", onEnd, { passive: true });
    window.addEventListener("touchcancel", onEnd, { passive: true });
    return () => {
      window.removeEventListener("touchstart", onStart);
      window.removeEventListener("touchmove", onMove);
      window.removeEventListener("touchend", onEnd);
      window.removeEventListener("touchcancel", onEnd);
    };
  }, [isTouch]);

  if (!isTouch || mode !== "explore") return null;

  return (
    <>
      {/* Joystick */}
      <div ref={baseRef} className="joy-base" aria-hidden>
        <div ref={knobRef} className="joy-knob" />
      </div>

      {/* Tombol interaksi */}
      {activePrompt && activeId && (
        <button
          className="touch-interact"
          onClick={() => getInteractable(activeId)?.onInteract()}
        >
          {activePrompt}
        </button>
      )}
    </>
  );
}
