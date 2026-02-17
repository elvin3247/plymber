import { useState, useEffect, useCallback, useRef } from "react";

// ============================================================
// DATA & CONSTANTS
// ============================================================
const ISSUE_TYPES = [
  { id: "burst_pipe", label: "Burst Pipe", icon: "💥", urgency: "critical", avgCost: "$200–$500" },
  { id: "no_hot_water", label: "No Hot Water", icon: "🥶", urgency: "high", avgCost: "$150–$400" },
  { id: "clogged_drain", label: "Clogged Drain", icon: "🚿", urgency: "medium", avgCost: "$100–$300" },
  { id: "leaking_faucet", label: "Leaking Faucet", icon: "💧", urgency: "medium", avgCost: "$75–$200" },
  { id: "toilet_overflow", label: "Toilet Overflow", icon: "🚽", urgency: "high", avgCost: "$125–$350" },
  { id: "sewer_backup", label: "Sewer Backup", icon: "⚠️", urgency: "critical", avgCost: "$300–$800" },
  { id: "gas_leak", label: "Gas Leak (Smell)", icon: "🔥", urgency: "critical", avgCost: "$200–$600" },
  { id: "frozen_pipes", label: "Frozen Pipes", icon: "🧊", urgency: "high", avgCost: "$150–$400" },
  { id: "water_heater", label: "Water Heater Issue", icon: "🔧", urgency: "high", avgCost: "$200–$600" },
  { id: "other", label: "Other Emergency", icon: "🛠️", urgency: "medium", avgCost: "Varies" },
];

const SERVICE_TYPES = [
  { id: "emergency", label: "Emergency Repairs", icon: "🚨" },
  { id: "drain", label: "Drain Cleaning", icon: "🚿" },
  { id: "water_heater", label: "Water Heaters", icon: "🔥" },
  { id: "sewer", label: "Sewer Lines", icon: "🔧" },
  { id: "gas", label: "Gas Lines", icon: "⚡" },
  { id: "fixture", label: "Fixture Install", icon: "🚰" },
  { id: "remodel", label: "Remodeling", icon: "🏗️" },
  { id: "commercial", label: "Commercial", icon: "🏢" },
];

const RADIUS_OPTIONS = [5, 10, 15, 20, 25, 30];

const MOCK_PLUMBERS = [
  { id: 1, name: "Mike's Emergency Plumbing", rating: 4.9, jobs: 342, responseTime: "~8 min", zip: "07060", radius: 15, photo: "MP" },
  { id: 2, name: "FlowFix Pro Services", rating: 4.7, jobs: 218, responseTime: "~12 min", zip: "07062", radius: 20, photo: "FF" },
  { id: 3, name: "RapidDrain Solutions", rating: 4.8, jobs: 156, responseTime: "~5 min", zip: "07076", radius: 10, photo: "RD" },
];

const JOB_STATUSES = ["Submitted", "Accepted", "En Route", "Arrived", "Completed"];

const MOCK_JOB_HISTORY = [
  { id: "JOB-R3K7W1", issueId: "burst_pipe", status: "Completed", date: "Feb 11, 2026", address: "142 Elm St, 07060", plumber: MOCK_PLUMBERS[0], cost: "$325", rating: 5, finderFee: "$25", completedAt: "2:45 PM" },
  { id: "JOB-M8N2Q5", issueId: "clogged_drain", status: "Completed", date: "Jan 28, 2026", address: "142 Elm St, 07060", plumber: MOCK_PLUMBERS[2], cost: "$180", rating: 4, finderFee: "$25", completedAt: "11:20 AM" },
  { id: "JOB-P4X9T6", issueId: "water_heater", status: "Completed", date: "Dec 15, 2025", address: "142 Elm St, 07060", plumber: MOCK_PLUMBERS[1], cost: "$475", rating: 5, finderFee: "$25", completedAt: "4:10 PM" },
];

// Phase 7 — Trust & Safety data
const PLUMBER_PROFILES = {
  1: {
    bio: "Family-owned emergency plumbing since 2013. We specialize in burst pipes, gas leaks, and same-day water heater replacements. Licensed, insured, and background-checked.",
    yearsExp: 12, license: "PL-2024-12345", licenseState: "NJ",
    badges: ["Licensed", "Insured", "Background Checked"],
    serviceTypes: ["emergency", "drain", "water_heater", "gas"],
    portfolio: [{ before: "🏚️", after: "🏠", desc: "Burst pipe repair — kitchen" }, { before: "🚿", after: "✨", desc: "Full bathroom re-pipe" }],
    ratings: { punctuality: 4.9, quality: 4.8, communication: 5.0, value: 4.7 },
  },
  2: {
    bio: "Commercial and residential plumbing experts. 24/7 availability. Certified in backflow prevention and sewer line inspection.",
    yearsExp: 8, license: "PL-2022-67890", licenseState: "NJ",
    badges: ["Licensed", "Insured"],
    serviceTypes: ["sewer", "commercial", "drain", "remodel"],
    portfolio: [{ before: "🏗️", after: "🏢", desc: "Commercial drain overhaul" }],
    ratings: { punctuality: 4.5, quality: 4.8, communication: 4.6, value: 4.9 },
  },
  3: {
    bio: "Fast response, quality work. Specializing in drain cleaning, fixture installs, and frozen pipe emergencies.",
    yearsExp: 5, license: "PL-2023-11111", licenseState: "NJ",
    badges: ["Licensed", "Insured", "Background Checked"],
    serviceTypes: ["emergency", "drain", "fixture", "frozen_pipes"],
    portfolio: [],
    ratings: { punctuality: 5.0, quality: 4.7, communication: 4.8, value: 4.6 },
  },
};

const MOCK_REVIEWS = [
  { id: 1, plumberId: 1, author: "Sarah M.", date: "Feb 12, 2026", rating: 5, text: "Mike arrived in under 10 minutes and fixed our burst pipe immediately. Incredibly professional and cleaned up after. Would absolutely use again.", categories: { punctuality: 5, quality: 5, communication: 5, value: 5 } },
  { id: 2, plumberId: 1, author: "James P.", date: "Feb 8, 2026", rating: 5, text: "Water heater replacement done same day. Fair price, great work. Explained everything clearly.", categories: { punctuality: 5, quality: 5, communication: 5, value: 4 } },
  { id: 3, plumberId: 1, author: "Lisa T.", date: "Jan 30, 2026", rating: 4, text: "Good work on the drain cleaning. Took a bit longer than expected but the result was solid.", categories: { punctuality: 3, quality: 5, communication: 4, value: 4 } },
  { id: 4, plumberId: 1, author: "David W.", date: "Jan 22, 2026", rating: 5, text: "Emergency gas leak call at 6 AM and he was there in minutes. Can't recommend enough.", categories: { punctuality: 5, quality: 5, communication: 5, value: 5 } },
  { id: 5, plumberId: 3, author: "Maria G.", date: "Feb 10, 2026", rating: 4, text: "Quick drain fix. No mess. Friendly and efficient.", categories: { punctuality: 5, quality: 4, communication: 5, value: 4 } },
  { id: 6, plumberId: 3, author: "Robert K.", date: "Feb 1, 2026", rating: 5, text: "Frozen pipes emergency at midnight. RapidDrain was the fastest responder. Saved us from major damage.", categories: { punctuality: 5, quality: 5, communication: 5, value: 5 } },
];

const URGENCY_COLORS = {
  critical: { bg: "#E74C3C", text: "#fff" },
  high: { bg: "#F39C12", text: "#fff" },
  medium: { bg: "#95A5A6", text: "#fff" },
};

// Phase 8 — Admin Dashboard mock data
const ADMIN_ACTIVE_JOBS = [
  { id: "JOB-A1B2C3", issue: "Burst Pipe", icon: "💥", urgency: "critical", customer: "Sarah M.", zip: "07060", plumber: "Mike's Emergency", status: "En Route", age: "3 min", x: 35, y: 30 },
  { id: "JOB-D4E5F6", issue: "Clogged Drain", icon: "🚿", urgency: "medium", customer: "James P.", zip: "07062", plumber: "FlowFix Pro", status: "Arrived", age: "18 min", x: 62, y: 55 },
  { id: "JOB-G7H8I9", issue: "Gas Leak", icon: "🔥", urgency: "critical", customer: "Lisa T.", zip: "07076", plumber: null, status: "Searching", age: "7 min", x: 48, y: 22 },
  { id: "JOB-J1K2L3", issue: "No Hot Water", icon: "🥶", urgency: "high", customer: "David W.", zip: "07060", plumber: null, status: "Searching", age: "16 min", x: 28, y: 68 },
  { id: "JOB-M4N5O6", issue: "Toilet Overflow", icon: "🚽", urgency: "high", customer: "Maria G.", zip: "07064", plumber: "RapidDrain", status: "En Route", age: "5 min", x: 75, y: 42 },
  { id: "JOB-P7Q8R9", issue: "Sewer Backup", icon: "⚠️", urgency: "critical", customer: "Robert K.", zip: "07062", plumber: "Mike's Emergency", status: "Completed", age: "45 min", x: 55, y: 75 },
];

const ADMIN_PLUMBER_APPS = [
  { id: 101, name: "AquaFix LLC", owner: "Tony Russo", status: "pending", applied: "Feb 13, 2026", license: "PL-2025-99001", state: "NJ", exp: 6, rating: null, jobs: 0, acceptance: null, avgResponse: null },
  { id: 102, name: "DrainMaster Pro", owner: "Kevin Park", status: "pending", applied: "Feb 12, 2026", license: "PL-2024-88212", state: "NJ", exp: 3, rating: null, jobs: 0, acceptance: null, avgResponse: null },
  { id: 103, name: "PipeWorks NJ", owner: "Ana Silva", status: "approved", applied: "Jan 28, 2026", license: "PL-2023-77123", state: "NJ", exp: 9, rating: 4.6, jobs: 24, acceptance: "82%", avgResponse: "11 min" },
  { id: 1, name: "Mike's Emergency Plumbing", owner: "Mike Johnson", status: "approved", applied: "Jun 15, 2024", license: "PL-2024-12345", state: "NJ", exp: 12, rating: 4.9, jobs: 342, acceptance: "94%", avgResponse: "8 min" },
  { id: 3, name: "RapidDrain Solutions", owner: "Chris Lee", status: "approved", applied: "Aug 2, 2024", license: "PL-2023-11111", state: "NJ", exp: 5, rating: 4.8, jobs: 156, acceptance: "88%", avgResponse: "5 min" },
  { id: 2, name: "FlowFix Pro Services", owner: "Derek Brown", status: "suspended", applied: "Jul 1, 2024", license: "PL-2022-67890", state: "NJ", exp: 8, rating: 4.7, jobs: 218, acceptance: "71%", avgResponse: "12 min" },
];

const ADMIN_REVENUE = {
  daily: [
    { date: "Feb 8", jobs: 18, revenue: 450, completed: 16, cancelled: 2 },
    { date: "Feb 9", jobs: 22, revenue: 550, completed: 20, cancelled: 2 },
    { date: "Feb 10", jobs: 15, revenue: 375, completed: 14, cancelled: 1 },
    { date: "Feb 11", jobs: 28, revenue: 700, completed: 26, cancelled: 2 },
    { date: "Feb 12", jobs: 24, revenue: 600, completed: 22, cancelled: 2 },
    { date: "Feb 13", jobs: 31, revenue: 775, completed: 29, cancelled: 2 },
    { date: "Feb 14", jobs: 12, revenue: 300, completed: 10, cancelled: 2 },
  ],
  funnel: { submitted: 312, notified: 298, accepted: 247, completed: 231 },
  totals: { week: "$3,750", month: "$14,825", allTime: "$142,680", plumbers: 47, markets: 3 },
};

// ============================================================
// DESIGN SYSTEM — Phase 4
// ============================================================

// 4.3 Semantic Color Tokens
const T = {
  // Surfaces
  black: "#000000",
  dark: "#0D0D0D",
  darkGray: "#1A1A1A",
  midDark: "#2D2D2D",
  white: "#FFFFFF",
  offWhite: "#F6F6F6",
  surface: "#FFFFFF",
  surfaceMuted: "#F6F6F6",
  surfaceHover: "#F0F0F0",
  // Borders
  border: "#E0E0E0",
  borderLight: "#EBEBEB",
  borderDark: "#333333",
  borderFocus: "#000000",
  // Text
  text: "#0D0D0D",
  textSecondary: "#6B6B6B",
  textMuted: "#999999",
  textOnDark: "#FFFFFF",
  textOnDarkMuted: "rgba(255,255,255,0.55)",
  // Accent
  accent: "#276EF1",
  accentHover: "#1B5CD4",
  accentLight: "#EBF1FE",
  // Semantic
  success: "#05944F",
  successLight: "#E6F4ED",
  error: "#E74C3C",
  errorLight: "#FDEEEE",
  warning: "#F39C12",
  warningLight: "#FFF3E0",
  warningDark: "#E65100",
  // Aliases (backwards compat)
  get lightGray() { return this.borderLight; },
  get offWhite() { return this.surfaceMuted; },
  get green() { return this.success; },
  get greenLight() { return this.successLight; },
  get red() { return this.error; },
  get redLight() { return this.errorLight; },
};

// 4.2 Typography Scale
const TYPE = {
  display: { fontFamily: "'Source Serif 4', Georgia, serif", fontWeight: 700, letterSpacing: "-0.5px" },
  h1: { fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, letterSpacing: "-0.3px" },
  h2: { fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 700 },
  h3: { fontFamily: "'DM Sans', sans-serif", fontSize: 18, fontWeight: 700 },
  body: { fontFamily: "'DM Sans', sans-serif", fontSize: 15 },
  bodySmall: { fontFamily: "'DM Sans', sans-serif", fontSize: 14 },
  caption: { fontFamily: "'DM Sans', sans-serif", fontSize: 13 },
  label: { fontFamily: "'DM Sans', sans-serif", fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px" },
  micro: { fontFamily: "'DM Sans', sans-serif", fontSize: 10 },
};

// Spacing scale (4px base)
const SP = { xs: 4, sm: 8, md: 12, lg: 16, xl: 20, xxl: 24, xxxl: 32, huge: 40, giant: 48 };

// Radius scale
const RAD = { sm: 6, md: 8, lg: 10, xl: 12, xxl: 14, pill: 999 };

// ============================================================
// COMPONENT LIBRARY — Phase 4.1
// ============================================================

// Badge — status, urgency, info
const Badge = ({ children, color = T.accent, textColor = "#fff", size = "sm", style = {} }) => {
  const sizes = { sm: { padding: "4px 10px", fontSize: 10 }, md: { padding: "6px 12px", fontSize: 12 } };
  const s = sizes[size] || sizes.sm;
  return (
    <span style={{
      display: "inline-block", borderRadius: RAD.sm, fontWeight: 700, letterSpacing: "0.8px",
      background: color, color: textColor, textTransform: "uppercase", ...s, ...style,
    }}>{children}</span>
  );
};

// Pulse — live indicator dot
const Pulse = ({ color = T.success, size = 8 }) => (
  <span style={{ position: "relative", display: "inline-block", width: size, height: size, marginRight: SP.sm }}>
    <span style={{ position: "absolute", inset: -3, borderRadius: "50%", background: color, opacity: 0.25, animation: "pulse 2.5s ease-in-out infinite" }} />
    <span style={{ display: "block", width: size, height: size, borderRadius: "50%", background: color }} />
  </span>
);

// Input — text field with label and error
const Input = ({ label, error, ...props }) => (
  <div style={{ marginBottom: SP.lg + 2 }}>
    {label && <label style={{ display: "block", ...TYPE.bodySmall, fontWeight: 600, color: T.text, marginBottom: SP.xs + 2 }}>{label}</label>}
    <input {...props} style={{
      width: "100%", padding: `${SP.md + 2}px ${SP.lg}px`, borderRadius: RAD.md,
      border: `2px solid ${error ? T.error : T.borderLight}`, background: T.surface,
      color: T.text, ...TYPE.body, outline: "none", transition: "border-color 0.15s",
      ...(props.style || {}),
    }}
    onFocus={(e) => { e.target.style.borderColor = error ? T.error : T.borderFocus; }}
    onBlur={(e) => { e.target.style.borderColor = error ? T.error : T.borderLight; }}
    />
    {error && <div style={{ ...TYPE.caption, color: T.error, marginTop: SP.xs }}>{ error}</div>}
  </div>
);

// Textarea
const Textarea = ({ label, rows = 3, ...props }) => (
  <div style={{ marginBottom: SP.lg + 2 }}>
    {label && <label style={{ display: "block", ...TYPE.bodySmall, fontWeight: 600, color: T.text, marginBottom: SP.xs + 2 }}>{label}</label>}
    <textarea {...props} rows={rows} style={{
      width: "100%", padding: `${SP.md + 2}px ${SP.lg}px`, borderRadius: RAD.md,
      border: `2px solid ${T.borderLight}`, background: T.surface, color: T.text,
      ...TYPE.bodySmall, resize: "none", outline: "none", transition: "border-color 0.15s",
      ...(props.style || {}),
    }}
    onFocus={(e) => { e.target.style.borderColor = T.borderFocus; }}
    onBlur={(e) => { e.target.style.borderColor = T.borderLight; }}
    />
  </div>
);

// Button — primary (black)
const BtnPrimary = ({ children, disabled, onClick, style = {} }) => (
  <button disabled={disabled} onClick={onClick} style={{
    padding: `${SP.md + 2}px ${SP.xxxl}px`, borderRadius: RAD.md, border: "none",
    background: disabled ? T.borderLight : T.black, color: disabled ? T.textMuted : T.white,
    cursor: disabled ? "default" : "pointer",
    ...TYPE.body, fontWeight: 700, transition: "background 0.15s, transform 0.1s", ...style,
  }} onMouseEnter={(e) => { if (!disabled && !style.background) e.target.style.background = T.midDark; }}
     onMouseLeave={(e) => { if (!disabled) e.target.style.background = style.background || T.black; }}>
    {children}
  </button>
);

// Button — secondary (outlined)
const BtnSecondary = ({ children, onClick, style = {} }) => (
  <button onClick={onClick} style={{
    padding: `${SP.md + 2}px ${SP.xxl}px`, borderRadius: RAD.md, border: `2px solid ${T.border}`,
    background: T.surface, color: T.text, cursor: "pointer",
    ...TYPE.bodySmall, fontWeight: 600, transition: "all 0.15s", ...style,
  }} onMouseEnter={(e) => { e.target.style.borderColor = T.black; }}
     onMouseLeave={(e) => { e.target.style.borderColor = T.border; }}>
    {children}
  </button>
);

// Button — ghost (text only)
const BtnGhost = ({ children, onClick, color = T.textSecondary, style = {} }) => (
  <button onClick={onClick} style={{
    background: "none", border: "none", cursor: "pointer", padding: 0,
    ...TYPE.bodySmall, fontWeight: 600, color, ...style,
  }}>{children}</button>
);

// Button — destructive
const BtnDestructive = ({ children, onClick, style = {} }) => (
  <button onClick={onClick} style={{
    padding: `${SP.md + 2}px ${SP.xxl}px`, borderRadius: RAD.md, border: `1px solid ${T.error}40`,
    background: T.surface, color: T.error, cursor: "pointer",
    ...TYPE.bodySmall, fontWeight: 600, transition: "all 0.15s", ...style,
  }}>{children}</button>
);

// Card
const Card = ({ children, onClick, hover, padding = SP.xxl, style = {} }) => {
  const base = {
    padding, borderRadius: RAD.xxl, background: T.surface,
    border: `1px solid ${T.borderLight}`, transition: "border-color 0.15s, box-shadow 0.15s",
    ...(onClick ? { cursor: "pointer" } : {}), ...style,
  };
  return (
    <div style={base} onClick={onClick}
      onMouseEnter={hover ? (e) => { e.currentTarget.style.borderColor = T.black; e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.06)"; } : undefined}
      onMouseLeave={hover ? (e) => { e.currentTarget.style.borderColor = T.borderLight; e.currentTarget.style.boxShadow = "none"; } : undefined}>
      {children}
    </div>
  );
};

// Section Label (uppercase muted heading)
const SectionLabel = ({ children, style = {} }) => (
  <div style={{ ...TYPE.label, color: T.textMuted, marginBottom: SP.md + 2, ...style }}>{children}</div>
);

// Avatar — with initials fallback
const Avatar = ({ initials, size = 48, bg = T.black, color = T.white, radius = RAD.lg, style = {} }) => (
  <div style={{
    width: size, height: size, borderRadius: radius, background: bg,
    display: "flex", alignItems: "center", justifyContent: "center",
    fontWeight: 700, fontSize: size * 0.35, color, flexShrink: 0, ...style,
  }}>{initials}</div>
);

// Toggle Switch
const ToggleSwitch = ({ on, onToggle, size = "md" }) => {
  const s = size === "lg" ? { w: 56, h: 30, dot: 24, shift: 26 } : { w: 44, h: 24, dot: 20, shift: 20 };
  return (
    <div onClick={onToggle} style={{
      width: s.w, height: s.h, borderRadius: s.h / 2, padding: (s.h - s.dot) / 2, cursor: "pointer",
      background: on ? T.success : T.borderLight, transition: "background 0.2s", display: "flex", alignItems: "center",
    }}>
      <div style={{
        width: s.dot, height: s.dot, borderRadius: "50%", background: T.white,
        transition: "transform 0.2s", transform: on ? `translateX(${s.shift}px)` : "translateX(0)",
        boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
      }} />
    </div>
  );
};

// Toggle Row (label + desc + switch)
const ToggleRow = ({ on, onToggle, label, desc, border = true }) => (
  <div onClick={onToggle} style={{
    display: "flex", justifyContent: "space-between", alignItems: "center",
    padding: `${SP.md + 2}px 0`, cursor: "pointer",
    borderBottom: border ? `1px solid ${T.surfaceMuted}` : "none",
  }}>
    <div>
      <div style={{ ...TYPE.bodySmall, fontWeight: 600 }}>{label}</div>
      {desc && <div style={{ ...TYPE.caption, color: T.textSecondary, marginTop: 1 }}>{desc}</div>}
    </div>
    <ToggleSwitch on={on} onToggle={onToggle} />
  </div>
);

// Stepper — progress bar + labels
const Stepper = ({ steps, current }) => (
  <div style={{ marginBottom: SP.xxxl }}>
    <div style={{ display: "flex", gap: SP.xs }}>
      {steps.map((_, i) => (
        <div key={i} style={{
          flex: 1, height: 3, borderRadius: 2,
          background: i + 1 <= current ? T.black : T.borderLight,
          transition: "all 0.3s ease",
        }} />
      ))}
    </div>
    <div style={{ display: "flex", justifyContent: "space-between", marginTop: SP.sm }}>
      {steps.map((l, i) => (
        <span key={l} style={{
          ...TYPE.micro, fontSize: 12, fontWeight: i + 1 <= current ? 700 : 500,
          color: i + 1 <= current ? T.text : T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px",
        }}>{l}</span>
      ))}
    </div>
  </div>
);

// EmptyState
const EmptyState = ({ icon, title, desc, action, actionLabel }) => (
  <div style={{ textAlign: "center", padding: `${SP.giant}px ${SP.huge}px` }}>
    {icon && <div style={{ fontSize: 48, marginBottom: SP.lg }}>{icon}</div>}
    <div style={{ ...TYPE.h1, marginBottom: SP.sm }}>{title}</div>
    {desc && <div style={{ ...TYPE.body, color: T.textSecondary, lineHeight: 1.6, marginBottom: SP.xxl }}>{desc}</div>}
    {action && <BtnPrimary onClick={action}>{actionLabel}</BtnPrimary>}
  </div>
);

// Page wrapper
const Page = ({ children, maxWidth = 600, style = {} }) => (
  <div style={{ maxWidth, margin: "0 auto", padding: `${SP.xxxl}px ${SP.huge}px 60px`, ...style }}>{children}</div>
);

// Page title
const PageTitle = ({ children, sub, back, onBack }) => (
  <div style={{ marginBottom: SP.xxl }}>
    {back && <BtnGhost onClick={onBack} style={{ marginBottom: SP.xl }}>← {back}</BtnGhost>}
    <h2 style={{ ...TYPE.h1, fontSize: 28 }}>{children}</h2>
    {sub && <p style={{ ...TYPE.body, color: T.textSecondary, marginTop: SP.xs }}>{sub}</p>}
  </div>
);

// ============================================================
// MAP VIEW — Phase 6
// ============================================================
const MAP_COLORS = {
  land: "#E8E6DF", landDark: "#DDD9D0", water: "#C4D7E0",
  road: "rgba(0,0,0,0.12)", roadMajor: "rgba(0,0,0,0.18)",
  building: "rgba(0,0,0,0.06)", park: "#D4E2D4",
};

// Pseudo-random seeded by string for consistent map layouts
const seedRand = (s) => {
  let h = 0;
  for (let i = 0; i < s.length; i++) h = ((h << 5) - h + s.charCodeAt(i)) | 0;
  return () => { h = (h * 16807 + 0) % 2147483647; return (h & 0x7fffffff) / 2147483647; };
};

const MapView = ({ pins = [], route, height = 220, overlay, seed = "default", zoom = 1 }) => {
  const rand = seedRand(seed);

  // Generate deterministic roads and blocks
  const hRoads = Array.from({ length: 6 }, () => ({ y: 8 + rand() * 84, x1: rand() * 15, x2: 85 + rand() * 15, w: rand() > 0.5 ? 3 : 2, major: rand() > 0.6 }));
  const vRoads = Array.from({ length: 5 }, () => ({ x: 10 + rand() * 80, y1: rand() * 10, y2: 90 + rand() * 10, w: rand() > 0.5 ? 3 : 2, major: rand() > 0.6 }));
  const blocks = Array.from({ length: 8 }, () => ({ x: 5 + rand() * 85, y: 5 + rand() * 85, w: 3 + rand() * 8, h: 3 + rand() * 6, r: rand() > 0.7 }));
  const parks = Array.from({ length: 2 }, () => ({ cx: 15 + rand() * 70, cy: 15 + rand() * 70, r: 4 + rand() * 6 }));

  return (
    <div style={{
      height, borderRadius: RAD.xxl, overflow: "hidden", position: "relative",
      background: MAP_COLORS.land, border: `1px solid ${T.borderLight}`,
    }}>
      <svg width="100%" height="100%" style={{ position: "absolute", inset: 0 }} viewBox="0 0 100 100" preserveAspectRatio="none">
        {/* Water feature */}
        <ellipse cx="92" cy="15" rx="18" ry="20" fill={MAP_COLORS.water} opacity="0.4" />
        {/* Parks */}
        {parks.map((p, i) => <circle key={`p${i}`} cx={p.cx} cy={p.cy} r={p.r} fill={MAP_COLORS.park} opacity="0.5" />)}
        {/* Blocks / buildings */}
        {blocks.map((b, i) => <rect key={`b${i}`} x={b.x} y={b.y} width={b.w} height={b.h} rx={b.r ? 1 : 0.3} fill={MAP_COLORS.building} />)}
        {/* Roads */}
        {hRoads.map((r, i) => <line key={`h${i}`} x1={`${r.x1}%`} y1={`${r.y}%`} x2={`${r.x2}%`} y2={`${r.y}%`} stroke={r.major ? MAP_COLORS.roadMajor : MAP_COLORS.road} strokeWidth={r.w * 0.4} />)}
        {vRoads.map((r, i) => <line key={`v${i}`} x1={`${r.x}%`} y1={`${r.y1}%`} x2={`${r.x}%`} y2={`${r.y2}%`} stroke={r.major ? MAP_COLORS.roadMajor : MAP_COLORS.road} strokeWidth={r.w * 0.4} />)}
        {/* Route line */}
        {route && route.length >= 2 && (
          <polyline
            points={route.map(p => `${p.x},${p.y}`).join(" ")}
            fill="none" stroke={T.accent} strokeWidth="1" strokeDasharray="2,1.5" opacity="0.6"
          />
        )}
      </svg>

      {/* Pins */}
      {pins.map((pin, i) => (
        <div key={i} style={{
          position: "absolute", top: `${pin.y}%`, left: `${pin.x}%`,
          transform: "translate(-50%, -100%)", zIndex: 10 + i,
          animation: pin.animate ? "pingDot 3s ease infinite" : undefined,
        }}>
          <div style={{
            width: pin.size || 32, height: pin.size || 32, borderRadius: "50%",
            background: pin.color || T.accent, display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: (pin.size || 32) * 0.45, color: T.white,
            boxShadow: `0 2px 10px ${pin.color || T.accent}40`,
            border: `2px solid ${T.white}`,
          }}>{pin.icon}</div>
          {pin.label && (
            <div style={{
              fontSize: 9, fontWeight: 700, padding: "2px 6px", borderRadius: 4, marginTop: 3,
              textAlign: "center", whiteSpace: "nowrap",
              background: pin.labelBg || T.white, color: pin.labelColor || T.text,
              boxShadow: "0 1px 4px rgba(0,0,0,0.1)",
            }}>{pin.label}</div>
          )}
        </div>
      ))}

      {/* Overlay cards */}
      {overlay}
    </div>
  );
};

// Distance calculation helper (Haversine-like, returns mock for demo)
const calcDistance = (lat1, lon1, lat2, lon2) => {
  const R = 3959; // miles
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 + Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return (R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a))).toFixed(1);
};

