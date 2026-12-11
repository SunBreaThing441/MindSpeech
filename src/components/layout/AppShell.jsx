import React from "react";
import { COLORS, SoftShadow } from "../../constants/theme";

export function AppShell({
  children,
  bottomNav,
  fab,
  sheet,
  settings,
  showTabs,
  wide = false,
  dashboard = false,
}) {
  const fontScaleClass =
    settings.fontScale === "large"
      ? "sv-font-large"
      : settings.fontScale === "xl"
        ? "sv-font-xl"
        : "";

  const classes = [
    "sv-app",
    settings.reduceMotion ? "sv-reduce-motion" : "",
    settings.highContrast ? "sv-high-contrast" : "",
    settings.dyslexia ? "sv-dyslexia" : "",
    fontScaleClass,
  ]
    .filter(Boolean)
    .join(" ");

  const baseFont = settings.dyslexia
    ? "Verdana, Tahoma, sans-serif"
    : "'Nunito', 'Segoe UI', system-ui, sans-serif";

  return (
    <div className="ls-shell-outer">
      <div
        className={`${classes} ls-shell-card`}
        style={{
          maxWidth: wide ? 960 : dashboard ? 680 : 460,
          position: "relative",
          background: settings.highContrast ? "#FFFFFF" : COLORS.canvas,
          overflow: "hidden",
          fontFamily: baseFont,
          color: settings.highContrast ? "#0B1117" : COLORS.charcoal,
          ...SoftShadow({
            boxShadow: "0 14px 40px rgba(44, 74, 94, 0.12)",
          }),
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 0,
            bottom: showTabs ? (settings.touchSize || 60) + 18 : 0,
            overflow: "hidden",
          }}
        >
          {children}
        </div>
        {bottomNav}
        {fab}
        {sheet}
      </div>
    </div>
  );
}
