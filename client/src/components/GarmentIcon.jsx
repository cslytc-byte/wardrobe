import React from "react";
import { hexToRgb } from "../colorUtils";

function luminance(hex) {
  const { r, g, b } = hexToRgb(hex);
  return (0.299 * r + 0.587 * g + 0.114 * b) / 255;
}

function outlineFor(hex) {
  return luminance(hex) > 0.7 ? "rgba(0,0,0,0.38)" : "rgba(0,0,0,0.18)";
}

function accentFor(hex) {
  return luminance(hex) > 0.55 ? "rgba(0,0,0,0.32)" : "rgba(255,255,255,0.55)";
}

export default function GarmentIcon({ category, color = "#8a847c", size = 20 }) {
  const stroke = outlineFor(color);
  const accent = accentFor(color);
  const common = { fill: color, stroke, strokeWidth: 0.6, strokeLinejoin: "round" };

  let body = null;
  let accents = null;

  switch (category) {
    case "shirt":
      body = <path {...common} d="M7 2 2 6l2 5 2.5-1.5V21h10.5V9.5L19 11l2-5-5-4-2.5 2.5h-3L7 2z" />;
      accents = (
        <>
          <path d="M10 4.5 12 7l2-2.5" fill="none" stroke={accent} strokeWidth="0.6" />
          <path d="M12 7v14" fill="none" stroke={accent} strokeWidth="0.5" strokeDasharray="1.4 1.4" />
        </>
      );
      break;
    case "jeans":
      body = <path {...common} d="M5 2h14l1 6-3 1-1 13h-3l-1-11-1 11H8L7 9l-3-1 1-6z" />;
      accents = (
        <>
          <path d="M8.5 9 8 22" fill="none" stroke={accent} strokeWidth="0.5" strokeDasharray="1.2 1.2" />
          <path d="M15.5 9 15 22" fill="none" stroke={accent} strokeWidth="0.5" strokeDasharray="1.2 1.2" />
        </>
      );
      break;
    case "formal_pant":
      body = <path {...common} d="M5 2h14l1 6-3 1-1 13h-3l-1-11-1 11H8L7 9l-3-1 1-6z" />;
      accents = (
        <>
          <path d="M9.3 9.5 9 22" fill="none" stroke={accent} strokeWidth="0.4" />
          <path d="M14.7 9.5 15 22" fill="none" stroke={accent} strokeWidth="0.4" />
        </>
      );
      break;
    case "shorts":
      body = <path {...common} d="M5 2h14l1 6-3 1-1 6h-3l-.5-5-.5 5H8l-1-6-3-1 1-6z" />;
      break;
    case "jacket":
      body = (
        <path
          {...common}
          d="M8 2 2 5l2 5 2.5-1.5V21H10v-9l2 2 2-2v9h3.5V8.5L20 10l2-5-6-3-2.5 2.5h-3L8 2z"
        />
      );
      break;
    case "sweater":
      body = <path {...common} d="M8 2 3 6l2 4.5L7.5 9V22h9V9l2.5 1.5L21 6l-5-4-2.5 2.5h-3L8 2z" />;
      accents = <path d="M9.5 4 12 6.3 14.5 4" fill="none" stroke={accent} strokeWidth="0.6" />;
      break;
    case "dress":
      body = <path {...common} d="M10 2 8 5 5 22h14L16 5l-2-3-1 2h-2l-1-2z" />;
      break;
    case "ethnic":
      body = <path {...common} d="M9 2 7 4.5 5 22h14L17 4.5 15 2l-2 1.5h-2L9 2z" />;
      accents = (
        <>
          <path d="M10 2.5h4v1.6h-4z" fill={accent} stroke="none" />
          <path d="M8 15 8 22" fill="none" stroke={accent} strokeWidth="0.5" strokeDasharray="1.2 1.2" />
          <path d="M16 15 16 22" fill="none" stroke={accent} strokeWidth="0.5" strokeDasharray="1.2 1.2" />
        </>
      );
      break;
    case "shoes":
      body = (
        <path
          {...common}
          d="M2 19c0-2.3 1.6-3.3 3.6-4.2L8 13.5h1.6l1 2.3c.4.9 1.4 1.2 2.8 1.2H19c2 0 3 1.2 3 2.7v.8H2z"
        />
      );
      break;
    case "accessory":
      body = (
        <path
          {...common}
          d="M12 4c-4.4 0-8 3.9-8 8.5h3c.3 0 .5.2.5.5v3h9v-3c0-.3.2-.5.5-.5h3C20 7.9 16.4 4 12 4z"
        />
      );
      break;
    default:
      body = <path {...common} d="M12 2 4 7v2.5l2.5-1V21h11V8.5L20 9.5V7L12 2z" />;
  }

  return (
    <svg width={size} height={size} viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
      {body}
      {accents}
    </svg>
  );
}