// ============================================================
// RESPONSIVE — Phase 5
// ============================================================
function useMediaQuery(query) {
  const [matches, setMatches] = useState(() => {
    try { return window.matchMedia(query).matches; } catch { return false; }
  });
  useEffect(() => {
    const mql = window.matchMedia(query);
    const handler = (e) => setMatches(e.matches);
    mql.addEventListener("change", handler);
    return () => mql.removeEventListener("change", handler);
  }, [query]);
  return matches;
}

function useResponsive() {
  const isMobile = useMediaQuery("(max-width: 639px)");
  const isTablet = useMediaQuery("(min-width: 640px) and (max-width: 1023px)");
  const isDesktop = useMediaQuery("(min-width: 1024px)");
  return { isMobile, isTablet, isDesktop, pad: isMobile ? 20 : 40 };
}

// ============================================================
// HASH ROUTER
// ============================================================
function useHashRouter() {
  const getHash = () => window.location.hash.replace("#", "") || "/";
  const [route, setRoute] = useState(getHash);

  useEffect(() => {
    const handler = () => setRoute(getHash());
    window.addEventListener("hashchange", handler);
    return () => window.removeEventListener("hashchange", handler);
  }, []);

  const navigate = useCallback((path) => {
    window.location.hash = path;
  }, []);

  return { route, navigate };
}

