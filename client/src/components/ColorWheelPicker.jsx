import React, { useEffect, useRef, useState } from "react";
import { hexToHsv, hsvToHex } from "../colorUtils";

const DENIM = "#3F5B76";

export default function ColorWheelPicker({ value, onChange, size = 168 }) {
  const wheelRef = useRef(null);
  const draggingRef = useRef(false);
  const [hsv, setHsv] = useState(() => hexToHsv(value || "#3f5b76"));

  useEffect(() => {
    const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);
    if (value && value.toLowerCase() !== currentHex.toLowerCase()) {
      setHsv(hexToHsv(value));
    }
    // eslint-disable-next-line
  }, [value]);

  const updateFromPoint = (clientX, clientY) => {
    const rect = wheelRef.current.getBoundingClientRect();
    const r = rect.width / 2;
    const x = clientX - rect.left - r;
    const y = clientY - rect.top - r;
    const dist = Math.sqrt(x * x + y * y);
    const sat = Math.max(0, Math.min(1, dist / r));
    let angle = (Math.atan2(y, x) * 180) / Math.PI;
    if (angle < 0) angle += 360;
    const next = { h: angle, s: sat, v: hsv.v };
    setHsv(next);
    onChange(hsvToHex(next.h, next.s, next.v));
  };

  const onPointerDown = (e) => {
    draggingRef.current = true;
    e.target.setPointerCapture?.(e.pointerId);
    updateFromPoint(e.clientX, e.clientY);
  };
  const onPointerMove = (e) => {
    if (draggingRef.current) updateFromPoint(e.clientX, e.clientY);
  };
  const onPointerUp = () => {
    draggingRef.current = false;
  };

  const r = size / 2;
  const knobX = r + hsv.s * r * Math.cos((hsv.h * Math.PI) / 180);
  const knobY = r + hsv.s * r * Math.sin((hsv.h * Math.PI) / 180);
  const currentHex = hsvToHex(hsv.h, hsv.s, hsv.v);

  return (
    <div className="flex flex-col items-center gap-3">
      <div
        ref={wheelRef}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerLeave={onPointerUp}
        style={{
          width: size,
          height: size,
          borderRadius: "50%",
          position: "relative",
          touchAction: "none",
          cursor: "crosshair",
          backgroundImage:
            "radial-gradient(circle, #fff 0%, rgba(255,255,255,0) 72%), conic-gradient(from 0deg, red, yellow, lime, cyan, blue, magenta, red)",
          boxShadow: "0 0 0 1px rgba(0,0,0,0.12), inset 0 0 12px rgba(0,0,0,0.15)",
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            borderRadius: "50%",
            background: "#000",
            opacity: 1 - hsv.v,
            pointerEvents: "none",
          }}
        />
        <div
          style={{
            position: "absolute",
            left: knobX - 8,
            top: knobY - 8,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: currentHex,
            border: "2px solid white",
            boxShadow: "0 0 0 1.5px rgba(0,0,0,0.5)",
            pointerEvents: "none",
          }}
        />
      </div>

      <input
        type="range"
        min="0"
        max="100"
        value={Math.round(hsv.v * 100)}
        onChange={(e) => {
          const v = Number(e.target.value) / 100;
          const next = { ...hsv, v };
          setHsv(next);
          onChange(hsvToHex(next.h, next.s, next.v));
        }}
        style={{ width: size, accentColor: DENIM }}
      />

      <div className="flex items-center gap-2">
        <span
          className="inline-block w-6 h-6 rounded-full"
          style={{ background: currentHex, border: "1px solid rgba(0,0,0,0.2)" }}
        />
        <span className="text-xs opacity-60" style={{ fontFamily: "'IBM Plex Mono', monospace" }}>
          {currentHex}
        </span>
      </div>
    </div>
  );
}
