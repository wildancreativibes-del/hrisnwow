import React from "react";
import { C, STATUS_COLOR } from "../lib/constants.js";

export function Badge({ status }) {
  const color = STATUS_COLOR[status] || C.textMuted;
  return (
    <span
      style={{ color, background: color + "1A", border: `1px solid ${color}55` }}
      className="px-2 py-0.5 rounded-full text-xs font-semibold whitespace-nowrap"
    >
      {status}
    </span>
  );
}

export function Card({ children, className = "", style = {} }) {
  return (
    <div
      className={`rounded-xl shadow-sm ${className}`}
      style={{ background: C.card, border: `1px solid ${C.border}`, ...style }}
    >
      {children}
    </div>
  );
}

export function Field({ label, children }) {
  return (
    <label className="flex flex-col gap-1 text-sm">
      <span className="font-medium" style={{ color: C.inkSoft }}>{label}</span>
      {children}
    </label>
  );
}