// ============================================================
// MAIN APP
// ============================================================
export default function PlumbrrApp() {
  const { route, navigate } = useHashRouter();
  const R = useResponsive();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Customer state
  const [customerLoggedIn, setCustomerLoggedIn] = useState(false);
  const [customerAccount, setCustomerAccount] = useState({ name: "", email: "", phone: "", zip: "", address: "" });
  const [showCustomerAuth, setShowCustomerAuth] = useState(false); // "login" | "signup" | false
  const [customerAuthMode, setCustomerAuthMode] = useState("signup");
  const [customerAuthData, setCustomerAuthData] = useState({ name: "", email: "", phone: "", password: "" });
  const [selectedHistoryJob, setSelectedHistoryJob] = useState(null);
  const [formData, setFormData] = useState({
    name: "", phone: "", email: "", zip: "", address: "",
    issueType: "", description: "", propertyType: "residential",
    photos: [], scheduleType: "now", scheduleDate: "", scheduleTime: "",
  });
  const [showGasLeakWarning, setShowGasLeakWarning] = useState(false);
  const [submittedJob, setSubmittedJob] = useState(null);
  const [acceptedPlumber, setAcceptedPlumber] = useState(null);
  const [customerStep, setCustomerStep] = useState(1);
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [chatMessages, setChatMessages] = useState([]);
  const [chatInput, setChatInput] = useState("");
  const [showChat, setShowChat] = useState(false);
  const [postJobStep, setPostJobStep] = useState(null); // null | "rate" | "tip" | "done"
  const [postJobRating, setPostJobRating] = useState(0);
  const [postJobReview, setPostJobReview] = useState("");
  const [postJobTip, setPostJobTip] = useState(null);
  const [viewingPlumberProfile, setViewingPlumberProfile] = useState(null); // plumber id
  const [showShareJob, setShowShareJob] = useState(false);
  const [showIncidentReport, setShowIncidentReport] = useState(false);
  const [incidentText, setIncidentText] = useState("");
  const [incidentSubmitted, setIncidentSubmitted] = useState(false);

  // Plumber signup state
  const [signupStep, setSignupStep] = useState(1);
  const [signupData, setSignupData] = useState({
    businessName: "", ownerName: "", phone: "", email: "", password: "",
    zip: "", address: "", city: "", state: "",
    radius: 15, serviceTypes: [],
    licenseNumber: "", licenseState: "", insured: false, yearsExperience: "",
    cardNumber: "", cardExpiry: "", cardCvc: "", agreeTerms: false,
  });
  const [signupErrors, setSignupErrors] = useState({});
  const [signupComplete, setSignupComplete] = useState(false);

  // Plumber dashboard state
  const [selectedPlumberJob, setSelectedPlumberJob] = useState(null);
  const [plumberAcceptedJob, setPlumberAcceptedJob] = useState(null);
  const [showDeclineConfirm, setShowDeclineConfirm] = useState(false);
  const [plumberJobStatus, setPlumberJobStatus] = useState("Accepted"); // Accepted | En Route | Arrived | Completed
  const [onSiteTimer, setOnSiteTimer] = useState(0);
  const [dashboardTab, setDashboardTab] = useState("jobs"); // jobs | earnings
  const [plumberOnline, setPlumberOnline] = useState(true);
  const [plumberProfile, setPlumberProfile] = useState({
    businessName: "Mike's Emergency Plumbing",
    ownerName: "Mike Johnson",
    phone: "(555) 987-6543",
    email: "mike@plumbing.com",
    zip: "07060",
    radius: 15,
    serviceTypes: ["emergency", "drain", "water_heater", "sewer"],
    licenseNumber: "PL-2024-12345",
    licenseState: "New Jersey",
    yearsExperience: "12",
    insured: true,
    notifyPush: true,
    notifySms: true,
    notifyEmail: false,
  });

  // Animation
  const [animateIn, setAnimateIn] = useState(false);
  useEffect(() => {
    setAnimateIn(false);
    const t = setTimeout(() => setAnimateIn(true), 50);
    return () => clearTimeout(t);
  }, [route, customerStep, signupStep]);

  // Timer for submitted view
  useEffect(() => {
    if (route !== "/tracking") return;
    const interval = setInterval(() => setTimeElapsed((t) => t + 1), 1000);
    return () => clearInterval(interval);
  }, [route]);

  useEffect(() => {
    if (route !== "/tracking") return;
    const timeout = setTimeout(() => setAcceptedPlumber(MOCK_PLUMBERS[2]), 8000);
    return () => clearTimeout(timeout);
  }, [route]);

  // Close mobile menu on route change
  useEffect(() => { setMobileMenuOpen(false); }, [route]);

  // On-site timer (runs when status is "Arrived")
  useEffect(() => {
    if (plumberJobStatus !== "Arrived") return;
    const interval = setInterval(() => setOnSiteTimer(t => t + 1), 1000);
    return () => clearInterval(interval);
  }, [plumberJobStatus]);

  const PLUMBER_STATUS_FLOW = ["Accepted", "En Route", "Arrived", "Completed"];

  const advancePlumberStatus = () => {
    const idx = PLUMBER_STATUS_FLOW.indexOf(plumberJobStatus);
    if (idx < PLUMBER_STATUS_FLOW.length - 1) {
      const next = PLUMBER_STATUS_FLOW[idx + 1];
      if (next === "Arrived") setOnSiteTimer(0);
      if (next === "Completed") {
        setPlumberAcceptedJob(null);
        setSelectedPlumberJob(null);
        setPlumberJobStatus("Accepted");
      } else {
        setPlumberJobStatus(next);
      }
    }
  };

  const handleCustomerSubmit = () => {
    setSubmittedJob({ ...formData, timestamp: new Date(), id: "JOB-" + Math.random().toString(36).substr(2, 6).toUpperCase() });
    setTimeElapsed(0);
    setAcceptedPlumber(null);
    navigate("/tracking");
  };

  const handleCustomerLogin = () => {
    setCustomerLoggedIn(true);
    setCustomerAccount({
      name: customerAuthData.name || "Jane Smith",
      email: customerAuthData.email || "jane@email.com",
      phone: customerAuthData.phone || "(555) 123-4567",
      zip: "07060", address: "142 Elm St",
    });
    setShowCustomerAuth(false);
    navigate("/account");
  };

  const handleCustomerLogout = () => {
    setCustomerLoggedIn(false);
    setCustomerAccount({ name: "", email: "", phone: "", zip: "", address: "" });
    navigate("/");
  };

  const formatTime = (s) => `${Math.floor(s / 60)}:${(s % 60).toString().padStart(2, "0")}`;
  const selectedIssue = ISSUE_TYPES.find((i) => i.id === formData.issueType);

  // Determine nav style
  const isDarkNav = route === "/";
  const isPlumberArea = route.startsWith("/dashboard") || route.startsWith("/signup");
  const isCustomerArea = route === "/account" || route === "/account/job";

  const globalStyles = `
    @import url('https://fonts.googleapis.com/css2?family=DM+Sans:opsz,wght@9..40,400;9..40,500;9..40,600;9..40,700&family=Source+Serif+4:opsz,wght@8..60,400;8..60,600;8..60,700&display=swap');
    @keyframes pulse { 0%, 100% { transform: scale(1); opacity: 0.25; } 50% { transform: scale(2.4); opacity: 0; } }
    @keyframes slideUp { from { opacity: 0; transform: translateY(20px); } to { opacity: 1; transform: translateY(0); } }
    @keyframes fadeIn { from { opacity: 0; } to { opacity: 1; } }
    @keyframes scan { 0% { transform: rotate(0deg); } 100% { transform: rotate(360deg); } }
    @keyframes pingDot { 0%, 100% { opacity: 0.3; transform: scale(0.8); } 50% { opacity: 1; transform: scale(1.2); } }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    ::selection { background: ${T.black}; color: ${T.white}; }
    html { -webkit-text-size-adjust: 100%; }
    body { overflow-x: hidden; }
    input, textarea, button, select { font-size: 16px; }
    @media (max-width: 639px) {
      input, textarea { font-size: 16px !important; }
    }
  `;

  // ============================================================
  // NAVIGATION
  // ============================================================
  const Nav = () => (
    <nav style={{
      position: "sticky", top: 0, zIndex: 100,
      display: "flex", justifyContent: "space-between", alignItems: "center",
      padding: `14px ${R.pad}px`,
      background: isDarkNav ? T.dark : T.white,
      borderBottom: isDarkNav ? "none" : `1px solid ${T.lightGray}`,
      transition: "background 0.2s",
    }}>
      {/* Logo */}
      <div onClick={() => navigate("/")} style={{ display: "flex", alignItems: "center", gap: 10, cursor: "pointer" }}>
        <div style={{
          width: 32, height: 32, borderRadius: 6,
          background: isDarkNav ? T.white : T.black,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
        }}>🔧</div>
        <span style={{
          fontFamily: "'Source Serif 4', Georgia, serif", fontWeight: 700, fontSize: 20,
          color: isDarkNav ? T.white : T.black,
        }}>plumbrr</span>
      </div>

      {/* Desktop links */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        {/* Context indicator */}
        {(route.startsWith("/dashboard") || route === "/tracking") && !R.isMobile && (
          <div style={{ display: "flex", alignItems: "center", gap: 8, marginRight: 16 }}>
            <Pulse color={route.startsWith("/dashboard") ? (plumberOnline ? T.green : T.textMuted) : T.green} />
            <span style={{ fontSize: 13, color: isDarkNav ? T.textOnDarkMuted : T.textMuted }}>
              {route.startsWith("/dashboard") ? (plumberOnline ? `Online · ${plumberProfile.radius}mi` : "Offline") : "12 plumbers near you"}
            </span>
          </div>
        )}

        {!R.isMobile && (
          <>
            <NavLink label="Get Help" to="/request" light={isDarkNav} navigate={navigate} active={route === "/request" || route === "/tracking"} />
            <NavLink label="For Plumbers" to="/signup" light={isDarkNav} navigate={navigate} active={route.startsWith("/signup") || route === "/dashboard"} />
          </>
        )}

        {customerLoggedIn && !R.isMobile ? (
          <div onClick={() => navigate("/account")} style={{
            width: 34, height: 34, borderRadius: 8, marginLeft: 4,
            background: isDarkNav ? T.white : T.black,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 700, fontSize: 13, color: isDarkNav ? T.black : T.white, cursor: "pointer",
            border: route.startsWith("/account") ? `2px solid ${T.accent}` : "none",
          }}>{customerAccount.name.charAt(0) || "J"}</div>
        ) : !R.isMobile && !customerLoggedIn ? (
          <button onClick={() => { setShowCustomerAuth(true); setCustomerAuthMode("login"); }} style={{
            padding: "9px 18px", borderRadius: 8, border: "none", cursor: "pointer", marginLeft: 4,
            fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
            background: "transparent",
            color: isDarkNav ? "rgba(255,255,255,0.7)" : T.textSecondary,
          }}>Log In</button>
        ) : null}

        {route === "/dashboard" && !R.isMobile && (
          <div style={{
            width: 34, height: 34, borderRadius: 8, background: T.black, marginLeft: 8,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontWeight: 700, fontSize: 13, color: T.white, cursor: "pointer",
          }}>MP</div>
        )}

        {/* Mobile hamburger */}
        {R.isMobile && (
          <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} style={{
            background: "none", border: "none", cursor: "pointer",
            color: isDarkNav ? T.white : T.black, fontSize: 24, padding: 4,
          }}>{mobileMenuOpen ? "✕" : "☰"}</button>
        )}
      </div>

      {/* Mobile dropdown menu */}
      {R.isMobile && mobileMenuOpen && (
        <div style={{
          position: "absolute", top: "100%", left: 0, right: 0, zIndex: 99,
          background: T.white, borderBottom: `1px solid ${T.lightGray}`,
          padding: "8px 0", animation: "slideUp 0.2s ease",
          boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        }}>
          {[
            { label: "🚨 Get Help", to: "/request" },
            { label: "🔧 For Plumbers", to: "/signup" },
            { label: "📋 Dashboard", to: "/dashboard" },
            ...(customerLoggedIn ? [{ label: "👤 My Account", to: "/account" }] : []),
          ].map((item) => (
            <button key={item.to} onClick={() => { navigate(item.to); setMobileMenuOpen(false); }} style={{
              display: "block", width: "100%", padding: "14px 24px", background: "none",
              border: "none", cursor: "pointer", textAlign: "left",
              fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 600,
              color: route === item.to ? T.black : T.textSecondary,
              borderLeft: route === item.to ? `3px solid ${T.black}` : "3px solid transparent",
            }}>{item.label}</button>
          ))}
          {!customerLoggedIn && (
            <button onClick={() => { setShowCustomerAuth(true); setCustomerAuthMode("login"); setMobileMenuOpen(false); }} style={{
              display: "block", width: "100%", padding: "14px 24px", background: "none",
              border: "none", cursor: "pointer", textAlign: "left",
              fontFamily: "'DM Sans', sans-serif", fontSize: 16, fontWeight: 600, color: T.accent,
            }}>Log In</button>
          )}
        </div>
      )}
    </nav>
  );

  const NavLink = ({ label, to, light, active, navigate: nav }) => (
    <button onClick={() => nav(to)} style={{
      padding: "9px 18px", borderRadius: 8, border: "none", cursor: "pointer",
      fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
      transition: "all 0.15s",
      background: active ? (light ? T.white : T.black) : "transparent",
      color: active ? (light ? T.black : T.white) : (light ? "rgba(255,255,255,0.7)" : T.textSecondary),
    }} onMouseEnter={(e) => { if (!active) e.target.style.background = light ? "rgba(255,255,255,0.1)" : T.offWhite; }}
       onMouseLeave={(e) => { if (!active) e.target.style.background = "transparent"; }}>
      {label}
    </button>
  );

  // Plumber mobile bottom bar
  const BottomBar = () => (
    route.startsWith("/dashboard") ? (
      <div style={{
        position: "fixed", bottom: 0, left: 0, right: 0, zIndex: 100,
        background: T.white, borderTop: `1px solid ${T.lightGray}`,
        display: "flex", justifyContent: "space-around", padding: "8px 0 12px",
      }}>
        {[
          { icon: "📋", label: "Jobs", to: "/dashboard" },
          { icon: "🗺️", label: "Map", to: "/dashboard/map" },
          { icon: "💰", label: "Earnings", to: "/dashboard/earnings" },
          { icon: "⚙️", label: "Settings", to: "/dashboard/settings" },
        ].map((item) => (
          <button key={item.label} onClick={() => navigate(item.to)} style={{
            display: "flex", flexDirection: "column", alignItems: "center", gap: 2,
            background: "none", border: "none", cursor: "pointer", padding: "4px 12px",
          }}>
            <span style={{ fontSize: 20 }}>{item.icon}</span>
            <span style={{ fontSize: 10, fontWeight: 600, color: item.label === "Jobs" ? T.black : T.textMuted }}>{item.label}</span>
          </button>
        ))}
      </div>
    ) : null
  );

  // ============================================================
  // LANDING PAGE
  // ============================================================
  const LandingPage = () => (
    <div>
      {/* DARK HERO */}
      <div style={{ background: T.dark, color: T.textOnDark, paddingBottom: R.isMobile ? 48 : 80 }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto", padding: `${R.isMobile ? 36 : 60}px ${R.pad}px 0`,
          display: "flex", flexDirection: R.isMobile ? "column" : "row",
          alignItems: R.isMobile ? "flex-start" : "center",
          justifyContent: "space-between", gap: R.isMobile ? 36 : 60,
          animation: animateIn ? "slideUp 0.6s ease" : "none", opacity: animateIn ? 1 : 0,
        }}>
          <div style={{ flex: 1, maxWidth: R.isMobile ? "100%" : 560 }}>
            <h1 style={{
              fontFamily: "'Source Serif 4', Georgia, serif", fontSize: R.isMobile ? 32 : "clamp(36px, 5vw, 56px)",
              fontWeight: 700, lineHeight: 1.1, letterSpacing: "-0.5px", marginBottom: 20,
            }}>
              Plumbing emergency.<br />Help in minutes.
            </h1>
            <p style={{ fontSize: R.isMobile ? 16 : 18, color: T.textOnDarkMuted, maxWidth: 440, lineHeight: 1.7, marginBottom: R.isMobile ? 28 : 36 }}>
              Tell us the problem, enter your zip code. We notify every licensed plumber nearby. Someone accepts, you get their ETA.
            </p>
            <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
              <button onClick={() => navigate("/request")} style={{
                padding: R.isMobile ? "14px 28px" : "16px 36px", borderRadius: 8, border: "none",
                background: T.white, color: T.black, cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontSize: R.isMobile ? 15 : 16, fontWeight: 700,
                transition: "transform 0.1s", width: R.isMobile ? "100%" : "auto",
              }} onMouseEnter={(e) => { e.target.style.transform = "scale(1.02)"; }}
                 onMouseLeave={(e) => { e.target.style.transform = "scale(1)"; }}>
                Get Help Now
              </button>
              <span style={{ fontSize: 14, color: T.textOnDarkMuted }}>Free for homeowners</span>
            </div>
          </div>
          {!R.isMobile && (
            <div style={{
              display: "grid", gridTemplateColumns: "1fr 1fr", gap: 2, borderRadius: 16, overflow: "hidden",
              background: T.borderDark, flex: "0 0 320px",
            }}>
              {[
                { val: "2,400+", label: "Licensed plumbers" },
                { val: "< 9 min", label: "Avg. response" },
                { val: "4.8 ★", label: "Customer rating" },
                { val: "$0", label: "Cost to you" },
              ].map((s) => (
                <div key={s.label} style={{ background: T.darkGray, padding: "28px 24px" }}>
                  <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 26, fontWeight: 700, marginBottom: 4 }}>{s.val}</div>
                  <div style={{ fontSize: 13, color: T.textOnDarkMuted }}>{s.label}</div>
                </div>
              ))}
            </div>
          )}
        </div>
        {/* Mobile stats row */}
        {R.isMobile && (
          <div style={{
            display: "flex", gap: 2, margin: `24px ${R.pad}px 0`, borderRadius: 12, overflow: "hidden",
          }}>
            {[
              { val: "2,400+", label: "Plumbers" },
              { val: "<9 min", label: "Avg. ETA" },
              { val: "4.8★", label: "Rating" },
            ].map((s) => (
              <div key={s.label} style={{ flex: 1, background: T.darkGray, padding: "16px 12px", textAlign: "center" }}>
                <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 18, fontWeight: 700 }}>{s.val}</div>
                <div style={{ fontSize: 11, color: T.textOnDarkMuted }}>{s.label}</div>
              </div>
            ))}
          </div>
        )}
        </div>

      {/* HOW IT WORKS */}
      <div style={{ background: T.white, padding: `${R.isMobile ? 48 : 72}px ${R.pad}px` }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", animation: animateIn ? "slideUp 0.7s ease 0.2s both" : "none" }}>
          <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 12 }}>How it works</div>
          <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: R.isMobile ? 28 : 36, fontWeight: 700, marginBottom: R.isMobile ? 32 : 48, color: T.text }}>
            Three steps. That's it.
          </h2>
          <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "1fr" : "repeat(3, 1fr)", gap: R.isMobile ? 28 : 0 }}>
            {[
              { num: "01", title: "Describe your issue", desc: "Select from common emergencies or describe your own. Add your zip code and contact info.", icon: "📝" },
              { num: "02", title: "Plumbers get notified", desc: "Every licensed plumber within your radius gets an instant alert with your job details.", icon: "📡" },
              { num: "03", title: "Someone accepts", desc: "A plumber claims the job, you get their name, rating, and ETA. We charge them $25 — not you.", icon: "🤝" },
            ].map((s, i) => (
              <div key={s.num} style={{
                padding: R.isMobile ? "0" : "0 32px",
                borderLeft: !R.isMobile && i > 0 ? `1px solid ${T.lightGray}` : "none",
                borderBottom: R.isMobile && i < 2 ? `1px solid ${T.lightGray}` : "none",
                paddingBottom: R.isMobile ? 28 : 0,
              }}>
                <div style={{ fontSize: 36, marginBottom: 16 }}>{s.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: T.textMuted, letterSpacing: "1px", marginBottom: 8 }}>STEP {s.num}</div>
                <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 20, fontWeight: 700, marginBottom: 10 }}>{s.title}</div>
                <div style={{ fontSize: 15, color: T.textSecondary, lineHeight: 1.65 }}>{s.desc}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* PLUMBER CTA */}
      <div style={{ background: T.offWhite, padding: `${R.isMobile ? 36 : 60}px ${R.pad}px` }}>
        <div style={{
          maxWidth: 1100, margin: "0 auto",
          display: "flex", flexDirection: R.isMobile ? "column" : "row",
          alignItems: R.isMobile ? "stretch" : "center", justifyContent: "space-between",
          gap: R.isMobile ? 20 : 0,
          padding: R.isMobile ? "28px 24px" : "40px 48px", borderRadius: 16, background: T.black, color: T.white,
        }}>
          <div>
            <h3 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: R.isMobile ? 22 : 28, fontWeight: 700, marginBottom: 8 }}>
              Are you a plumber?
            </h3>
            <p style={{ fontSize: R.isMobile ? 14 : 16, color: T.textOnDarkMuted, lineHeight: 1.6 }}>
              Real emergency leads, sent to you instantly. $25 per accepted job. Cancel anytime.
            </p>
          </div>
          <button onClick={() => navigate("/signup")} style={{
            padding: "14px 32px", borderRadius: 8, border: "none", flexShrink: 0,
            background: T.white, color: T.black, cursor: "pointer",
            fontFamily: "'DM Sans', sans-serif", fontSize: 15, fontWeight: 700,
            width: R.isMobile ? "100%" : "auto",
          }}>Join the Network →</button>
        </div>
      </div>

      {/* Footer with admin access */}
      <div style={{ background: T.dark, padding: `${R.isMobile ? 28 : 40}px ${R.pad}px`, color: T.textOnDarkMuted }}>
        <div style={{ maxWidth: 1100, margin: "0 auto", display: "flex", justifyContent: "space-between", alignItems: R.isMobile ? "flex-start" : "center", flexDirection: R.isMobile ? "column" : "row", gap: R.isMobile ? 16 : 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <span style={{ fontSize: 14 }}>🔧</span>
            <span style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontWeight: 700, fontSize: 16, color: T.white }}>plumbrr</span>
            <span style={{ ...TYPE.caption, color: T.textOnDarkMuted, marginLeft: 8 }}>© 2026</span>
          </div>
          <div style={{ display: "flex", gap: 20 }}>
            <button onClick={() => navigate("/admin")} style={{ background: "none", border: "none", cursor: "pointer", ...TYPE.caption, color: T.textOnDarkMuted }}>Admin Dashboard</button>
            <span style={{ ...TYPE.caption, color: T.textOnDarkMuted }}>Terms</span>
            <span style={{ ...TYPE.caption, color: T.textOnDarkMuted }}>Privacy</span>
          </div>
        </div>
      </div>
    </div>
  );

  // ============================================================
  // CUSTOMER REQUEST FLOW
  // ============================================================
  const CustomerRequest = () => (
    <div style={{ maxWidth: 600, margin: "0 auto", padding: `32px ${R.pad}px 60px` }}>
      <Stepper steps={["Issue", "Location", "Contact"]} current={customerStep} />
      <div style={{ animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        {customerStep === 1 && (
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: R.isMobile ? 24 : 28, fontWeight: 700, marginBottom: 4 }}>What's the emergency?</h2>
            <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: R.isMobile ? 20 : 28 }}>Select the issue that best matches.</p>

            {/* Gas leak interstitial */}
            {showGasLeakWarning && (
              <div style={{
                padding: "20px", borderRadius: 12, background: "#FFF3E0", border: "2px solid #FF9800",
                marginBottom: 20, animation: "slideUp 0.3s ease",
              }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                  <span style={{ fontSize: 24 }}>⚠️</span>
                  <div style={{ fontSize: 16, fontWeight: 700, color: "#E65100" }}>Safety First</div>
                </div>
                <div style={{ fontSize: 14, lineHeight: 1.65, color: "#4E342E", marginBottom: 14 }}>
                  If you smell gas, take these steps <strong>immediately</strong> before requesting a plumber:
                </div>
                <div style={{ display: "flex", flexDirection: "column", gap: 8, marginBottom: 16 }}>
                  {[
                    "Do NOT turn on/off any electrical switches or appliances",
                    "Open windows and doors for ventilation",
                    "Leave the building immediately",
                    "Call 911 or your gas company from outside",
                  ].map((s, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "flex-start", gap: 10 }}>
                      <span style={{ fontSize: 13, fontWeight: 700, color: "#E65100", flexShrink: 0 }}>{i + 1}.</span>
                      <span style={{ fontSize: 14, color: "#4E342E" }}>{s}</span>
                    </div>
                  ))}
                </div>
                <div style={{ display: "flex", gap: 8 }}>
                  <BtnPrimary onClick={() => setShowGasLeakWarning(false)} style={{ flex: 1, background: "#E65100" }}>
                    I've done this — Continue
                  </BtnPrimary>
                  <a href="tel:911" style={{
                    flex: 1, padding: "14px", borderRadius: 8, border: "2px solid #E65100", background: T.white,
                    color: "#E65100", textAlign: "center", textDecoration: "none", fontWeight: 700, fontSize: 15,
                    fontFamily: "'DM Sans', sans-serif",
                  }}>Call 911</a>
                </div>
              </div>
            )}

            <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "1fr" : "repeat(2, 1fr)", gap: 8 }}>
              {ISSUE_TYPES.map((issue) => {
                const sel = formData.issueType === issue.id;
                const uc = URGENCY_COLORS[issue.urgency];
                return (
                  <div key={issue.id} onClick={() => {
                    setFormData({ ...formData, issueType: issue.id });
                    if (issue.id === "gas_leak") setShowGasLeakWarning(true);
                    else setShowGasLeakWarning(false);
                  }} style={{
                    padding: "14px 16px", borderRadius: 10, cursor: "pointer",
                    border: `2px solid ${sel ? T.black : T.lightGray}`,
                    background: sel ? T.black : T.white, color: sel ? T.white : T.text,
                    transition: "all 0.15s", display: "flex", alignItems: "center", gap: 12,
                  }}>
                    <span style={{ fontSize: 22 }}>{issue.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{issue.label}</div>
                      <div style={{ display: "flex", gap: 8, marginTop: 3, alignItems: "center" }}>
                        <Badge color={sel ? "rgba(255,255,255,0.2)" : uc.bg} textColor="#fff" style={{ fontSize: 9 }}>{issue.urgency}</Badge>
                        <span style={{ fontSize: 11, opacity: 0.6 }}>{issue.avgCost}</span>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Description */}
            <div style={{ marginTop: 20 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 6 }}>Describe the issue (optional)</label>
              <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                placeholder="e.g. Water spraying from under the kitchen sink..." rows={3}
                style={{ width: "100%", padding: "14px 16px", borderRadius: 8, border: `2px solid ${T.lightGray}`, background: T.white, color: T.text, fontSize: 14, resize: "none", outline: "none", fontFamily: "'DM Sans', sans-serif" }}
                onFocus={(e) => { e.target.style.borderColor = T.black; }} onBlur={(e) => { e.target.style.borderColor = T.lightGray; }} />
            </div>

            {/* Photo upload */}
            <div style={{ marginTop: 16 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Add photos (optional, up to 3)</label>
              <div style={{ display: "flex", gap: 8 }}>
                {formData.photos.map((_, i) => (
                  <div key={i} style={{
                    width: 80, height: 80, borderRadius: 10, background: T.offWhite, border: `1px solid ${T.lightGray}`,
                    display: "flex", alignItems: "center", justifyContent: "center", position: "relative",
                  }}>
                    <span style={{ fontSize: 28 }}>📷</span>
                    <button onClick={(e) => { e.stopPropagation(); setFormData({ ...formData, photos: formData.photos.filter((_, j) => j !== i) }); }} style={{
                      position: "absolute", top: -6, right: -6, width: 20, height: 20, borderRadius: "50%",
                      background: T.black, color: T.white, border: "none", cursor: "pointer",
                      fontSize: 11, fontWeight: 700, display: "flex", alignItems: "center", justifyContent: "center",
                    }}>×</button>
                  </div>
                ))}
                {formData.photos.length < 3 && (
                  <div onClick={() => setFormData({ ...formData, photos: [...formData.photos, `photo-${Date.now()}`] })} style={{
                    width: 80, height: 80, borderRadius: 10, border: `2px dashed ${T.border}`,
                    display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
                    cursor: "pointer", transition: "border-color 0.15s", gap: 2,
                  }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; }}
                     onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.border; }}>
                    <span style={{ fontSize: 20 }}>+</span>
                    <span style={{ fontSize: 10, color: T.textMuted }}>Add</span>
                  </div>
                )}
              </div>
            </div>

            {/* Scheduling toggle */}
            <div style={{ marginTop: 18 }}>
              <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>When do you need help?</label>
              <div style={{ display: "flex", gap: 6, marginBottom: formData.scheduleType === "later" ? 12 : 0 }}>
                {[
                  { key: "now", label: "🚨 Right now", desc: "Emergency" },
                  { key: "later", label: "📅 Schedule", desc: "Pick a time" },
                ].map((opt) => (
                  <button key={opt.key} onClick={() => setFormData({ ...formData, scheduleType: opt.key })} style={{
                    flex: 1, padding: "14px 12px", borderRadius: 8, cursor: "pointer",
                    border: `2px solid ${formData.scheduleType === opt.key ? T.black : T.lightGray}`,
                    background: formData.scheduleType === opt.key ? T.black : T.white,
                    color: formData.scheduleType === opt.key ? T.white : T.text,
                    fontWeight: 600, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.15s", textAlign: "center",
                  }}>
                    <div>{opt.label}</div>
                    <div style={{ fontSize: 11, opacity: 0.6, marginTop: 2 }}>{opt.desc}</div>
                  </button>
                ))}
              </div>
              {formData.scheduleType === "later" && (
                <div style={{ display: "flex", gap: 8, animation: "slideUp 0.25s ease" }}>
                  <div style={{ flex: 1 }}>
                    <Input label="Date" type="date" value={formData.scheduleDate}
                      onChange={(e) => setFormData({ ...formData, scheduleDate: e.target.value })} />
                  </div>
                  <div style={{ flex: 1 }}>
                    <Input label="Time" type="time" value={formData.scheduleTime}
                      onChange={(e) => setFormData({ ...formData, scheduleTime: e.target.value })} />
                  </div>
                </div>
              )}
            </div>

            <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 20 }}>
              <BtnPrimary disabled={!formData.issueType || (showGasLeakWarning && formData.issueType === "gas_leak")} onClick={() => setCustomerStep(2)}>Next →</BtnPrimary>
            </div>
          </div>
        )}
        {customerStep === 2 && (
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Where are you?</h2>
            <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28 }}>We'll find plumbers servicing your area.</p>
            <div style={{ display: "flex", gap: 8, marginBottom: 22 }}>
              {["residential", "commercial"].map((t) => (
                <button key={t} onClick={() => setFormData({ ...formData, propertyType: t })} style={{
                  flex: 1, padding: "13px", borderRadius: 8, cursor: "pointer",
                  border: `2px solid ${formData.propertyType === t ? T.black : T.lightGray}`,
                  background: formData.propertyType === t ? T.black : T.white,
                  color: formData.propertyType === t ? T.white : T.text,
                  fontWeight: 600, fontSize: 14, textTransform: "capitalize", fontFamily: "'DM Sans', sans-serif",
                }}>{t === "residential" ? "🏠" : "🏢"} {t}</button>
              ))}
            </div>
            <Input label="ZIP Code" placeholder="e.g. 07060" maxLength={5} value={formData.zip} onChange={(e) => setFormData({ ...formData, zip: e.target.value })} />
            <Input label="Street Address" placeholder="123 Main St, Apt 4B" value={formData.address} onChange={(e) => setFormData({ ...formData, address: e.target.value })} />
            {formData.zip.length === 5 && (
              <div style={{ padding: "12px 16px", borderRadius: 8, background: T.greenLight, display: "flex", alignItems: "center", gap: 10, animation: "slideUp 0.25s ease" }}>
                <span style={{ color: T.green, fontWeight: 700 }}>✓</span>
                <span style={{ fontSize: 14 }}><strong>3 plumbers</strong> available in your area</span>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
              <BtnSecondary onClick={() => setCustomerStep(1)}>← Back</BtnSecondary>
              <BtnPrimary disabled={!formData.zip || !formData.address} onClick={() => setCustomerStep(3)}>Next →</BtnPrimary>
            </div>
          </div>
        )}
        {customerStep === 3 && (
          <div>
            <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>How do we reach you?</h2>
            <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28 }}>Your plumber contacts you directly once they accept.</p>
            <Input label="Full Name" placeholder="Jane Smith" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} />
            <Input label="Phone Number" placeholder="(555) 123-4567" type="tel" value={formData.phone} onChange={(e) => setFormData({ ...formData, phone: e.target.value })} />
            <Input label="Email (optional)" placeholder="jane@email.com" type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} />
            {selectedIssue && (
              <div style={{ marginTop: 4, padding: "20px", borderRadius: 10, background: T.white, border: `1px solid ${T.lightGray}` }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14, fontWeight: 700 }}>Summary</div>
                {[["Issue", `${selectedIssue.icon} ${selectedIssue.label}`], ["Location", formData.zip], ["Est. Cost", selectedIssue.avgCost], ...(formData.photos.length > 0 ? [["Photos", `${formData.photos.length} attached`]] : []), ...(formData.scheduleType === "later" ? [["Scheduled", `${formData.scheduleDate} at ${formData.scheduleTime}`]] : [["Timing", "🚨 ASAP"]])].map(([l, v]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, color: T.textSecondary }}>{l}</span>
                    <span style={{ fontSize: 14, fontWeight: 700 }}>{v}</span>
                  </div>
                ))}
                <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 6, background: T.offWhite, fontSize: 13, color: T.textSecondary }}>
                  No charge to you. The plumber pays a $25 finder's fee on acceptance.
                </div>
              </div>
            )}
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
              <BtnSecondary onClick={() => setCustomerStep(2)}>← Back</BtnSecondary>
              <BtnPrimary disabled={!formData.name || !formData.phone} onClick={handleCustomerSubmit}>Send Alert →</BtnPrimary>
            </div>
          </div>
        )}
      </div>
    </div>
  );

  // ============================================================
  // TRACKING PAGE (3.2 + 3.3)
  // ============================================================
  const sendChat = () => {
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { from: "customer", text: chatInput, time: new Date() }]);
    setChatInput("");
    // Simulate plumber reply
    setTimeout(() => {
      setChatMessages(prev => [...prev, { from: "plumber", text: "Got it, I'll be there soon!", time: new Date() }]);
    }, 2500);
  };

  const TrackingPage = () => {
    // Post-job flow
    if (postJobStep) {
      return (
        <div style={{ maxWidth: 480, margin: "0 auto", padding: `48px ${R.pad}px`, textAlign: "center", animation: "slideUp 0.4s ease" }}>
          {postJobStep === "rate" && (
            <div>
              <div style={{ fontSize: 48, marginBottom: 12 }}>⭐</div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 6 }}>How was your experience?</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 24 }}>Rate {acceptedPlumber?.name}</p>
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 24 }}>
                {[1, 2, 3, 4, 5].map((star) => (
                  <button key={star} onClick={() => setPostJobRating(star)} style={{
                    width: 52, height: 52, borderRadius: 12, border: "none", cursor: "pointer",
                    background: postJobRating >= star ? "#FFC107" : T.offWhite,
                    fontSize: 24, transition: "all 0.15s",
                    transform: postJobRating >= star ? "scale(1.1)" : "scale(1)",
                  }}>⭐</button>
                ))}
              </div>
              <textarea value={postJobReview} onChange={(e) => setPostJobReview(e.target.value)}
                placeholder="Tell us more (optional)..." rows={3}
                style={{
                  width: "100%", padding: "14px 16px", borderRadius: 8, border: `2px solid ${T.lightGray}`,
                  background: T.white, color: T.text, fontSize: 14, resize: "none", outline: "none",
                  fontFamily: "'DM Sans', sans-serif", marginBottom: 20,
                }} />
              <BtnPrimary disabled={!postJobRating} onClick={() => setPostJobStep("tip")} style={{ width: "100%" }}>
                Next →
              </BtnPrimary>
            </div>
          )}
          {postJobStep === "tip" && (
            <div>
              <div style={{ fontSize: 48, marginBottom: 12 }}>💰</div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 6 }}>Add a tip?</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 24 }}>100% goes to the plumber. Totally optional.</p>
              <div style={{ display: "flex", justifyContent: "center", gap: 8, marginBottom: 24 }}>
                {[
                  { val: null, label: "No tip" },
                  { val: 5, label: "$5" },
                  { val: 10, label: "$10" },
                  { val: 20, label: "$20" },
                  { val: "custom", label: "Other" },
                ].map((opt) => (
                  <button key={opt.label} onClick={() => setPostJobTip(opt.val)} style={{
                    padding: "14px 18px", borderRadius: 8, cursor: "pointer",
                    border: `2px solid ${postJobTip === opt.val ? T.black : T.lightGray}`,
                    background: postJobTip === opt.val ? T.black : T.white,
                    color: postJobTip === opt.val ? T.white : T.text,
                    fontWeight: 700, fontSize: 15, fontFamily: "'DM Sans', sans-serif",
                    transition: "all 0.15s",
                  }}>{opt.label}</button>
                ))}
              </div>
              <BtnPrimary onClick={() => setPostJobStep("done")} style={{ width: "100%" }}>
                {postJobTip && postJobTip !== null ? "Submit with Tip" : "Skip & Finish"}
              </BtnPrimary>
            </div>
          )}
          {postJobStep === "done" && (
            <div>
              <div style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 18px", background: T.green, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, color: "#fff" }}>✓</div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 8 }}>All done!</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, lineHeight: 1.7, marginBottom: 20 }}>
                Thanks for your {postJobRating}-star review{postJobTip ? ` and $${postJobTip} tip` : ""}. Your receipt has been sent to your email.
              </p>

              {/* Receipt card */}
              <div style={{ padding: "20px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`, textAlign: "left", marginBottom: 20 }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 12, fontWeight: 700 }}>Receipt</div>
                {[
                  ["Service", `${selectedIssue?.icon} ${selectedIssue?.label}`],
                  ["Plumber", acceptedPlumber?.name],
                  ["Your Rating", "⭐".repeat(postJobRating)],
                  ...(postJobTip ? [["Tip", `$${postJobTip}`]] : []),
                  ["Plumbrr fee", "$0.00 (free for you)"],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, color: T.textSecondary }}>{l}</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <BtnPrimary onClick={() => {
                  setPostJobStep(null); setPostJobRating(0); setPostJobReview(""); setPostJobTip(null);
                  setAcceptedPlumber(null); setSubmittedJob(null); setChatMessages([]);
                  setFormData({ ...formData, issueType: formData.issueType });
                  setCustomerStep(1); navigate("/request");
                }} style={{ flex: 1 }}>Request Again</BtnPrimary>
                <BtnSecondary onClick={() => {
                  setPostJobStep(null); setPostJobRating(0); setPostJobReview(""); setPostJobTip(null);
                  setAcceptedPlumber(null); setSubmittedJob(null); setChatMessages([]);
                  navigate("/"); setCustomerStep(1);
                }} style={{ flex: 1 }}>Home</BtnSecondary>
              </div>
            </div>
          )}
        </div>
      );
    }

    return (
      <div style={{ maxWidth: 540, margin: "0 auto", padding: `32px ${R.pad}px`, textAlign: "center" }}>
        {!acceptedPlumber ? (
          <div style={{ animation: "slideUp 0.4s ease" }}>
            <div style={{ position: "relative", width: 140, height: 140, margin: "0 auto 28px" }}>
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", border: `2px solid ${T.lightGray}` }} />
              <div style={{ position: "absolute", inset: 20, borderRadius: "50%", border: `1px solid ${T.lightGray}` }} />
              <div style={{ position: "absolute", inset: 40, borderRadius: "50%", border: `1px solid ${T.lightGray}` }} />
              <div style={{ position: "absolute", inset: 0, borderRadius: "50%", background: "conic-gradient(from 0deg, transparent, rgba(0,0,0,0.06), transparent)", animation: "scan 3s linear infinite" }} />
              {MOCK_PLUMBERS.map((p, i) => (
                <div key={p.id} style={{ position: "absolute", top: [28, 48, 90][i], left: [100, 20, 108][i], width: 8, height: 8, borderRadius: "50%", background: T.black, animation: `pingDot 2s ease ${i * 0.5}s infinite` }} />
              ))}
              <div style={{ position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)", width: 12, height: 12, borderRadius: "50%", background: T.accent }} />
            </div>
            <Badge color={T.black} textColor={T.white} style={{ marginBottom: 16, display: "inline-block" }}>Searching</Badge>
            <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Alert sent</h2>
            <p style={{ fontSize: 15, color: T.textSecondary, lineHeight: 1.7, marginBottom: 28 }}>
              Notified <strong style={{ color: T.text }}>3 plumbers</strong> within 15 miles of {formData.zip}.
            </p>
            <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 44, fontWeight: 700, color: T.text, marginBottom: 4 }}>{formatTime(timeElapsed)}</div>
            <div style={{ fontSize: 12, color: T.textMuted, textTransform: "uppercase", letterSpacing: "1.5px", fontWeight: 600 }}>Elapsed</div>
            <div style={{ marginTop: 28, padding: "18px 20px", borderRadius: 10, background: T.white, border: `1px solid ${T.lightGray}`, textAlign: "left" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
                <span style={{ fontSize: 12, color: T.textMuted, fontWeight: 600 }}>{submittedJob?.id}</span>
                <Pulse color={T.accent} />
              </div>
              <div style={{ fontSize: 16, fontWeight: 700, marginBottom: 2 }}>{selectedIssue?.icon} {selectedIssue?.label}</div>
              <div style={{ fontSize: 14, color: T.textSecondary }}>{formData.address} · {formData.zip}</div>
            </div>
          </div>
        ) : (
          <div style={{ animation: "slideUp 0.4s ease", textAlign: "left" }}>
            {/* Live map */}
            <div style={{ marginBottom: 14 }}>
              <MapView
                height={R.isMobile ? 180 : 220}
                seed={formData.zip || "tracking"}
                pins={[
                  { x: 62, y: 52, icon: "📍", color: T.accent, label: "You", size: 30 },
                  { x: 28, y: 36, icon: "🔧", color: T.black, label: acceptedPlumber.photo, labelBg: T.black, labelColor: T.white, size: 30, animate: true },
                ]}
                route={[{ x: 28, y: 34 }, { x: 40, y: 38 }, { x: 52, y: 42 }, { x: 62, y: 48 }]}
                overlay={
                  <div style={{ position: "absolute", top: 12, right: 12, padding: "8px 14px", borderRadius: 8, background: T.white, boxShadow: "0 2px 8px rgba(0,0,0,0.08)", zIndex: 20 }}>
                    <div style={{ fontSize: 11, color: T.textMuted, fontWeight: 600 }}>ETA</div>
                    <div style={{ fontSize: 20, fontWeight: 700, color: T.green }}>~12 min</div>
                  </div>
                }
              />
            </div>

            {/* Plumber profile card */}
            <div style={{ padding: "20px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 14 }}>
                <div onClick={() => { setViewingPlumberProfile(acceptedPlumber.id); navigate("/plumber/profile"); }} style={{ width: 52, height: 52, borderRadius: 12, background: T.black, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 17, color: T.white, cursor: "pointer" }}>{acceptedPlumber.photo}</div>
                <div style={{ flex: 1 }}>
                  <div onClick={() => { setViewingPlumberProfile(acceptedPlumber.id); navigate("/plumber/profile"); }} style={{ fontSize: 17, fontWeight: 700, cursor: "pointer", textDecoration: "underline", textDecorationColor: T.borderLight, textUnderlineOffset: 3 }}>{acceptedPlumber.name}</div>
                  <div style={{ fontSize: 13, color: T.textSecondary }}>⭐ {acceptedPlumber.rating} · {acceptedPlumber.jobs} jobs · {acceptedPlumber.responseTime} avg</div>
                </div>
              </div>
              {/* Verified badges */}
              <div style={{ display: "flex", gap: 4, marginBottom: 12, flexWrap: "wrap" }}>
                {(PLUMBER_PROFILES[acceptedPlumber.id]?.badges || []).map(b => (
                  <span key={b} style={{ padding: "3px 8px", borderRadius: 4, background: T.successLight, color: T.success, fontSize: 11, fontWeight: 600 }}>✓ {b}</span>
                ))}
              </div>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 8, marginBottom: 14 }}>
                {[
                  { label: "License", val: "Verified ✓", color: T.green },
                  { label: "Insured", val: "Yes ✓", color: T.green },
                  { label: "Experience", val: `${PLUMBER_PROFILES[acceptedPlumber.id]?.yearsExp || 12} years`, color: T.text },
                ].map(s => (
                  <div key={s.label} style={{ padding: "10px", borderRadius: 8, background: T.offWhite, textAlign: "center" }}>
                    <div style={{ fontSize: 10, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px", fontWeight: 700 }}>{s.label}</div>
                    <div style={{ fontSize: 13, fontWeight: 700, color: s.color, marginTop: 2 }}>{s.val}</div>
                  </div>
                ))}
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <a href="tel:5559876543" style={{
                  flex: 1, padding: "12px", borderRadius: 8, background: T.black, color: T.white,
                  textAlign: "center", textDecoration: "none", fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                }}>📞 Call</a>
                <button onClick={() => setShowChat(!showChat)} style={{
                  flex: 1, padding: "12px", borderRadius: 8, border: `2px solid ${showChat ? T.accent : T.border}`,
                  background: showChat ? T.accentLight : T.white, color: showChat ? T.accent : T.text,
                  cursor: "pointer", fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                }}>💬 Message{chatMessages.length > 0 ? ` (${chatMessages.length})` : ""}</button>
              </div>
            </div>

            {/* In-app chat */}
            {showChat && (
              <div style={{
                borderRadius: 12, border: `1px solid ${T.lightGray}`, background: T.white, marginBottom: 12,
                overflow: "hidden", animation: "slideUp 0.25s ease",
              }}>
                <div style={{ padding: "12px 16px", background: T.offWhite, borderBottom: `1px solid ${T.lightGray}`, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                  <span style={{ fontSize: 13, fontWeight: 700 }}>Chat with {acceptedPlumber.name.split(" ")[0].split("'")[0]}</span>
                  <button onClick={() => setShowChat(false)} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 16, color: T.textMuted }}>×</button>
                </div>
                <div style={{ padding: "12px 16px", maxHeight: 200, overflowY: "auto" }}>
                  {chatMessages.length === 0 && (
                    <div style={{ textAlign: "center", padding: "20px 0", fontSize: 13, color: T.textMuted }}>Send a message to your plumber</div>
                  )}
                  {chatMessages.map((msg, i) => (
                    <div key={i} style={{ display: "flex", justifyContent: msg.from === "customer" ? "flex-end" : "flex-start", marginBottom: 8 }}>
                      <div style={{
                        maxWidth: "75%", padding: "10px 14px", borderRadius: 12,
                        background: msg.from === "customer" ? T.black : T.offWhite,
                        color: msg.from === "customer" ? T.white : T.text,
                        fontSize: 14, lineHeight: 1.5,
                        borderBottomRightRadius: msg.from === "customer" ? 4 : 12,
                        borderBottomLeftRadius: msg.from === "plumber" ? 4 : 12,
                      }}>{msg.text}</div>
                    </div>
                  ))}
                </div>
                <div style={{ padding: "10px 12px", borderTop: `1px solid ${T.lightGray}`, display: "flex", gap: 8 }}>
                  <input value={chatInput} onChange={(e) => setChatInput(e.target.value)}
                    onKeyDown={(e) => { if (e.key === "Enter") sendChat(); }}
                    placeholder="Type a message..." style={{
                      flex: 1, padding: "10px 14px", borderRadius: 8, border: `1px solid ${T.lightGray}`,
                      fontSize: 14, outline: "none", fontFamily: "'DM Sans', sans-serif",
                    }} />
                  <button onClick={sendChat} style={{
                    padding: "10px 16px", borderRadius: 8, border: "none", background: T.black,
                    color: T.white, cursor: "pointer", fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                  }}>Send</button>
                </div>
              </div>
            )}

            {/* Job info */}
            <div style={{ padding: "16px 18px", borderRadius: 10, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 20 }}>{selectedIssue?.icon}</span>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{selectedIssue?.label}</div>
                    <div style={{ fontSize: 13, color: T.textSecondary }}>{submittedJob?.id} · {formData.address}</div>
                  </div>
                </div>
                <Badge color={T.green}>En Route</Badge>
              </div>
            </div>

            {/* Safety actions — Phase 7.3 */}
            <div style={{
              display: "flex", gap: 6, marginBottom: 12, flexWrap: "wrap",
            }}>
              <button onClick={() => setShowShareJob(true)} style={{
                flex: 1, padding: "10px 12px", borderRadius: 8, border: `1px solid ${T.borderLight}`,
                background: T.white, cursor: "pointer", fontSize: 13, fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                color: T.textSecondary, transition: "border-color 0.15s", minWidth: R.isMobile ? "45%" : "auto",
              }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; }}
                 onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.borderLight; }}>
                📤 Share Job
              </button>
              <button onClick={() => setShowIncidentReport(true)} style={{
                flex: 1, padding: "10px 12px", borderRadius: 8, border: `1px solid ${T.borderLight}`,
                background: T.white, cursor: "pointer", fontSize: 13, fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                color: T.textSecondary, transition: "border-color 0.15s", minWidth: R.isMobile ? "45%" : "auto",
              }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.error; }}
                 onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.borderLight; }}>
                ⚠️ Report
              </button>
              <button onClick={() => {
                if (window.confirm("Cancel this job? The plumber will be notified.")) {
                  setAcceptedPlumber(null); setSubmittedJob(null); setChatMessages([]);
                  setCustomerStep(1); navigate("/");
                }
              }} style={{
                flex: 1, padding: "10px 12px", borderRadius: 8, border: `1px solid ${T.error}30`,
                background: T.errorLight, cursor: "pointer", fontSize: 13, fontWeight: 600,
                fontFamily: "'DM Sans', sans-serif", display: "flex", alignItems: "center", justifyContent: "center", gap: 6,
                color: T.error, minWidth: R.isMobile ? "100%" : "auto",
              }}>
                ✕ Cancel Job
              </button>
            </div>

            {/* Mark complete (simulated plumber arrival) */}
            <BtnPrimary onClick={() => setPostJobStep("rate")} style={{ width: "100%" }}>
              🏁 Simulate Job Complete → Rate & Review
            </BtnPrimary>
          </div>
        )}
      </div>
    );
  };

  // ============================================================
  // PLUMBER SIGNUP FLOW
  // ============================================================
  const validateSignupStep = (step) => {
    const e = {};
    if (step === 1) {
      if (!signupData.businessName.trim()) e.businessName = "Required";
      if (!signupData.ownerName.trim()) e.ownerName = "Required";
      if (!signupData.phone.trim()) e.phone = "Required";
      if (!signupData.email.trim()) e.email = "Required";
      if (!signupData.password || signupData.password.length < 8) e.password = "Minimum 8 characters";
    }
    if (step === 2) {
      if (!signupData.zip.trim()) e.zip = "Required";
      if (signupData.serviceTypes.length === 0) e.serviceTypes = "Select at least one";
    }
    if (step === 3) {
      if (!signupData.licenseNumber.trim()) e.licenseNumber = "Required";
      if (!signupData.licenseState.trim()) e.licenseState = "Required";
    }
    if (step === 4) {
      if (!signupData.agreeTerms) e.agreeTerms = "You must agree to continue";
    }
    setSignupErrors(e);
    return Object.keys(e).length === 0;
  };

  const handleSignupNext = () => {
    if (validateSignupStep(signupStep)) {
      if (signupStep === 4) {
        setSignupComplete(true);
      } else {
        setSignupStep(signupStep + 1);
      }
    }
  };

  const toggleServiceType = (id) => {
    setSignupData(prev => ({
      ...prev,
      serviceTypes: prev.serviceTypes.includes(id)
        ? prev.serviceTypes.filter(s => s !== id)
        : [...prev.serviceTypes, id],
    }));
  };

  const PlumberSignup = () => {
    if (signupComplete) {
      return (
        <div style={{ maxWidth: 520, margin: "0 auto", padding: "64px 40px", textAlign: "center", animation: "slideUp 0.5s ease" }}>
          <div style={{ width: 72, height: 72, borderRadius: "50%", margin: "0 auto 20px", background: T.green, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 34, color: "#fff" }}>✓</div>
          <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 30, fontWeight: 700, marginBottom: 10 }}>Application submitted</h2>
          <p style={{ fontSize: 16, color: T.textSecondary, lineHeight: 1.7, marginBottom: 12 }}>
            We're verifying your license and insurance. This usually takes 1–2 business days.
          </p>
          <div style={{ padding: "20px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`, textAlign: "left", marginTop: 24 }}>
            <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14, fontWeight: 700 }}>What happens next</div>
            {[
              { icon: "📋", title: "License verification", desc: "We confirm your plumbing license with the state board." },
              { icon: "✅", title: "Account activation", desc: "Once verified, you'll get an email to access your dashboard." },
              { icon: "📡", title: "Start receiving jobs", desc: "Toggle online and emergency jobs within your radius will appear." },
            ].map((s, i) => (
              <div key={i} style={{ display: "flex", gap: 14, marginBottom: i < 2 ? 16 : 0 }}>
                <span style={{ fontSize: 22, marginTop: 2 }}>{s.icon}</span>
                <div>
                  <div style={{ fontSize: 14, fontWeight: 700, marginBottom: 2 }}>{s.title}</div>
                  <div style={{ fontSize: 13, color: T.textSecondary, lineHeight: 1.5 }}>{s.desc}</div>
                </div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center", marginTop: 28 }}>
            <BtnPrimary onClick={() => { setSignupComplete(false); setSignupStep(1); navigate("/dashboard"); }}>Preview Dashboard →</BtnPrimary>
            <BtnSecondary onClick={() => navigate("/")}>Back to Home</BtnSecondary>
          </div>
        </div>
      );
    }

    return (
      <div style={{ maxWidth: 600, margin: "0 auto", padding: `32px ${R.pad}px 60px` }}>
        <Stepper steps={["Account", "Service Area", "Credentials", "Payment"]} current={signupStep} />

        <div style={{ animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
          {/* STEP 1: Account Info */}
          {signupStep === 1 && (
            <div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Create your account</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28 }}>Tell us about your business.</p>
              <Input label="Business Name" placeholder="Mike's Plumbing LLC" value={signupData.businessName} error={signupErrors.businessName}
                onChange={(e) => setSignupData({ ...signupData, businessName: e.target.value })} />
              <Input label="Your Name" placeholder="Mike Johnson" value={signupData.ownerName} error={signupErrors.ownerName}
                onChange={(e) => setSignupData({ ...signupData, ownerName: e.target.value })} />
              <Input label="Phone" placeholder="(555) 123-4567" type="tel" value={signupData.phone} error={signupErrors.phone}
                onChange={(e) => setSignupData({ ...signupData, phone: e.target.value })} />
              <Input label="Email" placeholder="mike@plumbing.com" type="email" value={signupData.email} error={signupErrors.email}
                onChange={(e) => setSignupData({ ...signupData, email: e.target.value })} />
              <Input label="Password" placeholder="Minimum 8 characters" type="password" value={signupData.password} error={signupErrors.password}
                onChange={(e) => setSignupData({ ...signupData, password: e.target.value })} />
              <div style={{ display: "flex", justifyContent: "flex-end", marginTop: 8 }}>
                <BtnPrimary onClick={handleSignupNext}>Next →</BtnPrimary>
              </div>
            </div>
          )}

          {/* STEP 2: Service Area */}
          {signupStep === 2 && (
            <div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Set your service area</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28 }}>Define where you're willing to take jobs.</p>

              <Input label="Base ZIP Code" placeholder="07060" maxLength={5} value={signupData.zip} error={signupErrors.zip}
                onChange={(e) => setSignupData({ ...signupData, zip: e.target.value })} />

              {/* Radius selector */}
              <div style={{ marginBottom: 24 }}>
                <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Service Radius</label>
                <div style={{ display: "flex", gap: 6 }}>
                  {RADIUS_OPTIONS.map((r) => (
                    <button key={r} onClick={() => setSignupData({ ...signupData, radius: r })} style={{
                      flex: 1, padding: "12px 0", borderRadius: 8, cursor: "pointer",
                      border: `2px solid ${signupData.radius === r ? T.black : T.lightGray}`,
                      background: signupData.radius === r ? T.black : T.white,
                      color: signupData.radius === r ? T.white : T.text,
                      fontWeight: 700, fontSize: 14, fontFamily: "'DM Sans', sans-serif",
                      transition: "all 0.15s",
                    }}>{r} mi</button>
                  ))}
                </div>
              </div>

              {/* Radius map preview */}
              {signupData.zip.length === 5 && (
                <div style={{
                  marginBottom: 24, padding: "24px", borderRadius: 12,
                  background: T.offWhite, border: `1px solid ${T.lightGray}`, textAlign: "center",
                }}>
                  <div style={{ position: "relative", width: 180, height: 180, margin: "0 auto 12px" }}>
                    {/* Concentric rings */}
                    {[1, 0.66, 0.33].map((scale, i) => (
                      <div key={i} style={{
                        position: "absolute", top: `${50 - scale * 50}%`, left: `${50 - scale * 50}%`,
                        width: `${scale * 100}%`, height: `${scale * 100}%`,
                        borderRadius: "50%", border: `1.5px ${i === 0 ? "solid" : "dashed"} ${i === 0 ? T.accent : T.border}`,
                        background: i === 0 ? "rgba(39,110,241,0.04)" : "transparent",
                      }} />
                    ))}
                    <div style={{
                      position: "absolute", top: "50%", left: "50%", transform: "translate(-50%, -50%)",
                      width: 12, height: 12, borderRadius: "50%", background: T.accent,
                      boxShadow: "0 0 0 4px rgba(39,110,241,0.2)",
                    }} />
                  </div>
                  <div style={{ fontSize: 14, fontWeight: 700 }}>
                    {signupData.radius} mile radius from {signupData.zip}
                  </div>
                  <div style={{ fontSize: 13, color: T.textSecondary, marginTop: 2 }}>
                    ~{Math.round(Math.PI * signupData.radius * signupData.radius)} sq. miles coverage
                  </div>
                </div>
              )}

              {/* Service types */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 10 }}>
                  Services you offer
                  {signupErrors.serviceTypes && <span style={{ color: T.red, fontWeight: 500, marginLeft: 8, fontSize: 12 }}>{signupErrors.serviceTypes}</span>}
                </label>
                <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
                  {SERVICE_TYPES.map((s) => {
                    const sel = signupData.serviceTypes.includes(s.id);
                    return (
                      <div key={s.id} onClick={() => toggleServiceType(s.id)} style={{
                        padding: "12px 14px", borderRadius: 8, cursor: "pointer",
                        border: `2px solid ${sel ? T.black : T.lightGray}`,
                        background: sel ? T.black : T.white, color: sel ? T.white : T.text,
                        display: "flex", alignItems: "center", gap: 10, transition: "all 0.15s",
                      }}>
                        <span style={{ fontSize: 18 }}>{s.icon}</span>
                        <span style={{ fontSize: 14, fontWeight: 600 }}>{s.label}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <BtnSecondary onClick={() => setSignupStep(1)}>← Back</BtnSecondary>
                <BtnPrimary onClick={handleSignupNext}>Next →</BtnPrimary>
              </div>
            </div>
          )}

          {/* STEP 3: Credentials */}
          {signupStep === 3 && (
            <div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Verify your credentials</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28 }}>We verify all licenses before activating accounts.</p>

              <Input label="Plumbing License Number" placeholder="e.g. PL-2024-12345" value={signupData.licenseNumber} error={signupErrors.licenseNumber}
                onChange={(e) => setSignupData({ ...signupData, licenseNumber: e.target.value })} />
              <Input label="License State" placeholder="e.g. New Jersey" value={signupData.licenseState} error={signupErrors.licenseState}
                onChange={(e) => setSignupData({ ...signupData, licenseState: e.target.value })} />
              <Input label="Years of Experience" placeholder="e.g. 12" type="number" value={signupData.yearsExperience}
                onChange={(e) => setSignupData({ ...signupData, yearsExperience: e.target.value })} />

              {/* Insurance toggle */}
              <div style={{ marginBottom: 20 }}>
                <div onClick={() => setSignupData({ ...signupData, insured: !signupData.insured })} style={{
                  padding: "16px 18px", borderRadius: 10, cursor: "pointer",
                  border: `2px solid ${signupData.insured ? T.green : T.lightGray}`,
                  background: signupData.insured ? T.greenLight : T.white,
                  display: "flex", alignItems: "center", justifyContent: "space-between",
                  transition: "all 0.15s",
                }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 700 }}>I carry liability insurance</div>
                    <div style={{ fontSize: 13, color: T.textSecondary, marginTop: 2 }}>Required for all plumbers on the platform</div>
                  </div>
                  <div style={{
                    width: 44, height: 24, borderRadius: 12, padding: 2,
                    background: signupData.insured ? T.green : T.lightGray,
                    transition: "background 0.2s", display: "flex", alignItems: "center",
                  }}>
                    <div style={{
                      width: 20, height: 20, borderRadius: "50%", background: T.white,
                      transition: "transform 0.2s",
                      transform: signupData.insured ? "translateX(20px)" : "translateX(0)",
                      boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
                    }} />
                  </div>
                </div>
              </div>

              {/* License upload placeholder */}
              <div style={{ marginBottom: 20 }}>
                <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Upload license (optional now)</label>
                <div style={{
                  padding: "32px 20px", borderRadius: 10, border: `2px dashed ${T.border}`,
                  textAlign: "center", cursor: "pointer", transition: "border-color 0.15s",
                }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; }}
                   onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.border; }}>
                  <div style={{ fontSize: 28, marginBottom: 8 }}>📄</div>
                  <div style={{ fontSize: 14, fontWeight: 600, color: T.text }}>Drop file here or click to browse</div>
                  <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>PDF, JPG, or PNG · Max 10MB</div>
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8 }}>
                <BtnSecondary onClick={() => setSignupStep(2)}>← Back</BtnSecondary>
                <BtnPrimary onClick={handleSignupNext}>Next →</BtnPrimary>
              </div>
            </div>
          )}

          {/* STEP 4: Payment & Review */}
          {signupStep === 4 && (
            <div>
              <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 4 }}>Payment & review</h2>
              <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28 }}>Add a payment method for finder's fees. You're only charged when you accept a job.</p>

              {/* Pricing card */}
              <div style={{
                padding: "24px", borderRadius: 12, background: T.black, color: T.white, marginBottom: 24,
              }}>
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginBottom: 16 }}>
                  <div>
                    <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 32, fontWeight: 700 }}>$25</div>
                    <div style={{ fontSize: 13, color: T.textOnDarkMuted }}>per accepted job</div>
                  </div>
                  <Badge color="rgba(255,255,255,0.15)" textColor={T.white}>No monthly fee</Badge>
                </div>
                <div style={{ borderTop: "1px solid rgba(255,255,255,0.1)", paddingTop: 14 }}>
                  {[
                    "Only charged when you accept a job",
                    "No subscription or monthly minimums",
                    "Cancel anytime with no penalties",
                    "Earnings deposited weekly",
                  ].map((item, i) => (
                    <div key={i} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: i < 3 ? 8 : 0 }}>
                      <span style={{ color: T.green, fontSize: 14 }}>✓</span>
                      <span style={{ fontSize: 14, color: "rgba(255,255,255,0.75)" }}>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              <Input label="Card Number" placeholder="4242 4242 4242 4242" value={signupData.cardNumber}
                onChange={(e) => setSignupData({ ...signupData, cardNumber: e.target.value })} />
              <div style={{ display: "flex", gap: 12 }}>
                <div style={{ flex: 1 }}>
                  <Input label="Expiry" placeholder="MM / YY" value={signupData.cardExpiry}
                    onChange={(e) => setSignupData({ ...signupData, cardExpiry: e.target.value })} />
                </div>
                <div style={{ flex: 1 }}>
                  <Input label="CVC" placeholder="123" value={signupData.cardCvc}
                    onChange={(e) => setSignupData({ ...signupData, cardCvc: e.target.value })} />
                </div>
              </div>

              {/* Review summary */}
              <div style={{ padding: "20px", borderRadius: 10, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 20 }}>
                <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14, fontWeight: 700 }}>Application Summary</div>
                {[
                  ["Business", signupData.businessName],
                  ["Contact", signupData.ownerName],
                  ["Area", `${signupData.zip} · ${signupData.radius} mi radius`],
                  ["Services", signupData.serviceTypes.length + " selected"],
                  ["License", signupData.licenseNumber + ` (${signupData.licenseState})`],
                  ["Insurance", signupData.insured ? "Yes" : "Not yet"],
                ].map(([l, v]) => (
                  <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                    <span style={{ fontSize: 14, color: T.textSecondary }}>{l}</span>
                    <span style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
                  </div>
                ))}
              </div>

              {/* Terms agreement */}
              <div onClick={() => setSignupData({ ...signupData, agreeTerms: !signupData.agreeTerms })} style={{
                display: "flex", alignItems: "flex-start", gap: 12, cursor: "pointer", marginBottom: 20, padding: "12px 0",
              }}>
                <div style={{
                  width: 22, height: 22, borderRadius: 6, flexShrink: 0, marginTop: 1,
                  border: `2px solid ${signupData.agreeTerms ? T.black : (signupErrors.agreeTerms ? T.red : T.border)}`,
                  background: signupData.agreeTerms ? T.black : T.white,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  color: T.white, fontSize: 13, fontWeight: 700, transition: "all 0.15s",
                }}>{signupData.agreeTerms ? "✓" : ""}</div>
                <div>
                  <span style={{ fontSize: 14, color: T.text }}>
                    I agree to the <span style={{ textDecoration: "underline", fontWeight: 600 }}>Terms of Service</span> and <span style={{ textDecoration: "underline", fontWeight: 600 }}>Finder's Fee Agreement</span>
                  </span>
                  {signupErrors.agreeTerms && <div style={{ fontSize: 12, color: T.red, marginTop: 4 }}>{signupErrors.agreeTerms}</div>}
                </div>
              </div>

              <div style={{ display: "flex", justifyContent: "space-between" }}>
                <BtnSecondary onClick={() => setSignupStep(3)}>← Back</BtnSecondary>
                <BtnPrimary onClick={handleSignupNext}>Submit Application →</BtnPrimary>
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================
  // PLUMBER DASHBOARD
  // ============================================================
  const plumberMockJobs = [
    { id: "JOB-A7X3F2", issue: ISSUE_TYPES[0], zip: "07060", address: "142 Elm St", name: "Sarah M.", phone: "(555) 123-4567", time: "2 min ago", distance: "3.2 mi", driveTime: "8 min", propertyType: "residential", description: "Water spraying from pipe under kitchen sink. Main valve is off. Water is pooling on the kitchen floor. I've placed towels down but it's still spreading.", photos: 2, submitted: "1:42 PM" },
    { id: "JOB-K9M2P1", issue: ISSUE_TYPES[4], zip: "07062", address: "89 Oak Ave, Apt 3", name: "Robert K.", phone: "(555) 234-5678", time: "5 min ago", distance: "5.8 mi", driveTime: "14 min", propertyType: "residential", description: "Toilet overflowing in main bathroom, water on floor. Tried plunging but it keeps rising. Smells like a sewer backup.", photos: 1, submitted: "1:39 PM" },
    { id: "JOB-W4N8L3", issue: ISSUE_TYPES[5], zip: "07076", address: "1200 Industrial Pkwy", name: "ABC Corp.", phone: "(555) 345-6789", time: "8 min ago", distance: "7.1 mi", driveTime: "18 min", propertyType: "commercial", description: "Sewage backing up through floor drains in warehouse section B. Multiple drains affected. Strong odor. Need commercial-grade service.", photos: 3, submitted: "1:36 PM" },
  ];

  const handlePlumberAccept = (job) => {
    setPlumberAcceptedJob(job);
    setPlumberJobStatus("Accepted");
    setOnSiteTimer(0);
    setSelectedPlumberJob(job);
    navigate("/dashboard/job");
  };

  const PlumberDashboard = () => {

    return (
      <div>
        {/* Stats */}
        <div style={{ padding: `14px ${R.pad}px`, display: "flex", gap: R.isMobile ? 16 : 28, background: T.white, borderBottom: `1px solid ${T.lightGray}`, overflowX: R.isMobile ? "auto" : "visible", whiteSpace: R.isMobile ? "nowrap" : "normal" }}>
          {[
            { label: "Available", val: String(plumberMockJobs.filter(j => !plumberAcceptedJob || j.id !== plumberAcceptedJob.id).length), color: T.accent },
            { label: "Completed", val: plumberAcceptedJob ? "3" : "2", color: T.green },
            { label: "Earned Today", val: plumberAcceptedJob ? "$625" : "$475", color: T.text },
            { label: "Finder's Fee", val: "$25/job", color: T.textMuted },
          ].map((s) => (
            <div key={s.label} style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
              <span style={{ fontSize: 16, fontWeight: 700, color: s.color }}>{s.val}</span>
              <span style={{ fontSize: 12, color: T.textMuted }}>{s.label}</span>
            </div>
          ))}
        </div>

        <div style={{ maxWidth: 680, margin: "24px auto", padding: `0 ${R.pad}px 80px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>

          {/* Active job banner */}
          {plumberAcceptedJob && (
            <div style={{
              padding: "20px 22px", borderRadius: 12, marginBottom: 20,
              background: T.white, border: `2px solid ${T.green}`,
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <Pulse color={T.green} />
                  <span style={{ fontSize: 14, fontWeight: 700, color: T.green }}>Active Job</span>
                </div>
                <button onClick={() => { setSelectedPlumberJob(plumberAcceptedJob); navigate("/dashboard/job"); }} style={{
                  padding: "6px 14px", borderRadius: 6, border: "none", background: T.offWhite,
                  cursor: "pointer", fontSize: 12, fontWeight: 600, color: T.text, fontFamily: "'DM Sans', sans-serif",
                }}>View Details →</button>
              </div>

              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 14 }}>
                <span style={{ fontSize: 22 }}>{plumberAcceptedJob.issue.icon}</span>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 700 }}>{plumberAcceptedJob.issue.label}</div>
                  <div style={{ fontSize: 13, color: T.textSecondary }}>{plumberAcceptedJob.name} · {plumberAcceptedJob.address}, {plumberAcceptedJob.zip}</div>
                </div>
              </div>

              {/* Status steps */}
              <div style={{ display: "flex", gap: 4, marginBottom: 12 }}>
                {PLUMBER_STATUS_FLOW.slice(0, -1).map((s, i) => {
                  const idx = PLUMBER_STATUS_FLOW.indexOf(plumberJobStatus);
                  const done = i < idx;
                  const active = i === idx;
                  return (
                    <div key={s} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{
                        height: 4, borderRadius: 2, marginBottom: 6,
                        background: done ? T.green : active ? T.accent : T.lightGray,
                        transition: "background 0.3s",
                      }} />
                      <span style={{ fontSize: 11, fontWeight: active ? 700 : 500, color: active ? T.text : T.textMuted }}>{s}</span>
                    </div>
                  );
                })}
              </div>

              {/* On-site timer */}
              {plumberJobStatus === "Arrived" && (
                <div style={{
                  padding: "10px 14px", borderRadius: 8, background: T.offWhite,
                  display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12,
                }}>
                  <span style={{ fontSize: 13, color: T.textSecondary }}>Time on site</span>
                  <span style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 20, fontWeight: 700 }}>
                    {Math.floor(onSiteTimer / 60)}:{(onSiteTimer % 60).toString().padStart(2, "0")}
                  </span>
                </div>
              )}

              {/* Advance status button */}
              <button onClick={advancePlumberStatus} style={{
                width: "100%", padding: "13px", borderRadius: 8, border: "none",
                background: plumberJobStatus === "Arrived" ? T.green : T.black,
                color: T.white, cursor: "pointer", fontSize: 14, fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif", transition: "background 0.15s",
              }}>
                {plumberJobStatus === "Accepted" && "🚗 Mark En Route"}
                {plumberJobStatus === "En Route" && "📍 Mark Arrived"}
                {plumberJobStatus === "Arrived" && "✓ Mark Job Complete"}
              </button>
            </div>
          )}

          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 700 }}>Incoming Jobs</h2>
            <span style={{ fontSize: 12, color: T.textMuted }}>Newest first</span>
          </div>

          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {plumberMockJobs.filter(j => !plumberAcceptedJob || j.id !== plumberAcceptedJob.id).map((job, i) => {
              const uc = URGENCY_COLORS[job.issue.urgency];
              return (
                <div key={job.id} onClick={() => { setSelectedPlumberJob(job); navigate("/dashboard/job"); }} style={{
                  padding: "20px 22px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`,
                  animation: `slideUp 0.35s ease ${i * 0.07}s both`, transition: "border-color 0.15s, box-shadow 0.15s",
                  cursor: "pointer",
                }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.06)"; }}
                   onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.lightGray; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 24 }}>{job.issue.icon}</span>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 2 }}>{job.issue.label}</div>
                        <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                          <Badge color={uc.bg} textColor={uc.text} style={{ fontSize: 9 }}>{job.issue.urgency}</Badge>
                          <span style={{ fontSize: 12, color: T.textMuted }}>{job.time}</span>
                        </div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right" }}>
                      <div style={{ fontSize: 11, color: T.textMuted, fontWeight: 600 }}>{job.id}</div>
                      <div style={{ fontSize: 14, fontWeight: 700, color: T.accent, marginTop: 2 }}>{job.distance}</div>
                    </div>
                  </div>
                  <div style={{ padding: "10px 14px", borderRadius: 8, background: T.offWhite, fontSize: 14, color: T.textSecondary, lineHeight: 1.6, marginBottom: 14 }}>
                    "{job.description.length > 80 ? job.description.slice(0, 80) + "..." : job.description}"
                  </div>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", gap: 14, fontSize: 13, color: T.textMuted }}>
                      <span>📍 {job.address}, {job.zip}</span>
                      <span>{job.propertyType === "commercial" ? "🏢" : "🏠"} {job.propertyType}</span>
                    </div>
                    <div style={{ display: "flex", gap: 6 }}>
                      <button style={{
                        padding: "8px 14px", borderRadius: 6, border: `1px solid ${T.border}`, background: T.white,
                        color: T.textSecondary, cursor: "pointer", fontSize: 13, fontWeight: 600,
                        fontFamily: "'DM Sans', sans-serif",
                      }} onClick={(e) => { e.stopPropagation(); setSelectedPlumberJob(job); navigate("/dashboard/job"); }}>
                        Details
                      </button>
                      <button style={{
                        padding: "8px 20px", borderRadius: 6, border: "none", background: T.black, color: T.white,
                        cursor: "pointer", fontSize: 13, fontWeight: 700, transition: "background 0.15s",
                        fontFamily: "'DM Sans', sans-serif",
                      }} onClick={(e) => { e.stopPropagation(); handlePlumberAccept(job); }}>
                        Accept
                      </button>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Earnings summary → link to full page */}
          <div onClick={() => navigate("/dashboard/earnings")} style={{
            marginTop: 16, padding: "20px 22px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`,
            cursor: "pointer", transition: "border-color 0.15s",
          }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; }}
             onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.lightGray; }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
              <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, fontWeight: 700 }}>This Month</div>
              <span style={{ fontSize: 13, fontWeight: 600, color: T.accent }}>View All →</span>
            </div>
            <div style={{ display: "flex", justifyContent: "space-around", textAlign: "center" }}>
              {[
                { val: "47", label: "Jobs" },
                { val: "$8,320", label: "Earned" },
                { val: "$1,175", label: "Fees" },
                { val: "$7,145", label: "Net" },
              ].map((s) => (
                <div key={s.label}>
                  <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 700 }}>{s.val}</div>
                  <div style={{ fontSize: 12, color: T.textMuted, marginTop: 3 }}>{s.label}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // PLUMBER EARNINGS & HISTORY PAGE
  // ============================================================
  const EARNINGS_HISTORY = [
    { id: "JOB-R3K7W1", issue: ISSUE_TYPES[0], date: "Feb 13", time: "1:42 PM", customer: "Sarah M.", payout: "$325", fee: "$25", net: "$300", rating: 5, status: "Completed" },
    { id: "JOB-M8N2Q5", issue: ISSUE_TYPES[4], date: "Feb 13", time: "10:15 AM", customer: "Robert K.", payout: "$150", fee: "$25", net: "$125", rating: 4, status: "Completed" },
    { id: "JOB-P4X9T6", issue: ISSUE_TYPES[2], date: "Feb 12", time: "4:30 PM", customer: "Lisa T.", payout: "$200", fee: "$25", net: "$175", rating: 5, status: "Completed" },
    { id: "JOB-Q7Y2M3", issue: ISSUE_TYPES[8], date: "Feb 12", time: "9:00 AM", customer: "James P.", payout: "$475", fee: "$25", net: "$450", rating: 5, status: "Completed" },
    { id: "JOB-X1W4N8", issue: ISSUE_TYPES[3], date: "Feb 11", time: "2:20 PM", customer: "Maria G.", payout: "$120", fee: "$25", net: "$95", rating: 4, status: "Completed" },
    { id: "JOB-A9C3E7", issue: ISSUE_TYPES[5], date: "Feb 11", time: "7:45 AM", customer: "Tech Corp", payout: "$680", fee: "$25", net: "$655", rating: 5, status: "Completed" },
    { id: "JOB-D2F5H9", issue: ISSUE_TYPES[1], date: "Feb 10", time: "11:30 AM", customer: "David W.", payout: "$280", fee: "$25", net: "$255", rating: 3, status: "Completed" },
    { id: "JOB-B6K8M1", issue: ISSUE_TYPES[7], date: "Feb 10", time: "6:15 AM", customer: "Susan R.", payout: "$350", fee: "$25", net: "$325", rating: 5, status: "Completed" },
  ];

  const PlumberEarnings = () => {
    const [earningsPeriod, setEarningsPeriod] = useState("month"); // day | week | month

    const periodData = {
      day: { jobs: 2, earned: "$475", fees: "$50", net: "$425", label: "Today" },
      week: { jobs: 12, earned: "$2,840", fees: "$300", net: "$2,540", label: "This Week" },
      month: { jobs: 47, earned: "$8,320", fees: "$1,175", net: "$7,145", label: "This Month" },
    };
    const pd = periodData[earningsPeriod];

    // Simple bar chart data
    const weeklyBars = [
      { label: "Mon", val: 380 },
      { label: "Tue", val: 520 },
      { label: "Wed", val: 290 },
      { label: "Thu", val: 610 },
      { label: "Fri", val: 475 },
      { label: "Sat", val: 720 },
      { label: "Sun", val: 150 },
    ];
    const maxBar = Math.max(...weeklyBars.map(b => b.val));

    return (
      <div style={{ maxWidth: 680, margin: "0 auto", padding: `28px ${R.pad}px 80px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        <button onClick={() => navigate("/dashboard")} style={{
          background: "none", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
          color: T.textSecondary, marginBottom: 20, padding: 0, fontFamily: "'DM Sans', sans-serif",
        }}>← Back to Jobs</button>

        <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: R.isMobile ? 24 : 28, fontWeight: 700, marginBottom: 24 }}>Earnings & History</h2>

        {/* Period toggle */}
        <div style={{ display: "flex", gap: 4, padding: 4, background: T.offWhite, borderRadius: 8, marginBottom: 24 }}>
          {[
            { key: "day", label: "Today" },
            { key: "week", label: "This Week" },
            { key: "month", label: "This Month" },
          ].map((p) => (
            <button key={p.key} onClick={() => setEarningsPeriod(p.key)} style={{
              flex: 1, padding: "10px", borderRadius: 6, border: "none", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600,
              background: earningsPeriod === p.key ? T.white : "transparent",
              color: earningsPeriod === p.key ? T.text : T.textMuted,
              boxShadow: earningsPeriod === p.key ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
              transition: "all 0.15s",
            }}>{p.label}</button>
          ))}
        </div>

        {/* Stats cards */}
        <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 8, marginBottom: 24 }}>
          {[
            { label: "Jobs", val: pd.jobs, color: T.text },
            { label: "Earned", val: pd.earned, color: T.text },
            { label: "Fees Paid", val: pd.fees, color: T.red },
            { label: "Net", val: pd.net, color: T.green },
          ].map((s) => (
            <div key={s.label} style={{ padding: "18px 16px", borderRadius: 10, background: T.white, border: `1px solid ${T.lightGray}`, textAlign: "center" }}>
              <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 22, fontWeight: 700, color: s.color }}>{s.val}</div>
              <div style={{ fontSize: 12, color: T.textMuted, marginTop: 4 }}>{s.label}</div>
            </div>
          ))}
        </div>

        {/* Weekly bar chart */}
        <div style={{ padding: "22px 24px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 24 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 18 }}>Daily Earnings (This Week)</div>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 120 }}>
            {weeklyBars.map((b) => (
              <div key={b.label} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                <span style={{ fontSize: 11, fontWeight: 600, color: T.text }}>${b.val}</span>
                <div style={{
                  width: "100%", borderRadius: "4px 4px 0 0",
                  height: `${(b.val / maxBar) * 80}px`,
                  background: b.label === "Sat" ? T.black : T.lightGray,
                  transition: "height 0.3s ease",
                }} />
                <span style={{ fontSize: 11, color: T.textMuted }}>{b.label}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Job history table */}
        <div style={{ padding: R.isMobile ? "16px" : "22px 24px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 16, overflowX: R.isMobile ? "auto" : "visible" }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted }}>Recent Jobs</div>
            {!R.isMobile && <button style={{
              padding: "6px 14px", borderRadius: 6, border: `1px solid ${T.border}`, background: T.white,
              fontSize: 12, fontWeight: 600, color: T.textSecondary, cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
            }}>Export CSV ↓</button>}
          </div>

          <div style={{ minWidth: R.isMobile ? 520 : "auto" }}>
          {/* Header */}
          <div style={{ display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 0.6fr", gap: 8, padding: "8px 0", borderBottom: `1px solid ${T.lightGray}` }}>
            {["Job", "Date", "Payout", "Fee", "Net", "Rating"].map((h) => (
              <span key={h} style={{ fontSize: 11, fontWeight: 700, color: T.textMuted, textTransform: "uppercase", letterSpacing: "0.5px" }}>{h}</span>
            ))}
          </div>

          {/* Rows */}
          {EARNINGS_HISTORY.map((job) => (
            <div key={job.id} style={{
              display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 0.6fr", gap: 8,
              padding: "12px 0", borderBottom: `1px solid ${T.offWhite}`, alignItems: "center",
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                <span style={{ fontSize: 16 }}>{job.issue.icon}</span>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600, lineHeight: 1.3 }}>{job.issue.label}</div>
                  <div style={{ fontSize: 11, color: T.textMuted }}>{job.customer}</div>
                </div>
              </div>
              <div>
                <div style={{ fontSize: 13 }}>{job.date}</div>
                <div style={{ fontSize: 11, color: T.textMuted }}>{job.time}</div>
              </div>
              <div style={{ fontSize: 13, fontWeight: 600 }}>{job.payout}</div>
              <div style={{ fontSize: 13, color: T.red }}>-{job.fee}</div>
              <div style={{ fontSize: 13, fontWeight: 700, color: T.green }}>{job.net}</div>
              <div style={{ fontSize: 12 }}>{"⭐".repeat(job.rating)}</div>
            </div>
          ))}
          </div>
        </div>

        {/* Totals */}
        <div style={{ padding: "18px 24px", borderRadius: 12, background: T.black, color: T.white }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div>
              <div style={{ fontSize: 13, color: T.textOnDarkMuted, marginBottom: 2 }}>Lifetime Earnings (Net)</div>
              <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 32, fontWeight: 700 }}>$42,680</div>
            </div>
            <div style={{ textAlign: "right" }}>
              <div style={{ fontSize: 13, color: T.textOnDarkMuted, marginBottom: 2 }}>Total Jobs</div>
              <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 32, fontWeight: 700 }}>284</div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // PLUMBER SETTINGS / PROFILE
  // ============================================================
  const PlumberSettings = () => {
    const [editSection, setEditSection] = useState(null); // null | "profile" | "area" | "services" | "notifications"

    const ToggleSwitch = ({ on, onToggle, label, desc }) => (
      <div onClick={onToggle} style={{
        display: "flex", justifyContent: "space-between", alignItems: "center",
        padding: "14px 0", cursor: "pointer",
      }}>
        <div>
          <div style={{ fontSize: 14, fontWeight: 600 }}>{label}</div>
          {desc && <div style={{ fontSize: 13, color: T.textSecondary, marginTop: 1 }}>{desc}</div>}
        </div>
        <div style={{
          width: 44, height: 24, borderRadius: 12, padding: 2,
          background: on ? T.green : T.lightGray,
          transition: "background 0.2s", display: "flex", alignItems: "center",
        }}>
          <div style={{
            width: 20, height: 20, borderRadius: "50%", background: T.white,
            transition: "transform 0.2s",
            transform: on ? "translateX(20px)" : "translateX(0)",
            boxShadow: "0 1px 3px rgba(0,0,0,0.15)",
          }} />
        </div>
      </div>
    );

    return (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: `28px ${R.pad}px 80px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        <button onClick={() => navigate("/dashboard")} style={{
          background: "none", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
          color: T.textSecondary, marginBottom: 20, padding: 0, fontFamily: "'DM Sans', sans-serif",
        }}>← Back to Jobs</button>

        <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 24 }}>Settings</h2>

        {/* Availability toggle — prominent */}
        <div style={{
          padding: "22px 24px", borderRadius: 14, marginBottom: 16,
          background: plumberOnline ? T.greenLight : T.offWhite,
          border: `2px solid ${plumberOnline ? T.green : T.lightGray}`,
          transition: "all 0.2s",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 12,
                background: plumberOnline ? T.green : T.lightGray,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 20, transition: "background 0.2s",
              }}>{plumberOnline ? "⚡" : "😴"}</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{plumberOnline ? "You're online" : "You're offline"}</div>
                <div style={{ fontSize: 13, color: T.textSecondary }}>
                  {plumberOnline ? "Receiving job alerts within your radius" : "You won't receive any new jobs"}
                </div>
              </div>
            </div>
            <div onClick={() => setPlumberOnline(!plumberOnline)} style={{
              width: 56, height: 30, borderRadius: 15, padding: 3, cursor: "pointer",
              background: plumberOnline ? T.green : T.lightGray,
              transition: "background 0.2s", display: "flex", alignItems: "center",
            }}>
              <div style={{
                width: 24, height: 24, borderRadius: "50%", background: T.white,
                transition: "transform 0.2s",
                transform: plumberOnline ? "translateX(26px)" : "translateX(0)",
                boxShadow: "0 1px 4px rgba(0,0,0,0.15)",
              }} />
            </div>
          </div>
        </div>

        {/* Service Area */}
        <div style={{ padding: "22px 24px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted }}>Service Area</div>
          </div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 8 }}>Base ZIP Code</label>
            <input value={plumberProfile.zip} onChange={(e) => setPlumberProfile({ ...plumberProfile, zip: e.target.value })}
              maxLength={5} style={{
                width: 120, padding: "10px 14px", borderRadius: 8, border: `2px solid ${T.lightGray}`,
                fontSize: 16, fontWeight: 700, outline: "none", fontFamily: "'DM Sans', sans-serif",
                textAlign: "center",
              }} onFocus={(e) => { e.target.style.borderColor = T.black; }}
                 onBlur={(e) => { e.target.style.borderColor = T.lightGray; }} />
          </div>

          <div>
            <label style={{ display: "block", fontSize: 14, fontWeight: 600, marginBottom: 10 }}>Service Radius</label>
            <div style={{ display: "flex", gap: 6 }}>
              {RADIUS_OPTIONS.map((r) => (
                <button key={r} onClick={() => setPlumberProfile({ ...plumberProfile, radius: r })} style={{
                  flex: 1, padding: "11px 0", borderRadius: 8, cursor: "pointer",
                  border: `2px solid ${plumberProfile.radius === r ? T.black : T.lightGray}`,
                  background: plumberProfile.radius === r ? T.black : T.white,
                  color: plumberProfile.radius === r ? T.white : T.text,
                  fontWeight: 700, fontSize: 13, fontFamily: "'DM Sans', sans-serif",
                  transition: "all 0.15s",
                }}>{r} mi</button>
              ))}
            </div>
          </div>

          {/* Radius preview */}
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginTop: 14, padding: "12px 16px", borderRadius: 8, background: T.offWhite }}>
            <span style={{ fontSize: 18 }}>📍</span>
            <div>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{plumberProfile.radius} miles</span>
              <span style={{ fontSize: 13, color: T.textSecondary }}> around {plumberProfile.zip}</span>
              <span style={{ fontSize: 12, color: T.textMuted }}> · ~{Math.round(Math.PI * plumberProfile.radius * plumberProfile.radius)} sq mi</span>
            </div>
          </div>
        </div>

        {/* Issue type preferences */}
        <div style={{ padding: "22px 24px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14 }}>Job Preferences</div>
          <div style={{ fontSize: 14, color: T.textSecondary, marginBottom: 14 }}>Choose which job types you want to receive.</div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
            {SERVICE_TYPES.map((s) => {
              const sel = plumberProfile.serviceTypes.includes(s.id);
              return (
                <div key={s.id} onClick={() => {
                  setPlumberProfile(prev => ({
                    ...prev,
                    serviceTypes: sel
                      ? prev.serviceTypes.filter(t => t !== s.id)
                      : [...prev.serviceTypes, s.id],
                  }));
                }} style={{
                  padding: "12px 14px", borderRadius: 8, cursor: "pointer",
                  border: `2px solid ${sel ? T.black : T.lightGray}`,
                  background: sel ? T.black : T.white,
                  color: sel ? T.white : T.text,
                  display: "flex", alignItems: "center", gap: 10, transition: "all 0.15s",
                }}>
                  <span style={{ fontSize: 16 }}>{s.icon}</span>
                  <span style={{ fontSize: 13, fontWeight: 600 }}>{s.label}</span>
                </div>
              );
            })}
          </div>
          <div style={{ marginTop: 10, fontSize: 12, color: T.textMuted }}>
            {plumberProfile.serviceTypes.length} of {SERVICE_TYPES.length} types selected
          </div>
        </div>

        {/* Notifications */}
        <div style={{ padding: "22px 24px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 6 }}>Notifications</div>
          <ToggleSwitch
            on={plumberProfile.notifyPush} label="Push notifications" desc="Get instant alerts for new jobs"
            onToggle={() => setPlumberProfile(p => ({ ...p, notifyPush: !p.notifyPush }))}
          />
          <div style={{ borderTop: `1px solid ${T.offWhite}` }} />
          <ToggleSwitch
            on={plumberProfile.notifySms} label="SMS alerts" desc="Text messages for urgent jobs"
            onToggle={() => setPlumberProfile(p => ({ ...p, notifySms: !p.notifySms }))}
          />
          <div style={{ borderTop: `1px solid ${T.offWhite}` }} />
          <ToggleSwitch
            on={plumberProfile.notifyEmail} label="Email notifications" desc="Daily summary and receipts"
            onToggle={() => setPlumberProfile(p => ({ ...p, notifyEmail: !p.notifyEmail }))}
          />
        </div>

        {/* Profile info */}
        <div style={{ padding: "22px 24px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14 }}>Profile</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14, marginBottom: 16 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14, background: T.black,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 20, color: T.white,
            }}>MP</div>
            <div>
              <div style={{ fontSize: 16, fontWeight: 700 }}>{plumberProfile.businessName}</div>
              <div style={{ fontSize: 13, color: T.textSecondary }}>{plumberProfile.ownerName}</div>
            </div>
          </div>
          {[
            ["Phone", plumberProfile.phone],
            ["Email", plumberProfile.email],
            ["License", `${plumberProfile.licenseNumber} (${plumberProfile.licenseState})`],
            ["Experience", `${plumberProfile.yearsExperience} years`],
            ["Insurance", plumberProfile.insured ? "Active ✓" : "Not verified"],
          ].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.offWhite}` }}>
              <span style={{ fontSize: 14, color: T.textSecondary }}>{l}</span>
              <span style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
          <button style={{
            marginTop: 14, padding: "10px 20px", borderRadius: 8, border: `1px solid ${T.border}`,
            background: T.white, color: T.text, cursor: "pointer", fontSize: 13, fontWeight: 600,
            fontFamily: "'DM Sans', sans-serif",
          }}>Edit Profile</button>
        </div>

        {/* Payment method */}
        <div style={{ padding: "22px 24px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14 }}>Payment Method</div>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 44, height: 30, borderRadius: 6, background: T.darkGray,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 11, color: T.white, fontWeight: 700,
              }}>VISA</div>
              <div>
                <div style={{ fontSize: 14, fontWeight: 600 }}>•••• •••• •••• 4242</div>
                <div style={{ fontSize: 12, color: T.textMuted }}>Expires 12/27</div>
              </div>
            </div>
            <button style={{
              padding: "8px 16px", borderRadius: 6, border: `1px solid ${T.border}`,
              background: T.white, color: T.textSecondary, cursor: "pointer", fontSize: 13, fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif",
            }}>Change</button>
          </div>
        </div>

        {/* Danger zone */}
        <div style={{ padding: "22px 24px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}` }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14 }}>Account</div>
          <div style={{ display: "flex", gap: 10 }}>
            <button onClick={() => navigate("/")} style={{
              padding: "10px 20px", borderRadius: 8, border: `1px solid ${T.border}`,
              background: T.white, color: T.text, cursor: "pointer", fontSize: 13, fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif",
            }}>Log Out</button>
            <button style={{
              padding: "10px 20px", borderRadius: 8, border: `1px solid ${T.red}40`,
              background: T.white, color: T.red, cursor: "pointer", fontSize: 13, fontWeight: 600,
              fontFamily: "'DM Sans', sans-serif",
            }}>Deactivate Account</button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // CUSTOMER AUTH MODAL
  // ============================================================
  const CustomerAuthModal = () => {
    if (!showCustomerAuth) return null;
    return (
      <div onClick={() => setShowCustomerAuth(false)} style={{
        position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center", padding: 20,
        animation: "fadeIn 0.2s ease",
      }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          width: "100%", maxWidth: 420, background: T.white, borderRadius: 16,
          padding: "36px 32px", animation: "slideUp 0.3s ease",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 24 }}>
            <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 24, fontWeight: 700 }}>
              {customerAuthMode === "login" ? "Welcome back" : "Create account"}
            </h2>
            <button onClick={() => setShowCustomerAuth(false)} style={{
              background: "none", border: "none", fontSize: 22, cursor: "pointer", color: T.textMuted, padding: 4,
            }}>×</button>
          </div>

          {/* Tab toggle */}
          <div style={{ display: "flex", gap: 4, padding: 4, background: T.offWhite, borderRadius: 8, marginBottom: 24 }}>
            {["login", "signup"].map((mode) => (
              <button key={mode} onClick={() => setCustomerAuthMode(mode)} style={{
                flex: 1, padding: "10px", borderRadius: 6, border: "none", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontSize: 14, fontWeight: 600,
                background: customerAuthMode === mode ? T.white : "transparent",
                color: customerAuthMode === mode ? T.text : T.textMuted,
                boxShadow: customerAuthMode === mode ? "0 1px 3px rgba(0,0,0,0.08)" : "none",
                transition: "all 0.15s", textTransform: "capitalize",
              }}>{mode === "login" ? "Log In" : "Sign Up"}</button>
            ))}
          </div>

          {customerAuthMode === "signup" && (
            <Input label="Full Name" placeholder="Jane Smith" value={customerAuthData.name}
              onChange={(e) => setCustomerAuthData({ ...customerAuthData, name: e.target.value })} />
          )}
          <Input label="Email" placeholder="jane@email.com" type="email" value={customerAuthData.email}
            onChange={(e) => setCustomerAuthData({ ...customerAuthData, email: e.target.value })} />
          {customerAuthMode === "signup" && (
            <Input label="Phone" placeholder="(555) 123-4567" type="tel" value={customerAuthData.phone}
              onChange={(e) => setCustomerAuthData({ ...customerAuthData, phone: e.target.value })} />
          )}
          <Input label="Password" placeholder={customerAuthMode === "login" ? "Enter password" : "Min 8 characters"} type="password" value={customerAuthData.password}
            onChange={(e) => setCustomerAuthData({ ...customerAuthData, password: e.target.value })} />

          <BtnPrimary onClick={handleCustomerLogin} style={{ width: "100%", marginTop: 4 }}>
            {customerAuthMode === "login" ? "Log In" : "Create Account"}
          </BtnPrimary>

          <div style={{ textAlign: "center", marginTop: 16, fontSize: 13, color: T.textMuted }}>
            {customerAuthMode === "login" ? "Don't have an account? " : "Already have one? "}
            <span onClick={() => setCustomerAuthMode(customerAuthMode === "login" ? "signup" : "login")}
              style={{ color: T.text, fontWeight: 600, cursor: "pointer", textDecoration: "underline" }}>
              {customerAuthMode === "login" ? "Sign up" : "Log in"}
            </span>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // CUSTOMER ACCOUNT PAGE
  // ============================================================
  const CustomerAccount = () => {
    if (!customerLoggedIn) {
      return (
        <div style={{ maxWidth: 420, margin: "0 auto", padding: `80px ${R.pad}px`, textAlign: "center" }}>
          <div style={{ fontSize: 48, marginBottom: 16 }}>👤</div>
          <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700, marginBottom: 8 }}>Sign in to your account</h2>
          <p style={{ fontSize: 15, color: T.textSecondary, marginBottom: 28, lineHeight: 1.6 }}>Track your jobs, view history, and manage your info.</p>
          <BtnPrimary onClick={() => { setShowCustomerAuth(true); setCustomerAuthMode("login"); }}>Log In or Sign Up</BtnPrimary>
        </div>
      );
    }

    const activeJob = submittedJob && !acceptedPlumber ? submittedJob : null;

    return (
      <div style={{ maxWidth: 700, margin: "0 auto", padding: `32px ${R.pad}px 60px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        {/* Account header */}
        <div style={{
          display: "flex", justifyContent: "space-between", alignItems: "center",
          padding: "24px 28px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 24,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
            <div style={{
              width: 56, height: 56, borderRadius: 14, background: T.black,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontFamily: "'Source Serif 4', Georgia, serif", fontWeight: 700, fontSize: 22, color: T.white,
            }}>{customerAccount.name.charAt(0)}</div>
            <div>
              <div style={{ fontSize: 18, fontWeight: 700 }}>{customerAccount.name}</div>
              <div style={{ fontSize: 14, color: T.textSecondary }}>{customerAccount.email}</div>
            </div>
          </div>
          <button onClick={handleCustomerLogout} style={{
            padding: "8px 16px", borderRadius: 6, border: `1px solid ${T.border}`,
            background: T.white, color: T.textSecondary, cursor: "pointer",
            fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
          }}>Log Out</button>
        </div>

        {/* Quick actions */}
        <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "1fr" : "repeat(3, 1fr)", gap: 10, marginBottom: 28 }}>
          {[
            { icon: "🚨", label: "New Request", action: () => navigate("/request") },
            { icon: "📍", label: "Track Job", action: () => { if (submittedJob) navigate("/tracking"); }, disabled: !submittedJob },
            { icon: "🔄", label: "Re-request Last", action: () => {
              const last = MOCK_JOB_HISTORY[0];
              if (last) {
                setFormData({ ...formData, issueType: last.issueId, zip: "07060", address: "142 Elm St" });
                setCustomerStep(1);
                navigate("/request");
              }
            }},
          ].map((a) => (
            <button key={a.label} onClick={a.action} disabled={a.disabled} style={{
              padding: "20px 16px", borderRadius: 10, border: `1px solid ${T.lightGray}`,
              background: T.white, cursor: a.disabled ? "default" : "pointer",
              textAlign: "center", transition: "all 0.15s",
              opacity: a.disabled ? 0.4 : 1,
              fontFamily: "'DM Sans', sans-serif",
            }} onMouseEnter={(e) => { if (!a.disabled) e.currentTarget.style.borderColor = T.black; }}
               onMouseLeave={(e) => { if (!a.disabled) e.currentTarget.style.borderColor = T.lightGray; }}>
              <div style={{ fontSize: 24, marginBottom: 6 }}>{a.icon}</div>
              <div style={{ fontSize: 13, fontWeight: 600, color: a.disabled ? T.textMuted : T.text }}>{a.label}</div>
            </button>
          ))}
        </div>

        {/* Active job */}
        {submittedJob && (
          <div style={{ marginBottom: 28 }}>
            <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 12 }}>Active Job</div>
            <div onClick={() => navigate("/tracking")} style={{
              padding: "20px 22px", borderRadius: 12, cursor: "pointer",
              background: T.white, border: `2px solid ${acceptedPlumber ? T.green : T.accent}`,
              transition: "box-shadow 0.15s",
            }} onMouseEnter={(e) => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(0,0,0,0.06)"; }}
               onMouseLeave={(e) => { e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <span style={{ fontSize: 22 }}>{selectedIssue?.icon}</span>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{selectedIssue?.label}</div>
                    <div style={{ fontSize: 13, color: T.textSecondary }}>{submittedJob.id} · {formData.address}</div>
                  </div>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Pulse color={acceptedPlumber ? T.green : T.accent} />
                  <Badge color={acceptedPlumber ? T.green : T.accent}>{acceptedPlumber ? "En Route" : "Searching"}</Badge>
                  <span style={{ fontSize: 18, color: T.textMuted }}>→</span>
                </div>
              </div>
              {acceptedPlumber && (
                <div style={{ display: "flex", alignItems: "center", gap: 10, marginTop: 12, paddingTop: 12, borderTop: `1px solid ${T.lightGray}` }}>
                  <div style={{ width: 32, height: 32, borderRadius: 8, background: T.black, display: "flex", alignItems: "center", justifyContent: "center", fontWeight: 700, fontSize: 11, color: T.white }}>{acceptedPlumber.photo}</div>
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{acceptedPlumber.name}</span>
                  <span style={{ fontSize: 13, color: T.textSecondary }}>· ETA ~12 min</span>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Job history */}
        <div>
          <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 12 }}>Job History</div>
          <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
            {MOCK_JOB_HISTORY.map((job, i) => {
              const issue = ISSUE_TYPES.find(t => t.id === job.issueId);
              return (
                <div key={job.id} onClick={() => { setSelectedHistoryJob(job); navigate("/account/job"); }} style={{
                  padding: "18px 20px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`,
                  cursor: "pointer", transition: "all 0.15s",
                  animation: `slideUp 0.3s ease ${i * 0.06}s both`,
                }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; e.currentTarget.style.boxShadow = "0 2px 12px rgba(0,0,0,0.04)"; }}
                   onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.lightGray; e.currentTarget.style.boxShadow = "none"; }}>
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                      <span style={{ fontSize: 22 }}>{issue?.icon}</span>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>{issue?.label}</div>
                        <div style={{ fontSize: 13, color: T.textSecondary }}>{job.date} · {job.plumber.name}</div>
                      </div>
                    </div>
                    <div style={{ textAlign: "right", display: "flex", alignItems: "center", gap: 12 }}>
                      <div>
                        <div style={{ fontSize: 15, fontWeight: 700 }}>{job.cost}</div>
                        <div style={{ fontSize: 12, color: T.textMuted }}>{"⭐".repeat(job.rating)}</div>
                      </div>
                      <span style={{ fontSize: 18, color: T.textMuted }}>→</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Saved info */}
        <div style={{ marginTop: 28 }}>
          <div style={{ fontSize: 13, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 12 }}>Your Information</div>
          <div style={{ padding: "20px 22px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}` }}>
            {[
              ["Name", customerAccount.name],
              ["Email", customerAccount.email],
              ["Phone", customerAccount.phone],
              ["Address", `${customerAccount.address}, ${customerAccount.zip}`],
            ].map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
                <span style={{ fontSize: 14, color: T.textSecondary }}>{l}</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
            <button style={{
              marginTop: 8, padding: "8px 16px", borderRadius: 6, border: `1px solid ${T.border}`,
              background: T.white, color: T.textSecondary, cursor: "pointer",
              fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
            }}>Edit Info</button>
          </div>
        </div>
      </div>
    );
  };

  // ============================================================
  // JOB DETAIL / RECEIPT PAGE
  // ============================================================
  const JobDetailPage = () => {
    const job = selectedHistoryJob;
    if (!job) { navigate("/account"); return null; }
    const issue = ISSUE_TYPES.find(t => t.id === job.issueId);

    return (
      <div style={{ maxWidth: 560, margin: "0 auto", padding: `32px ${R.pad}px 60px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        <button onClick={() => navigate("/account")} style={{
          background: "none", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
          color: T.textSecondary, marginBottom: 20, padding: 0, fontFamily: "'DM Sans', sans-serif",
        }}>← Back to Account</button>

        {/* Job header */}
        <div style={{
          padding: "28px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 16,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div>
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 4 }}>
                <span style={{ fontSize: 26 }}>{issue?.icon}</span>
                <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 24, fontWeight: 700 }}>{issue?.label}</h2>
              </div>
              <div style={{ fontSize: 13, color: T.textMuted }}>{job.id}</div>
            </div>
            <Badge color={T.green}>Completed</Badge>
          </div>

          {/* Status timeline */}
          <div style={{ marginBottom: 20 }}>
            {JOB_STATUSES.map((status, i) => (
              <div key={status} style={{ display: "flex", alignItems: "flex-start", gap: 14 }}>
                <div style={{ display: "flex", flexDirection: "column", alignItems: "center" }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: "50%", flexShrink: 0,
                    background: T.green, display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 10, color: T.white, fontWeight: 700,
                  }}>✓</div>
                  {i < JOB_STATUSES.length - 1 && (
                    <div style={{ width: 2, height: 20, background: T.green, margin: "2px 0" }} />
                  )}
                </div>
                <div style={{ paddingBottom: i < JOB_STATUSES.length - 1 ? 8 : 0 }}>
                  <div style={{ fontSize: 14, fontWeight: 600, lineHeight: 1.4 }}>{status}</div>
                </div>
              </div>
            ))}
          </div>

          <div style={{ borderTop: `1px solid ${T.lightGray}`, paddingTop: 16 }}>
            {[
              ["Date", job.date],
              ["Time Completed", job.completedAt],
              ["Address", job.address],
            ].map(([l, v]) => (
              <div key={l} style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
                <span style={{ fontSize: 14, color: T.textSecondary }}>{l}</span>
                <span style={{ fontSize: 14, fontWeight: 600 }}>{v}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Plumber card */}
        <div style={{
          padding: "22px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 16,
        }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14, fontWeight: 700 }}>Plumber</div>
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div style={{
              width: 48, height: 48, borderRadius: 10, background: T.black,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontWeight: 700, fontSize: 15, color: T.white,
            }}>{job.plumber.photo}</div>
            <div style={{ flex: 1 }}>
              <div onClick={() => { setViewingPlumberProfile(job.plumber.id); navigate("/plumber/profile"); }} style={{ fontSize: 16, fontWeight: 700, cursor: "pointer", textDecoration: "underline", textDecorationColor: T.borderLight, textUnderlineOffset: 3 }}>{job.plumber.name}</div>
              <div style={{ fontSize: 13, color: T.textSecondary }}>⭐ {job.plumber.rating} · {job.plumber.jobs} jobs completed</div>
            </div>
          </div>
          <div style={{ marginTop: 12 }}>
            <div style={{ fontSize: 13, color: T.textSecondary, marginBottom: 4 }}>Your rating</div>
            <div style={{ fontSize: 22 }}>{"⭐".repeat(job.rating)}{"☆".repeat(5 - job.rating)}</div>
          </div>
        </div>

        {/* Receipt */}
        <div style={{
          padding: "22px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 16,
        }}>
          <div style={{ fontSize: 11, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14, fontWeight: 700 }}>Receipt</div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8 }}>
            <span style={{ fontSize: 14, color: T.textSecondary }}>Service charge</span>
            <span style={{ fontSize: 14, fontWeight: 600 }}>{job.cost}</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 8, paddingBottom: 8, borderBottom: `1px solid ${T.lightGray}` }}>
            <span style={{ fontSize: 14, color: T.textSecondary }}>Plumbrr fee</span>
            <span style={{ fontSize: 14, fontWeight: 600, color: T.green }}>$0.00</span>
          </div>
          <div style={{ display: "flex", justifyContent: "space-between" }}>
            <span style={{ fontSize: 16, fontWeight: 700 }}>Total</span>
            <span style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 20, fontWeight: 700 }}>{job.cost}</span>
          </div>
          <div style={{
            marginTop: 14, padding: "10px 14px", borderRadius: 6,
            background: T.offWhite, fontSize: 13, color: T.textSecondary,
          }}>
            The plumber paid a $25 finder's fee. You were never charged by Plumbrr.
          </div>
        </div>

        {/* Actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <BtnPrimary onClick={() => {
            setFormData({ ...formData, issueType: job.issueId, zip: "07060", address: "142 Elm St" });
            setCustomerStep(1);
            navigate("/request");
          }} style={{ flex: 1 }}>Request Again</BtnPrimary>
          <BtnSecondary onClick={() => navigate("/account")} style={{ flex: 1 }}>Back</BtnSecondary>
        </div>
      </div>
    );
  };

  // ============================================================
  // PLUMBER JOB DETAIL VIEW
  // ============================================================
  const PlumberJobDetail = () => {
    const job = selectedPlumberJob;
    if (!job) { navigate("/dashboard"); return null; }
    const uc = URGENCY_COLORS[job.issue.urgency];
    const isAccepted = plumberAcceptedJob && plumberAcceptedJob.id === job.id;

    return (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: `28px ${R.pad}px 80px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        <button onClick={() => navigate("/dashboard")} style={{
          background: "none", border: "none", cursor: "pointer", fontSize: 14, fontWeight: 600,
          color: T.textSecondary, marginBottom: 20, padding: 0, fontFamily: "'DM Sans', sans-serif",
        }}>← Back to Jobs</button>

        {/* Header */}
        <div style={{
          padding: "28px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12,
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 16 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <span style={{ fontSize: 32 }}>{job.issue.icon}</span>
              <div>
                <h2 style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 26, fontWeight: 700, marginBottom: 2 }}>{job.issue.label}</h2>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  <Badge color={uc.bg} textColor={uc.text}>{job.issue.urgency}</Badge>
                  <span style={{ fontSize: 13, color: T.textMuted }}>{job.id} · {job.time}</span>
                </div>
              </div>
            </div>
            {isAccepted && <Badge color={T.green}>Accepted</Badge>}
          </div>

          {/* Full description */}
          <div style={{ padding: "16px 18px", borderRadius: 10, background: T.offWhite, marginBottom: 16 }}>
            <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1px", color: T.textMuted, marginBottom: 8 }}>Customer Description</div>
            <div style={{ fontSize: 15, color: T.text, lineHeight: 1.65 }}>{job.description}</div>
            {job.photos > 0 && (
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                {Array.from({ length: job.photos }).map((_, i) => (
                  <div key={i} style={{
                    width: 72, height: 72, borderRadius: 8, background: T.lightGray,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 22, color: T.textMuted,
                  }}>📷</div>
                ))}
                <div style={{ fontSize: 12, color: T.textMuted, alignSelf: "flex-end" }}>{job.photos} photo{job.photos > 1 ? "s" : ""}</div>
              </div>
            )}
          </div>

          {/* Key details grid */}
          <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: 8 }}>
            {[
              { label: "Distance", val: job.distance, icon: "📍" },
              { label: "Drive Time", val: job.driveTime, icon: "🚗" },
              { label: "Property", val: job.propertyType, icon: job.propertyType === "commercial" ? "🏢" : "🏠" },
              { label: "Submitted", val: job.submitted, icon: "🕐" },
            ].map((d) => (
              <div key={d.label} style={{ padding: "14px 16px", borderRadius: 8, background: T.offWhite, display: "flex", alignItems: "center", gap: 10 }}>
                <span style={{ fontSize: 18 }}>{d.icon}</span>
                <div>
                  <div style={{ fontSize: 11, color: T.textMuted, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.5px" }}>{d.label}</div>
                  <div style={{ fontSize: 15, fontWeight: 700, textTransform: "capitalize" }}>{d.val}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Map */}
        <div style={{ marginBottom: 12 }}>
          <MapView
            height={R.isMobile ? 170 : 200}
            seed={job.id}
            pins={[
              { x: 58, y: 38, icon: "📍", color: T.accent, label: "Customer", size: 30 },
              { x: 26, y: 62, icon: "🔧", color: T.black, label: "You", labelBg: T.black, labelColor: T.white, size: 30 },
            ]}
            route={[{ x: 26, y: 60 }, { x: 35, y: 52 }, { x: 48, y: 44 }, { x: 58, y: 36 }]}
            overlay={
              <>
                <div style={{ position: "absolute", bottom: 10, left: 10, display: "flex", gap: 5, zIndex: 20 }}>
                  <div style={{ padding: "5px 8px", borderRadius: 5, background: T.white, fontSize: 11, fontWeight: 700, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>🔵 Customer</div>
                  <div style={{ padding: "5px 8px", borderRadius: 5, background: T.white, fontSize: 11, fontWeight: 700, boxShadow: "0 1px 4px rgba(0,0,0,0.1)" }}>⚫ You</div>
                </div>
                <div style={{ position: "absolute", top: 10, right: 10, padding: "5px 10px", borderRadius: 5, background: T.white, fontSize: 12, fontWeight: 700, boxShadow: "0 1px 4px rgba(0,0,0,0.1)", zIndex: 20 }}>
                  {job.driveTime} drive
                </div>
              </>
            }
          />
        </div>

        {/* Customer contact card */}
        <div style={{
          padding: "22px", borderRadius: 14, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12,
        }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14 }}>Customer</div>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 14 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <div style={{
                width: 44, height: 44, borderRadius: 10, background: T.offWhite,
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 18, fontWeight: 700, color: T.textSecondary,
              }}>{job.name.charAt(0)}</div>
              <div>
                <div style={{ fontSize: 16, fontWeight: 700 }}>{job.name}</div>
                <div style={{ fontSize: 13, color: T.textSecondary }}>{job.address}, {job.zip}</div>
              </div>
            </div>
          </div>

          {isAccepted ? (
            <div style={{ display: "flex", gap: 8 }}>
              <a href={`tel:${job.phone.replace(/\D/g, "")}`} style={{
                flex: 1, padding: "14px", borderRadius: 8, border: "none", background: T.black, color: T.white,
                textAlign: "center", textDecoration: "none", fontWeight: 700, fontSize: 15,
                fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
              }}>📞 Call {job.phone}</a>
              <a href={`sms:${job.phone.replace(/\D/g, "")}`} style={{
                padding: "14px 20px", borderRadius: 8, border: `2px solid ${T.border}`, background: T.white,
                color: T.text, textAlign: "center", textDecoration: "none", fontWeight: 700, fontSize: 15,
                fontFamily: "'DM Sans', sans-serif", cursor: "pointer",
              }}>💬 Text</a>
            </div>
          ) : (
            <div style={{ padding: "12px 16px", borderRadius: 8, background: T.offWhite, textAlign: "center" }}>
              <span style={{ fontSize: 14, color: T.textMuted }}>Contact info available after accepting</span>
            </div>
          )}
        </div>

        {/* Directions link */}
        {isAccepted && (
          <a href={`https://www.google.com/maps/dir/?api=1&destination=${encodeURIComponent(job.address + ", " + job.zip)}`} target="_blank" rel="noopener noreferrer" style={{
            display: "flex", alignItems: "center", justifyContent: "center", gap: 10,
            padding: "16px", borderRadius: 12, background: T.accent, color: T.white,
            textDecoration: "none", fontWeight: 700, fontSize: 15, marginBottom: 12,
            fontFamily: "'DM Sans', sans-serif",
          }}>
            🗺️ Open Directions in Google Maps
          </a>
        )}

        {/* Finder's fee notice */}
        <div style={{
          padding: "16px 18px", borderRadius: 10, background: T.offWhite, border: `1px solid ${T.lightGray}`,
          marginBottom: 20, display: "flex", alignItems: "center", gap: 12,
        }}>
          <span style={{ fontSize: 20 }}>💳</span>
          <div>
            <div style={{ fontSize: 14, fontWeight: 700 }}>$25 finder's fee</div>
            <div style={{ fontSize: 13, color: T.textSecondary }}>Charged to your account when you accept this job.</div>
          </div>
        </div>

        {/* Accept / Decline buttons */}
        {!isAccepted ? (
          <div>
            {showDeclineConfirm ? (
              <div style={{
                padding: "20px", borderRadius: 12, background: T.redLight, border: `1px solid ${T.red}20`,
                marginBottom: 12, animation: "slideUp 0.25s ease",
              }}>
                <div style={{ fontSize: 15, fontWeight: 700, marginBottom: 4 }}>Decline this job?</div>
                <div style={{ fontSize: 14, color: T.textSecondary, marginBottom: 14 }}>This job will be removed from your queue and offered to other plumbers.</div>
                <div style={{ display: "flex", gap: 8 }}>
                  <button onClick={() => { setShowDeclineConfirm(false); navigate("/dashboard"); }} style={{
                    flex: 1, padding: "12px", borderRadius: 8, border: "none", background: T.red, color: T.white,
                    cursor: "pointer", fontSize: 14, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                  }}>Yes, Decline</button>
                  <button onClick={() => setShowDeclineConfirm(false)} style={{
                    flex: 1, padding: "12px", borderRadius: 8, border: `2px solid ${T.border}`, background: T.white,
                    color: T.text, cursor: "pointer", fontSize: 14, fontWeight: 600, fontFamily: "'DM Sans', sans-serif",
                  }}>Cancel</button>
                </div>
              </div>
            ) : (
              <div style={{ display: "flex", gap: 10 }}>
                <BtnPrimary onClick={() => handlePlumberAccept(job)} style={{ flex: 2 }}>Accept Job →</BtnPrimary>
                <button onClick={() => setShowDeclineConfirm(true)} style={{
                  flex: 1, padding: "14px", borderRadius: 8, border: `2px solid ${T.border}`, background: T.white,
                  color: T.textSecondary, cursor: "pointer", fontSize: 14, fontWeight: 600,
                  fontFamily: "'DM Sans', sans-serif", transition: "all 0.15s",
                }} onMouseEnter={(e) => { e.target.style.borderColor = T.red; e.target.style.color = T.red; }}
                   onMouseLeave={(e) => { e.target.style.borderColor = T.border; e.target.style.color = T.textSecondary; }}>
                  Decline
                </button>
              </div>
            )}
          </div>
        ) : (
          <div>
            {/* Status progression */}
            <div style={{ padding: "20px", borderRadius: 12, background: T.white, border: `1px solid ${T.lightGray}`, marginBottom: 12 }}>
              <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "1.5px", color: T.textMuted, marginBottom: 14 }}>Job Status</div>
              <div style={{ display: "flex", gap: 4, marginBottom: 16 }}>
                {PLUMBER_STATUS_FLOW.map((s, i) => {
                  const idx = PLUMBER_STATUS_FLOW.indexOf(plumberJobStatus);
                  const done = i < idx;
                  const active = i === idx;
                  const upcoming = i > idx;
                  return (
                    <div key={s} style={{ flex: 1, textAlign: "center" }}>
                      <div style={{
                        height: 5, borderRadius: 3, marginBottom: 8,
                        background: done ? T.green : active ? T.accent : T.lightGray,
                        transition: "background 0.3s",
                      }} />
                      <div style={{
                        width: 28, height: 28, borderRadius: "50%", margin: "0 auto 4px",
                        background: done ? T.green : active ? T.accent : T.offWhite,
                        border: upcoming ? `2px solid ${T.lightGray}` : "none",
                        display: "flex", alignItems: "center", justifyContent: "center",
                        fontSize: 12, color: done || active ? T.white : T.textMuted, fontWeight: 700,
                      }}>{done ? "✓" : i + 1}</div>
                      <span style={{ fontSize: 11, fontWeight: active ? 700 : 500, color: active ? T.text : T.textMuted }}>{s}</span>
                    </div>
                  );
                })}
              </div>

              {/* On-site timer */}
              {plumberJobStatus === "Arrived" && (
                <div style={{
                  padding: "14px 18px", borderRadius: 10, background: T.offWhite,
                  display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 14,
                }}>
                  <div>
                    <div style={{ fontSize: 12, color: T.textMuted, fontWeight: 600 }}>Time on site</div>
                    <div style={{ fontFamily: "'Source Serif 4', Georgia, serif", fontSize: 28, fontWeight: 700 }}>
                      {Math.floor(onSiteTimer / 60)}:{(onSiteTimer % 60).toString().padStart(2, "0")}
                    </div>
                  </div>
                  <Pulse color={T.green} />
                </div>
              )}

              <button onClick={advancePlumberStatus} style={{
                width: "100%", padding: "15px", borderRadius: 8, border: "none",
                background: plumberJobStatus === "Arrived" ? T.green : T.black,
                color: T.white, cursor: "pointer", fontSize: 15, fontWeight: 700,
                fontFamily: "'DM Sans', sans-serif",
              }}>
                {plumberJobStatus === "Accepted" && "🚗 I'm on my way — Mark En Route"}
                {plumberJobStatus === "En Route" && "📍 I've arrived — Mark Arrived"}
                {plumberJobStatus === "Arrived" && "✓ Job done — Mark Complete"}
              </button>
            </div>
          </div>
        )}
      </div>
    );
  };

  // ============================================================
  // PLUMBER MAP VIEW — Phase 6
  // ============================================================
  const PlumberMapView = () => {
    const [selectedMapJob, setSelectedMapJob] = useState(null);

    // Pin positions for each mock job (deterministic)
    const jobPins = plumberMockJobs.filter(j => !plumberAcceptedJob || j.id !== plumberAcceptedJob.id).map((job, i) => ({
      x: [35, 58, 72][i], y: [30, 55, 22][i],
      icon: job.issue.icon, color: URGENCY_COLORS[job.issue.urgency].bg,
      label: job.distance, size: 34, job,
    }));

    return (
      <div style={{ padding: `0 0 80px` }}>
        {/* Full map */}
        <div style={{ position: "relative" }}>
          <MapView
            height={R.isMobile ? 340 : 420}
            seed="dashboard-map"
            pins={[
              { x: 48, y: 50, icon: "🔧", color: T.black, label: "You", labelBg: T.black, labelColor: T.white, size: 36 },
              ...jobPins.map(p => ({
                ...p, label: undefined,
                size: selectedMapJob && selectedMapJob.id === p.job.id ? 38 : 32,
              })),
            ]}
            route={selectedMapJob ? [
              { x: 48, y: 48 },
              { x: (48 + jobPins.find(p => p.job.id === selectedMapJob.id)?.x) / 2, y: (48 + jobPins.find(p => p.job.id === selectedMapJob.id)?.y) / 2 },
              { x: jobPins.find(p => p.job.id === selectedMapJob.id)?.x, y: jobPins.find(p => p.job.id === selectedMapJob.id)?.y - 2 },
            ] : undefined}
            overlay={
              <>
                {/* Job distance labels */}
                {jobPins.map((p, i) => (
                  <div key={i} onClick={() => setSelectedMapJob(selectedMapJob?.id === p.job.id ? null : p.job)} style={{
                    position: "absolute", top: `${p.y + 5}%`, left: `${p.x}%`, transform: "translateX(-50%)",
                    padding: "3px 8px", borderRadius: 4, cursor: "pointer", zIndex: 15,
                    background: selectedMapJob?.id === p.job.id ? T.black : T.white,
                    color: selectedMapJob?.id === p.job.id ? T.white : T.text,
                    fontSize: 10, fontWeight: 700, boxShadow: "0 1px 4px rgba(0,0,0,0.12)",
                    transition: "all 0.15s",
                  }}>{p.job.distance}</div>
                ))}

                {/* Radius circle */}
                <div style={{
                  position: "absolute", top: "50%", left: "48%", transform: "translate(-50%, -50%)",
                  width: "70%", height: "70%", borderRadius: "50%",
                  border: `2px dashed rgba(0,0,0,0.08)`, zIndex: 1,
                }} />
                <div style={{
                  position: "absolute", top: "18%", left: "48%", transform: "translateX(-50%)",
                  fontSize: 10, color: T.textMuted, fontWeight: 600, zIndex: 15,
                }}>{plumberProfile.radius}mi radius</div>

                {/* Active job overlay */}
                {plumberAcceptedJob && (
                  <div style={{
                    position: "absolute", top: 10, left: 10, padding: "8px 12px", borderRadius: 8,
                    background: T.white, boxShadow: "0 2px 8px rgba(0,0,0,0.1)", zIndex: 20,
                    display: "flex", alignItems: "center", gap: 8,
                  }}>
                    <Pulse color={T.green} />
                    <span style={{ fontSize: 12, fontWeight: 700 }}>Active: {plumberAcceptedJob.issue.icon} {plumberAcceptedJob.address}</span>
                  </div>
                )}
              </>
            }
          />
        </div>

        {/* Job list below map */}
        <div style={{ padding: `16px ${R.pad}px` }}>
          {selectedMapJob ? (
            <div style={{
              padding: "18px 20px", borderRadius: 12, background: T.white, border: `2px solid ${T.black}`,
              animation: "slideUp 0.2s ease",
            }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
                  <span style={{ fontSize: 24 }}>{selectedMapJob.issue.icon}</span>
                  <div>
                    <div style={{ fontSize: 15, fontWeight: 700 }}>{selectedMapJob.issue.label}</div>
                    <div style={{ fontSize: 12, color: T.textMuted }}>{selectedMapJob.id} · {selectedMapJob.time}</div>
                  </div>
                </div>
                <div style={{ textAlign: "right" }}>
                  <Badge color={URGENCY_COLORS[selectedMapJob.issue.urgency].bg}>{selectedMapJob.issue.urgency}</Badge>
                </div>
              </div>
              <div style={{ padding: "8px 12px", borderRadius: 8, background: T.offWhite, fontSize: 13, color: T.textSecondary, lineHeight: 1.5, marginBottom: 12 }}>
                {selectedMapJob.description.length > 100 ? selectedMapJob.description.slice(0, 100) + "..." : selectedMapJob.description}
              </div>
              <div style={{ display: "flex", gap: 12, fontSize: 13, color: T.textMuted, marginBottom: 14 }}>
                <span>📍 {selectedMapJob.distance}</span>
                <span>🚗 {selectedMapJob.driveTime}</span>
                <span>{selectedMapJob.propertyType === "commercial" ? "🏢" : "🏠"} {selectedMapJob.propertyType}</span>
              </div>
              <div style={{ display: "flex", gap: 8 }}>
                <BtnPrimary onClick={() => { setSelectedPlumberJob(selectedMapJob); navigate("/dashboard/job"); }} style={{ flex: 1 }}>View Details</BtnPrimary>
                <button onClick={() => handlePlumberAccept(selectedMapJob)} style={{
                  flex: 1, padding: "12px", borderRadius: 8, border: `2px solid ${T.success}`,
                  background: T.successLight, color: T.success, cursor: "pointer",
                  fontSize: 14, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
                }}>Accept</button>
              </div>
            </div>
          ) : (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div style={{ fontSize: 13, color: T.textMuted }}>
                {jobPins.length} job{jobPins.length !== 1 ? "s" : ""} nearby · Tap a pin to view details
              </div>
            </div>
          )}
        </div>
      </div>
    );
  };

  // ============================================================
  // PLUMBER PUBLIC PROFILE — Phase 7.1 + 7.2
  // ============================================================
  const PlumberPublicProfile = () => {
    const plumber = MOCK_PLUMBERS.find(p => p.id === viewingPlumberProfile);
    const profile = PLUMBER_PROFILES[viewingPlumberProfile];
    const reviews = MOCK_REVIEWS.filter(r => r.plumberId === viewingPlumberProfile);
    if (!plumber || !profile) { navigate("/"); return null; }

    const BADGE_STYLES = {
      "Licensed": { icon: "📜", bg: "#EBF1FE", color: T.accent },
      "Insured": { icon: "🛡️", bg: T.successLight, color: T.success },
      "Background Checked": { icon: "✅", bg: "#F0FFF4", color: "#2D7D46" },
    };

    const overallAvg = Object.values(profile.ratings).reduce((a, b) => a + b, 0) / Object.keys(profile.ratings).length;

    return (
      <div style={{ maxWidth: 640, margin: "0 auto", padding: `28px ${R.pad}px 60px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        <BtnGhost onClick={() => {
          setViewingPlumberProfile(null);
          if (route === "/plumber/profile") window.history.back();
        }} style={{ marginBottom: 20 }}>← Back</BtnGhost>

        {/* Header card */}
        <Card style={{ marginBottom: 12, padding: R.isMobile ? 20 : 28 }}>
          <div style={{ display: "flex", gap: 16, alignItems: R.isMobile ? "flex-start" : "center", flexDirection: R.isMobile ? "column" : "row" }}>
            <Avatar initials={plumber.photo} size={R.isMobile ? 64 : 72} radius={16} />
            <div style={{ flex: 1 }}>
              <h2 style={{ ...TYPE.h1, fontSize: R.isMobile ? 22 : 26, marginBottom: 4 }}>{plumber.name}</h2>
              <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
                <span style={{ fontSize: 15, fontWeight: 700 }}>⭐ {plumber.rating}</span>
                <span style={{ fontSize: 14, color: T.textSecondary }}>{plumber.jobs} jobs</span>
                <span style={{ fontSize: 14, color: T.textSecondary }}>{plumber.responseTime} avg</span>
                <span style={{ fontSize: 14, color: T.textSecondary }}>{profile.yearsExp} years</span>
              </div>
            </div>
          </div>

          {/* Verified badges */}
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginTop: 16 }}>
            {profile.badges.map(b => {
              const bs = BADGE_STYLES[b] || {};
              return (
                <div key={b} style={{
                  display: "flex", alignItems: "center", gap: 6,
                  padding: "6px 12px", borderRadius: 6,
                  background: bs.bg, fontSize: 13, fontWeight: 600, color: bs.color,
                }}>{bs.icon} {b}</div>
              );
            })}
          </div>

          {/* Bio */}
          <p style={{ ...TYPE.body, color: T.textSecondary, lineHeight: 1.65, marginTop: 16 }}>{profile.bio}</p>
        </Card>

        {/* Category ratings */}
        <Card style={{ marginBottom: 12 }}>
          <SectionLabel>Ratings Breakdown</SectionLabel>
          <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 18 }}>
            <div style={{ textAlign: "center" }}>
              <div style={{ ...TYPE.display, fontSize: 42 }}>{overallAvg.toFixed(1)}</div>
              <div style={{ fontSize: 12, color: T.textMuted }}>{reviews.length} reviews</div>
            </div>
            <div style={{ flex: 1 }}>
              {Object.entries(profile.ratings).map(([cat, val]) => (
                <div key={cat} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                  <span style={{ ...TYPE.caption, color: T.textSecondary, width: 100, textTransform: "capitalize" }}>{cat}</span>
                  <div style={{ flex: 1, height: 6, borderRadius: 3, background: T.offWhite, overflow: "hidden" }}>
                    <div style={{ width: `${(val / 5) * 100}%`, height: "100%", borderRadius: 3, background: val >= 4.5 ? T.success : val >= 3.5 ? T.warning : T.error, transition: "width 0.5s ease" }} />
                  </div>
                  <span style={{ ...TYPE.caption, fontWeight: 700, width: 28, textAlign: "right" }}>{val}</span>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Service types */}
        <Card style={{ marginBottom: 12 }}>
          <SectionLabel>Services Offered</SectionLabel>
          <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
            {profile.serviceTypes.map(sid => {
              const s = SERVICE_TYPES.find(st => st.id === sid);
              return s ? (
                <div key={sid} style={{
                  padding: "8px 14px", borderRadius: 6, background: T.offWhite,
                  display: "flex", alignItems: "center", gap: 6,
                  fontSize: 13, fontWeight: 600,
                }}>{s.icon} {s.label}</div>
              ) : null;
            })}
          </div>
        </Card>

        {/* Portfolio */}
        {profile.portfolio.length > 0 && (
          <Card style={{ marginBottom: 12 }}>
            <SectionLabel>Portfolio</SectionLabel>
            <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "1fr" : "repeat(2, 1fr)", gap: 10 }}>
              {profile.portfolio.map((p, i) => (
                <div key={i} style={{ padding: 14, borderRadius: 8, background: T.offWhite }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
                      <span style={{ fontSize: 28 }}>{p.before}</span>
                      <span style={{ fontSize: 14, color: T.textMuted }}>→</span>
                      <span style={{ fontSize: 28 }}>{p.after}</span>
                    </div>
                  </div>
                  <div style={{ ...TYPE.caption, color: T.textSecondary }}>{p.desc}</div>
                </div>
              ))}
            </div>
          </Card>
        )}

        {/* License info */}
        <Card style={{ marginBottom: 12 }}>
          <SectionLabel>License & Verification</SectionLabel>
          {[
            ["License #", profile.license],
            ["State", profile.licenseState],
            ["Experience", `${profile.yearsExp} years`],
            ["Member Since", "2024"],
          ].map(([l, v]) => (
            <div key={l} style={{ display: "flex", justifyContent: "space-between", padding: "8px 0", borderBottom: `1px solid ${T.offWhite}` }}>
              <span style={{ ...TYPE.bodySmall, color: T.textSecondary }}>{l}</span>
              <span style={{ ...TYPE.bodySmall, fontWeight: 600 }}>{v}</span>
            </div>
          ))}
        </Card>

        {/* Reviews */}
        <Card style={{ marginBottom: 12 }}>
          <SectionLabel>Reviews ({reviews.length})</SectionLabel>
          {reviews.length === 0 && (
            <div style={{ textAlign: "center", padding: "24px 0", color: T.textMuted, fontSize: 14 }}>No reviews yet</div>
          )}
          {reviews.map((rev, i) => (
            <div key={rev.id} style={{ padding: "16px 0", borderBottom: i < reviews.length - 1 ? `1px solid ${T.offWhite}` : "none" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
                  <Avatar initials={rev.author.charAt(0)} size={28} bg={T.offWhite} color={T.text} radius={8} />
                  <span style={{ ...TYPE.bodySmall, fontWeight: 600 }}>{rev.author}</span>
                </div>
                <span style={{ ...TYPE.caption, color: T.textMuted }}>{rev.date}</span>
              </div>
              <div style={{ display: "flex", gap: 2, marginBottom: 6 }}>
                {[1,2,3,4,5].map(s => (
                  <span key={s} style={{ fontSize: 14, opacity: s <= rev.rating ? 1 : 0.2 }}>⭐</span>
                ))}
              </div>
              <p style={{ ...TYPE.bodySmall, color: T.textSecondary, lineHeight: 1.6 }}>{rev.text}</p>
              {/* Category mini-bars */}
              <div style={{ display: "flex", gap: 12, marginTop: 8, flexWrap: "wrap" }}>
                {Object.entries(rev.categories).map(([cat, val]) => (
                  <div key={cat} style={{ display: "flex", alignItems: "center", gap: 4 }}>
                    <span style={{ fontSize: 10, color: T.textMuted, textTransform: "capitalize" }}>{cat}</span>
                    <div style={{ width: 40, height: 4, borderRadius: 2, background: T.offWhite, overflow: "hidden" }}>
                      <div style={{ width: `${(val / 5) * 100}%`, height: "100%", borderRadius: 2, background: val >= 4 ? T.success : T.warning }} />
                    </div>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </Card>

        {/* Request this plumber */}
        <BtnPrimary onClick={() => { navigate("/request"); }} style={{ width: "100%" }}>Request This Plumber</BtnPrimary>
      </div>
    );
  };

  // ============================================================
  // SAFETY MODALS — Phase 7.3
  // ============================================================
  const ShareJobModal = () => {
    if (!showShareJob) return null;
    const shareUrl = `plumbrr.app/track/${submittedJob?.id || "JOB-DEMO"}`;
    const [copied, setCopied] = useState(false);

    return (
      <div onClick={() => setShowShareJob(false)} style={{
        position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
        animation: "fadeIn 0.15s ease",
      }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          width: R.isMobile ? "90%" : 420, padding: 28, borderRadius: 16,
          background: T.white, animation: "slideUp 0.25s ease",
        }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
            <h3 style={{ ...TYPE.h2 }}>Share Job Status</h3>
            <button onClick={() => setShowShareJob(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: T.textMuted }}>×</button>
          </div>
          <p style={{ ...TYPE.bodySmall, color: T.textSecondary, lineHeight: 1.6, marginBottom: 16 }}>
            Share a link with a friend or family member so they can see your plumber's details and live ETA.
          </p>

          <div style={{
            display: "flex", alignItems: "center", gap: 8, padding: "12px 14px",
            borderRadius: 8, background: T.offWhite, border: `1px solid ${T.borderLight}`, marginBottom: 16,
          }}>
            <span style={{ flex: 1, fontSize: 13, fontWeight: 600, color: T.text, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{shareUrl}</span>
            <button onClick={() => { setCopied(true); setTimeout(() => setCopied(false), 2000); }} style={{
              padding: "6px 14px", borderRadius: 6, border: "none",
              background: copied ? T.success : T.black, color: T.white,
              cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif",
              transition: "background 0.2s",
            }}>{copied ? "Copied!" : "Copy"}</button>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 8 }}>
            {[
              { label: "Text", icon: "💬", color: T.success },
              { label: "Email", icon: "📧", color: T.accent },
              { label: "WhatsApp", icon: "📱", color: "#25D366" },
            ].map(opt => (
              <button key={opt.label} onClick={() => setShowShareJob(false)} style={{
                padding: "14px 8px", borderRadius: 8, border: `1px solid ${T.borderLight}`,
                background: T.white, cursor: "pointer", textAlign: "center",
                fontFamily: "'DM Sans', sans-serif", transition: "border-color 0.15s",
              }} onMouseEnter={(e) => { e.currentTarget.style.borderColor = T.black; }}
                 onMouseLeave={(e) => { e.currentTarget.style.borderColor = T.borderLight; }}>
                <div style={{ fontSize: 22, marginBottom: 4 }}>{opt.icon}</div>
                <div style={{ fontSize: 12, fontWeight: 600, color: T.textSecondary }}>{opt.label}</div>
              </button>
            ))}
          </div>
        </div>
      </div>
    );
  };

  const IncidentReportModal = () => {
    if (!showIncidentReport) return null;
    return (
      <div onClick={() => { setShowIncidentReport(false); setIncidentSubmitted(false); }} style={{
        position: "fixed", inset: 0, zIndex: 200, background: "rgba(0,0,0,0.5)",
        display: "flex", alignItems: "center", justifyContent: "center",
        animation: "fadeIn 0.15s ease",
      }}>
        <div onClick={(e) => e.stopPropagation()} style={{
          width: R.isMobile ? "90%" : 440, padding: 28, borderRadius: 16,
          background: T.white, animation: "slideUp 0.25s ease",
        }}>
          {incidentSubmitted ? (
            <div style={{ textAlign: "center", padding: "16px 0" }}>
              <div style={{ fontSize: 48, marginBottom: 12 }}>✅</div>
              <h3 style={{ ...TYPE.h2, marginBottom: 8 }}>Report Submitted</h3>
              <p style={{ ...TYPE.bodySmall, color: T.textSecondary, lineHeight: 1.6, marginBottom: 20 }}>
                Our safety team will review within 30 minutes. If you're in immediate danger, call 911.
              </p>
              <BtnPrimary onClick={() => { setShowIncidentReport(false); setIncidentSubmitted(false); setIncidentText(""); }}>Close</BtnPrimary>
            </div>
          ) : (
            <>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 18 }}>
                <h3 style={{ ...TYPE.h2, color: T.error }}>⚠️ Report an Incident</h3>
                <button onClick={() => setShowIncidentReport(false)} style={{ background: "none", border: "none", fontSize: 20, cursor: "pointer", color: T.textMuted }}>×</button>
              </div>
              <p style={{ ...TYPE.bodySmall, color: T.textSecondary, lineHeight: 1.6, marginBottom: 14 }}>
                If you feel unsafe or need to report an issue with your plumber, describe what happened below. We take every report seriously.
              </p>

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap", marginBottom: 14 }}>
                {["Unprofessional behavior", "No-show", "Property damage", "Safety concern", "Other"].map(tag => (
                  <button key={tag} onClick={() => setIncidentText(prev => prev ? prev + `, ${tag}` : tag)} style={{
                    padding: "6px 12px", borderRadius: 6, border: `1px solid ${T.borderLight}`,
                    background: T.offWhite, cursor: "pointer", fontSize: 12, fontWeight: 600,
                    color: T.textSecondary, fontFamily: "'DM Sans', sans-serif",
                  }}>{tag}</button>
                ))}
              </div>

              <textarea value={incidentText} onChange={(e) => setIncidentText(e.target.value)}
                placeholder="Describe the incident..." rows={4}
                style={{
                  width: "100%", padding: "12px 14px", borderRadius: 8, border: `2px solid ${T.borderLight}`,
                  background: T.white, color: T.text, fontSize: 14, resize: "none", outline: "none",
                  fontFamily: "'DM Sans', sans-serif", marginBottom: 16,
                }} />

              <div style={{ padding: "10px 14px", borderRadius: 8, background: T.errorLight, marginBottom: 16 }}>
                <div style={{ fontSize: 13, color: T.error, fontWeight: 600 }}>
                  🚨 If you are in immediate danger, call 911
                </div>
              </div>

              <div style={{ display: "flex", gap: 10 }}>
                <BtnPrimary onClick={() => setIncidentSubmitted(true)} disabled={!incidentText.trim()} style={{ flex: 1, background: T.error }}>Submit Report</BtnPrimary>
                <BtnSecondary onClick={() => setShowIncidentReport(false)} style={{ flex: 1 }}>Cancel</BtnSecondary>
              </div>
            </>
          )}
        </div>
      </div>
    );
  };

  // ============================================================
  // ADMIN DASHBOARD — Phase 8
  // ============================================================
  const AdminDashboard = () => {
    const [adminTab, setAdminTab] = useState("ops"); // ops | plumbers | revenue
    const [plumberFilter, setPlumberFilter] = useState("all"); // all | pending | approved | suspended

    const unaccepted = ADMIN_ACTIVE_JOBS.filter(j => !j.plumber);
    const flagged = unaccepted.filter(j => parseInt(j.age) >= 15);

    // Ops Tab
    const OpsView = () => (
      <div>
        {/* Stats row */}
        <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 8, marginBottom: 16 }}>
          {[
            { label: "Active Jobs", val: ADMIN_ACTIVE_JOBS.filter(j => j.status !== "Completed").length, color: T.accent },
            { label: "Searching", val: unaccepted.length, color: T.warning },
            { label: "Flagged (>15m)", val: flagged.length, color: flagged.length > 0 ? T.error : T.success },
            { label: "Completed Today", val: ADMIN_ACTIVE_JOBS.filter(j => j.status === "Completed").length, color: T.success },
          ].map(s => (
            <Card key={s.label} style={{ textAlign: "center", padding: 16 }}>
              <div style={{ ...TYPE.display, fontSize: 28, color: s.color }}>{s.val}</div>
              <div style={{ ...TYPE.caption, color: T.textMuted, marginTop: 2 }}>{s.label}</div>
            </Card>
          ))}
        </div>

        {/* Live map */}
        <Card style={{ marginBottom: 16, padding: 0, overflow: "hidden" }}>
          <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.borderLight}` }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
              <SectionLabel style={{ marginBottom: 0 }}>Live Operations Map</SectionLabel>
              <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                <Pulse color={T.success} /> <span style={{ ...TYPE.caption, color: T.textMuted }}>Real-time</span>
              </div>
            </div>
          </div>
          <MapView
            height={R.isMobile ? 220 : 300}
            seed="admin-ops"
            pins={ADMIN_ACTIVE_JOBS.filter(j => j.status !== "Completed").map(j => ({
              x: j.x, y: j.y, icon: j.icon, size: 28,
              color: j.status === "Searching" ? (parseInt(j.age) >= 15 ? T.error : T.warning) : j.status === "En Route" ? T.accent : T.success,
              label: j.status === "Searching" ? j.age : j.plumber?.split(" ")[0]?.split("'")[0],
              labelBg: j.status === "Searching" ? (parseInt(j.age) >= 15 ? T.error : T.warning) : T.white,
              labelColor: j.status === "Searching" ? T.white : T.text,
              animate: j.status === "Searching",
            }))}
            overlay={
              <div style={{ position: "absolute", bottom: 10, left: 10, display: "flex", gap: 4, zIndex: 20, flexWrap: "wrap" }}>
                {[
                  { color: T.warning, label: "Searching" },
                  { color: T.error, label: "Flagged" },
                  { color: T.accent, label: "En Route" },
                  { color: T.success, label: "On Site" },
                ].map(l => (
                  <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 4, padding: "3px 8px", borderRadius: 4, background: T.white, fontSize: 10, fontWeight: 600, boxShadow: "0 1px 3px rgba(0,0,0,0.08)" }}>
                    <span style={{ width: 8, height: 8, borderRadius: "50%", background: l.color, display: "inline-block" }} />
                    {l.label}
                  </div>
                ))}
              </div>
            }
          />
        </Card>

        {/* Job queue */}
        <Card style={{ padding: 0 }}>
          <div style={{ padding: "14px 18px", borderBottom: `1px solid ${T.borderLight}` }}>
            <SectionLabel style={{ marginBottom: 0 }}>Job Queue</SectionLabel>
          </div>
          {ADMIN_ACTIVE_JOBS.sort((a, b) => {
            const statusOrder = { Searching: 0, "En Route": 1, Arrived: 2, Completed: 3 };
            return (statusOrder[a.status] || 0) - (statusOrder[b.status] || 0);
          }).map((job, i) => {
            const isFlagged = !job.plumber && parseInt(job.age) >= 15;
            return (
              <div key={job.id} style={{
                padding: "14px 18px", borderBottom: i < ADMIN_ACTIVE_JOBS.length - 1 ? `1px solid ${T.offWhite}` : "none",
                display: "flex", alignItems: "center", gap: 12,
                background: isFlagged ? T.errorLight : "transparent",
              }}>
                <span style={{ fontSize: 20 }}>{job.icon}</span>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap" }}>
                    <span style={{ ...TYPE.bodySmall, fontWeight: 700 }}>{job.issue}</span>
                    <Badge color={URGENCY_COLORS[job.urgency].bg} style={{ fontSize: 8 }}>{job.urgency}</Badge>
                    {isFlagged && <Badge color={T.error} style={{ fontSize: 8 }}>⚠ FLAGGED</Badge>}
                  </div>
                  <div style={{ ...TYPE.caption, color: T.textSecondary, marginTop: 1 }}>
                    {job.customer} · {job.zip} · {job.age} ago
                  </div>
                </div>
                <div style={{ textAlign: "right", flexShrink: 0 }}>
                  <Badge color={
                    job.status === "Searching" ? T.warning :
                    job.status === "En Route" ? T.accent :
                    job.status === "Arrived" ? T.success :
                    T.textMuted
                  } size="md">{job.status}</Badge>
                  {job.plumber && <div style={{ ...TYPE.micro, color: T.textMuted, marginTop: 3 }}>{job.plumber}</div>}
                </div>
              </div>
            );
          })}
        </Card>
      </div>
    );

    // Plumbers Tab
    const PlumbersView = () => {
      const filtered = plumberFilter === "all" ? ADMIN_PLUMBER_APPS : ADMIN_PLUMBER_APPS.filter(p => p.status === plumberFilter);
      const counts = { all: ADMIN_PLUMBER_APPS.length, pending: ADMIN_PLUMBER_APPS.filter(p => p.status === "pending").length, approved: ADMIN_PLUMBER_APPS.filter(p => p.status === "approved").length, suspended: ADMIN_PLUMBER_APPS.filter(p => p.status === "suspended").length };

      return (
        <div>
          {/* Filter tabs */}
          <div style={{ display: "flex", gap: 4, padding: 4, background: T.offWhite, borderRadius: 8, marginBottom: 16 }}>
            {["all", "pending", "approved", "suspended"].map(f => (
              <button key={f} onClick={() => setPlumberFilter(f)} style={{
                flex: 1, padding: "9px 0", borderRadius: 6, border: "none", cursor: "pointer",
                fontFamily: "'DM Sans', sans-serif", fontSize: 13, fontWeight: 600,
                background: plumberFilter === f ? T.white : "transparent",
                color: plumberFilter === f ? T.text : T.textMuted,
                boxShadow: plumberFilter === f ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
                textTransform: "capitalize",
              }}>{f} ({counts[f]})</button>
            ))}
          </div>

          {/* Plumber cards */}
          {filtered.map(p => (
            <Card key={p.id} style={{ marginBottom: 10, padding: R.isMobile ? 16 : 20 }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", marginBottom: 10 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                  <Avatar initials={p.name.split(" ").map(w => w[0]).join("").slice(0, 2)} size={40} radius={10}
                    bg={p.status === "suspended" ? T.textMuted : p.status === "pending" ? T.warning : T.black} />
                  <div>
                    <div style={{ ...TYPE.bodySmall, fontWeight: 700 }}>{p.name}</div>
                    <div style={{ ...TYPE.caption, color: T.textSecondary }}>{p.owner} · {p.exp} yrs · {p.state}</div>
                  </div>
                </div>
                <Badge color={
                  p.status === "pending" ? T.warning :
                  p.status === "approved" ? T.success :
                  T.error
                } size="md">{p.status}</Badge>
              </div>

              {p.status !== "pending" && p.rating && (
                <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "repeat(2, 1fr)" : "repeat(4, 1fr)", gap: 6, marginBottom: 10 }}>
                  {[
                    { label: "Rating", val: `⭐ ${p.rating}` },
                    { label: "Jobs", val: p.jobs },
                    { label: "Accept Rate", val: p.acceptance },
                    { label: "Avg Response", val: p.avgResponse },
                  ].map(s => (
                    <div key={s.label} style={{ padding: "8px 10px", borderRadius: 6, background: T.offWhite, textAlign: "center" }}>
                      <div style={{ ...TYPE.micro, color: T.textMuted, textTransform: "uppercase", fontWeight: 700 }}>{s.label}</div>
                      <div style={{ ...TYPE.bodySmall, fontWeight: 700, marginTop: 1 }}>{s.val}</div>
                    </div>
                  ))}
                </div>
              )}

              <div style={{ display: "flex", gap: 6, flexWrap: "wrap" }}>
                {p.status === "pending" && (
                  <>
                    <button style={{ padding: "8px 16px", borderRadius: 6, border: "none", background: T.success, color: T.white, cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✓ Approve</button>
                    <button style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${T.error}`, background: T.white, color: T.error, cursor: "pointer", fontSize: 12, fontWeight: 700, fontFamily: "'DM Sans', sans-serif" }}>✕ Reject</button>
                  </>
                )}
                {p.status === "approved" && (
                  <button style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${T.error}40`, background: T.white, color: T.error, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Suspend</button>
                )}
                {p.status === "suspended" && (
                  <button style={{ padding: "8px 16px", borderRadius: 6, border: `1px solid ${T.success}`, background: T.white, color: T.success, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Reactivate</button>
                )}
                <div style={{ ...TYPE.caption, color: T.textMuted, display: "flex", alignItems: "center" }}>License: {p.license} · Applied {p.applied}</div>
              </div>
            </Card>
          ))}
        </div>
      );
    };

    // Revenue Tab
    const RevenueView = () => {
      const maxRev = Math.max(...ADMIN_REVENUE.daily.map(d => d.revenue));
      const funnel = ADMIN_REVENUE.funnel;
      const funnelSteps = [
        { label: "Submitted", val: funnel.submitted, pct: 100 },
        { label: "Notified", val: funnel.notified, pct: Math.round(funnel.notified / funnel.submitted * 100) },
        { label: "Accepted", val: funnel.accepted, pct: Math.round(funnel.accepted / funnel.submitted * 100) },
        { label: "Completed", val: funnel.completed, pct: Math.round(funnel.completed / funnel.submitted * 100) },
      ];

      return (
        <div>
          {/* Top-line stats */}
          <div style={{ display: "grid", gridTemplateColumns: R.isMobile ? "repeat(2, 1fr)" : "repeat(5, 1fr)", gap: 8, marginBottom: 16 }}>
            {[
              { label: "This Week", val: ADMIN_REVENUE.totals.week, color: T.success },
              { label: "This Month", val: ADMIN_REVENUE.totals.month, color: T.success },
              { label: "All Time", val: ADMIN_REVENUE.totals.allTime, color: T.text },
              { label: "Active Plumbers", val: ADMIN_REVENUE.totals.plumbers, color: T.accent },
              { label: "Markets", val: ADMIN_REVENUE.totals.markets, color: T.accent },
            ].map(s => (
              <Card key={s.label} style={{ textAlign: "center", padding: 14 }}>
                <div style={{ ...TYPE.display, fontSize: R.isMobile ? 20 : 24, color: s.color }}>{s.val}</div>
                <div style={{ ...TYPE.micro, color: T.textMuted, marginTop: 2, textTransform: "uppercase", fontWeight: 700, letterSpacing: "0.5px" }}>{s.label}</div>
              </Card>
            ))}
          </div>

          {/* Daily revenue chart */}
          <Card style={{ marginBottom: 16 }}>
            <SectionLabel>Daily Finder's Fee Revenue (Last 7 Days)</SectionLabel>
            <div style={{ display: "flex", alignItems: "flex-end", gap: 6, height: 140, marginTop: 12 }}>
              {ADMIN_REVENUE.daily.map((d) => (
                <div key={d.date} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
                  <span style={{ ...TYPE.micro, fontWeight: 600, color: T.text }}>${d.revenue}</span>
                  <div style={{
                    width: "100%", borderRadius: "4px 4px 0 0",
                    height: `${(d.revenue / maxRev) * 90}px`,
                    background: d.revenue === maxRev ? T.success : T.borderLight,
                    transition: "height 0.4s ease",
                    position: "relative",
                  }}>
                    <div style={{ position: "absolute", bottom: 0, left: 0, right: 0, height: `${(d.completed / d.jobs) * 100}%`, background: d.revenue === maxRev ? T.success : T.accent, borderRadius: "4px 4px 0 0", opacity: 0.6 }} />
                  </div>
                  <div>
                    <div style={{ ...TYPE.micro, color: T.textMuted }}>{d.date}</div>
                    <div style={{ ...TYPE.micro, color: T.textSecondary, fontWeight: 600 }}>{d.jobs} jobs</div>
                  </div>
                </div>
              ))}
            </div>
          </Card>

          {/* Conversion funnel */}
          <Card style={{ marginBottom: 16 }}>
            <SectionLabel>Conversion Funnel (This Month)</SectionLabel>
            <div style={{ marginTop: 12 }}>
              {funnelSteps.map((step, i) => (
                <div key={step.label} style={{ marginBottom: i < funnelSteps.length - 1 ? 8 : 0 }}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
                    <span style={{ ...TYPE.bodySmall, fontWeight: 600 }}>{step.label}</span>
                    <span style={{ ...TYPE.bodySmall, fontWeight: 700 }}>{step.val} <span style={{ color: T.textMuted, fontWeight: 400 }}>({step.pct}%)</span></span>
                  </div>
                  <div style={{ height: 8, borderRadius: 4, background: T.offWhite, overflow: "hidden" }}>
                    <div style={{
                      width: `${step.pct}%`, height: "100%", borderRadius: 4,
                      background: i === funnelSteps.length - 1 ? T.success : T.accent,
                      transition: "width 0.6s ease",
                    }} />
                  </div>
                </div>
              ))}
              <div style={{ marginTop: 12, padding: "10px 14px", borderRadius: 8, background: T.offWhite, ...TYPE.caption, color: T.textSecondary }}>
                Completion rate: <strong style={{ color: T.success }}>{Math.round(funnel.completed / funnel.submitted * 100)}%</strong> · Drop-off rate: <strong style={{ color: T.error }}>{Math.round((1 - funnel.completed / funnel.submitted) * 100)}%</strong>
              </div>
            </div>
          </Card>

          {/* Failed payments */}
          <Card>
            <SectionLabel>Payment Issues</SectionLabel>
            <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 0" }}>
              <div style={{ width: 40, height: 40, borderRadius: 10, background: T.errorLight, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18 }}>💳</div>
              <div style={{ flex: 1 }}>
                <div style={{ ...TYPE.bodySmall, fontWeight: 700 }}>2 failed payments</div>
                <div style={{ ...TYPE.caption, color: T.textSecondary }}>FlowFix Pro — $25 (Feb 12), AquaFix LLC — $25 (Feb 11)</div>
              </div>
              <button style={{ padding: "8px 14px", borderRadius: 6, border: `1px solid ${T.error}`, background: T.white, color: T.error, cursor: "pointer", fontSize: 12, fontWeight: 600, fontFamily: "'DM Sans', sans-serif" }}>Retry All</button>
            </div>
          </Card>
        </div>
      );
    };

    return (
      <div style={{ maxWidth: 900, margin: "0 auto", padding: `${R.isMobile ? 20 : 28}px ${R.pad}px 60px`, animation: animateIn ? "slideUp 0.4s ease" : "none", opacity: animateIn ? 1 : 0 }}>
        {/* Header */}
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: R.isMobile ? "flex-start" : "center", marginBottom: 20, flexDirection: R.isMobile ? "column" : "row", gap: R.isMobile ? 12 : 0 }}>
          <div>
            <BtnGhost onClick={() => navigate("/")} style={{ marginBottom: 8 }}>← Back to Site</BtnGhost>
            <h2 style={{ ...TYPE.h1, fontSize: R.isMobile ? 24 : 28 }}>Admin Dashboard</h2>
          </div>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <Pulse color={T.success} />
            <span style={{ ...TYPE.caption, color: T.textMuted }}>
              {ADMIN_ACTIVE_JOBS.filter(j => j.status !== "Completed").length} active · {ADMIN_PLUMBER_APPS.filter(p => p.status === "approved").length} plumbers online
            </span>
          </div>
        </div>

        {/* Tab bar */}
        <div style={{ display: "flex", gap: 4, padding: 4, background: T.offWhite, borderRadius: 10, marginBottom: 20 }}>
          {[
            { key: "ops", label: "🗺️ Operations", short: "Ops" },
            { key: "plumbers", label: "👷 Plumbers", short: "Plumbers" },
            { key: "revenue", label: "💰 Revenue", short: "Revenue" },
          ].map(tab => (
            <button key={tab.key} onClick={() => setAdminTab(tab.key)} style={{
              flex: 1, padding: R.isMobile ? "10px 0" : "11px 0", borderRadius: 8, border: "none", cursor: "pointer",
              fontFamily: "'DM Sans', sans-serif", fontSize: R.isMobile ? 13 : 14, fontWeight: 600,
              background: adminTab === tab.key ? T.white : "transparent",
              color: adminTab === tab.key ? T.text : T.textMuted,
              boxShadow: adminTab === tab.key ? "0 1px 4px rgba(0,0,0,0.06)" : "none",
              transition: "all 0.15s",
            }}>{R.isMobile ? tab.short : tab.label}</button>
          ))}
        </div>

        {adminTab === "ops" && <OpsView />}
        {adminTab === "plumbers" && <PlumbersView />}
        {adminTab === "revenue" && <RevenueView />}
      </div>
    );
  };

  // ============================================================
  // ROUTER
  // ============================================================
  const renderRoute = () => {
    switch (route) {
      case "/": return <LandingPage />;
      case "/request": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><CustomerRequest /></div>;
      case "/tracking": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><TrackingPage /></div>;
      case "/signup": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberSignup /></div>;
      case "/dashboard": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberDashboard /></div>;
      case "/dashboard/job": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberJobDetail /></div>;
      case "/dashboard/map": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberMapView /></div>;
      case "/dashboard/earnings": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberEarnings /></div>;
      case "/dashboard/settings": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberSettings /></div>;
      case "/account": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><CustomerAccount /></div>;
      case "/account/job": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><JobDetailPage /></div>;
      case "/plumber/profile": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><PlumberPublicProfile /></div>;
      case "/admin": return <div style={{ background: T.offWhite, minHeight: "calc(100vh - 56px)" }}><AdminDashboard /></div>;
      default: return <LandingPage />;
    }
  };

  return (
    <div style={{ fontFamily: "'DM Sans', sans-serif", color: T.text, minHeight: "100vh" }}>
      <style>{globalStyles}</style>
      <Nav />
      {renderRoute()}
      <BottomBar />
      <CustomerAuthModal />
      <ShareJobModal />
      <IncidentReportModal />
    </div>
  );
}
