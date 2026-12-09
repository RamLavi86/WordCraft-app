import React, { useRef, useState } from 'react';

interface TouchJoystickProps {
  onVectorChange: (x: number, y: number) => void;
}

/**
 * Multi-touch-isolated virtual thumbstick for mobile & tablet play.
 * Uses setPointerCapture + explicit pointerId tracking so simultaneous
 * right-thumb camera drag never hijacks or sticks the movement pad.
 */
export const TouchJoystick: React.FC<TouchJoystickProps> = ({ onVectorChange }) => {
  const baseRef = useRef<HTMLDivElement | null>(null);
  const activePointerId = useRef<number | null>(null);
  const [knob, setKnob] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [active, setActive] = useState(false);

  const maxRadius = 32;

  const updateFromClient = (clientX: number, clientY: number) => {
    const el = baseRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const cx = rect.left + rect.width / 2;
    const cy = rect.top + rect.height / 2;
    let dx = clientX - cx;
    let dy = clientY - cy;
    const dist = Math.hypot(dx, dy);
    if (dist > maxRadius) {
      dx = (dx / dist) * maxRadius;
      dy = (dy / dist) * maxRadius;
    }
    setKnob({ x: dx, y: dy });
    onVectorChange(dx / maxRadius, dy / maxRadius);
  };

  const resetStick = () => {
    activePointerId.current = null;
    setActive(false);
    setKnob({ x: 0, y: 0 });
    onVectorChange(0, 0);
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.stopPropagation();
    if (activePointerId.current !== null) return;
    activePointerId.current = e.pointerId;
    setActive(true);
    try {
      e.currentTarget.setPointerCapture(e.pointerId);
    } catch {
      // ignore if capture unavailable
    }
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    updateFromClient(e.clientX, e.clientY);
  };

  const handlePointerEnd = (e: React.PointerEvent<HTMLDivElement>) => {
    if (activePointerId.current !== e.pointerId) return;
    e.stopPropagation();
    try {
      e.currentTarget.releasePointerCapture(e.pointerId);
    } catch {
      // ignore
    }
    resetStick();
  };

  return (
    <div
      ref={baseRef}
      dir="ltr"
      role="application"
      aria-label="בקר תנועה"
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerEnd}
      onPointerCancel={handlePointerEnd}
      style={{ touchAction: 'none' }}
      className={`relative w-24 h-24 rounded-full border-2 flex items-center justify-center select-none transition-colors ${
        active
          ? 'bg-slate-900/70 border-amber-300 shadow-lg'
          : 'bg-slate-900/50 border-white/40 shadow-md'
      }`}
    >
      {/* Subtle directional crosshairs */}
      <div className="pointer-events-none absolute inset-2 rounded-full border border-white/15" />
      <div className="pointer-events-none absolute top-2 text-[9px] font-bold text-white/50">▲</div>
      <div className="pointer-events-none absolute bottom-2 text-[9px] font-bold text-white/50">▼</div>
      <div className="pointer-events-none absolute left-2 text-[9px] font-bold text-white/50">◀</div>
      <div className="pointer-events-none absolute right-2 text-[9px] font-bold text-white/50">▶</div>

      {/* Movable thumbstick */}
      <div
        className="pointer-events-none w-11 h-11 rounded-full bg-amber-400 border-2 border-white shadow-md"
        style={{
          transform: `translate(${knob.x}px, ${knob.y}px)`,
          transition: active ? 'none' : 'transform 120ms ease-out',
        }}
      />
    </div>
  );
};
