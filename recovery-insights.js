(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NoContactInsights = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const DEFAULT_REALITY_PROMPTS = [
    "Mixed signals kept my nervous system in constant anxiety.",
    "I felt lonelier with them than I do on my own.",
    "Basic consistency and follow-through were missing."
  ];

  const GROUNDING_REPLIES = [
    "Held safely on this device. Nothing was sent—you protected your boundary.",
    "Message kept private. Give your nervous system a quiet minute to settle.",
    "Caught before the send button. You do not owe this feeling an immediate text.",
    "Safely stored here instead of their inbox. Notice how the urgency starts to shift."
  ];

  function getGroundingReply(seed = 0) {
    const idx = Math.abs(Math.floor(Number(seed) || 0)) % GROUNDING_REPLIES.length;
    return GROUNDING_REPLIES[idx];
  }

  function escapeXml(value) {
    return String(value ?? "")
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;");
  }

  /**
   * Builds a lightweight, accessible Moonlit Mist SVG trend chart for check-ins.
   * Expects checkins: [{ date: "YYYY-MM-DD", missLevel: 0..10, urge: boolean }]
   */
  function buildTrendChartSVG(checkins = [], formatShortDate) {
    const sorted = (Array.isArray(checkins) ? checkins : [])
      .filter((item) => item && item.date && Number.isFinite(Number(item.missLevel)))
      .slice()
      .sort((a, b) => String(a.date).localeCompare(String(b.date)))
      .slice(-30);

    if (sorted.length < 2) {
      return {
        hasChart: false,
        count: sorted.length,
        summary:
          sorted.length === 0
            ? "Save 2 or more daily check-ins to reveal your missing-level trend curve."
            : "1 check-in saved. Add one more day to start plotting your trend curve.",
        svg: ""
      };
    }

    const width = 640;
    const height = 210;
    const padL = 38;
    const padR = 20;
    const padT = 22;
    const padB = 34;
    const plotW = width - padL - padR;
    const plotH = height - padT - padB;

    const points = sorted.map((item, idx) => {
      const x = padL + (idx / (sorted.length - 1)) * plotW;
      const clamped = Math.max(0, Math.min(10, Number(item.missLevel)));
      const y = padT + plotH - (clamped / 10) * plotH;
      const label = typeof formatShortDate === "function" ? formatShortDate(item.date) : item.date;
      return { x, y, value: clamped, urge: Boolean(item.urge), date: item.date, label };
    });

    const polylineCoords = points.map((p) => `${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(" ");
    const areaPath =
      `M ${points[0].x.toFixed(1)} ${(padT + plotH).toFixed(1)} ` +
      points.map((p) => `L ${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join(" ") +
      ` L ${points[points.length - 1].x.toFixed(1)} ${(padT + plotH).toFixed(1)} Z`;

    const gridLevels = [0, 5, 10];
    const gridLines = gridLevels
      .map((lvl) => {
        const y = (padT + plotH - (lvl / 10) * plotH).toFixed(1);
        return (
          `<line x1="${padL}" y1="${y}" x2="${width - padR}" y2="${y}" stroke="rgba(186,232,226,0.14)" stroke-dasharray="${lvl === 0 ? "" : "4 4"}" />` +
          `<text x="${padL - 10}" y="${Number(y) + 4}" text-anchor="end" fill="#92b7b9" font-size="11" font-family="system-ui, sans-serif">${lvl}</text>`
        );
      })
      .join("");

    const dots = points
      .map((p) => {
        const fill = p.urge ? "#f0b38a" : "#9bdace";
        const title = `${p.label}: ${p.value}/10${p.urge ? " (urge resisted)" : ""}`;
        return `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="4.5" fill="${fill}" stroke="#081b2a" stroke-width="2"><title>${escapeXml(title)}</title></circle>`;
      })
      .join("");

    const firstLabel = escapeXml(points[0].label);
    const midPoint = points[Math.floor(points.length / 2)];
    const midLabel = points.length >= 4 ? escapeXml(midPoint.label) : "";
    const lastLabel = escapeXml(points[points.length - 1].label);

    const xLabels =
      `<text x="${padL}" y="${height - 10}" text-anchor="start" fill="#92b7b9" font-size="11" font-family="system-ui, sans-serif">${firstLabel}</text>` +
      (midLabel
        ? `<text x="${midPoint.x.toFixed(1)}" y="${height - 10}" text-anchor="middle" fill="#92b7b9" font-size="11" font-family="system-ui, sans-serif">${midLabel}</text>`
        : "") +
      `<text x="${width - padR}" y="${height - 10}" text-anchor="end" fill="#92b7b9" font-size="11" font-family="system-ui, sans-serif">${lastLabel}</text>`;

    // Compute calm trend summary (first half vs second half)
    const split = Math.floor(points.length / 2);
    const firstAvg = points.slice(0, split).reduce((s, p) => s + p.value, 0) / split;
    const recentAvg = points.slice(split).reduce((s, p) => s + p.value, 0) / (points.length - split);
    const delta = recentAvg - firstAvg;
    const urgeCount = points.filter((p) => p.urge).length;

    let trendPhrase = `Steady around ${recentAvg.toFixed(1)}/10`;
    if (delta <= -0.8) {
      trendPhrase = `Softening from ${firstAvg.toFixed(1)} to ${recentAvg.toFixed(1)}/10`;
    } else if (delta >= 0.8) {
      trendPhrase = `Heavier wave recently (${firstAvg.toFixed(1)} → ${recentAvg.toFixed(1)}/10) — stay gentle`;
    }
    const summary = `${points.length} check-ins plotted · ${trendPhrase}${urgeCount ? ` · ${urgeCount} ${urgeCount === 1 ? "urge" : "urges"} resisted` : ""}`;

    const svg = `<svg class="trend-svg" viewBox="0 0 ${width} ${height}" role="img" aria-label="${escapeXml(summary)}">
      <defs>
        <linearGradient id="ncTrendFill" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stop-color="rgba(155,218,206,0.34)" />
          <stop offset="100%" stop-color="rgba(155,218,206,0.02)" />
        </linearGradient>
      </defs>
      ${gridLines}
      <path d="${areaPath}" fill="url(#ncTrendFill)" />
      <polyline fill="none" stroke="#9bdace" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" points="${polylineCoords}" />
      ${dots}
      ${xLabels}
    </svg>`;

    return { hasChart: true, count: points.length, summary, svg };
  }

  /**
   * Attaches a smooth Press & Hold ritual to a button (mouse, touch, and keyboard Enter/Space).
   */
  function attachHoldAction(button, { durationMs = 1600, onComplete, onCancel } = {}) {
    if (!button || button.dataset.holdBound) return;
    button.dataset.holdBound = "1";
    button.classList.add("hold-btn");

    let rafId = null;
    let startTime = 0;
    let completed = false;

    function resetVisual(invokeCancel = false) {
      if (rafId) {
        cancelAnimationFrame(rafId);
        rafId = null;
      }
      button.classList.remove("is-holding");
      button.style.setProperty("--hold-progress", "0%");
      if (invokeCancel && !completed && typeof onCancel === "function") {
        onCancel();
      }
    }

    function tick(now) {
      const elapsed = now - startTime;
      const ratio = Math.min(1, elapsed / durationMs);
      button.style.setProperty("--hold-progress", `${(ratio * 100).toFixed(1)}%`);
      if (ratio >= 1) {
        completed = true;
        rafId = null;
        button.classList.remove("is-holding");
        button.classList.add("hold-complete");
        setTimeout(() => {
          button.classList.remove("hold-complete");
          button.style.setProperty("--hold-progress", "0%");
        }, 500);
        if (typeof onComplete === "function") onComplete();
        return;
      }
      rafId = requestAnimationFrame(tick);
    }

    function beginHold(event) {
      if (button.disabled) return;
      if (event.type === "pointerdown" && event.button !== 0) return;
      if (rafId) return;
      completed = false;
      startTime = performance.now();
      button.classList.add("is-holding");
      rafId = requestAnimationFrame(tick);
    }

    button.addEventListener("pointerdown", beginHold);
    button.addEventListener("pointerup", () => resetVisual(true));
    button.addEventListener("pointerleave", () => resetVisual(true));
    button.addEventListener("pointercancel", () => resetVisual(true));
    button.addEventListener("keydown", (event) => {
      if ((event.key === " " || event.key === "Enter") && !event.repeat) {
        event.preventDefault();
        beginHold(event);
      }
    });
    button.addEventListener("keyup", (event) => {
      if (event.key === " " || event.key === "Enter") {
        resetVisual(true);
      }
    });
  }

  return {
    DEFAULT_REALITY_PROMPTS,
    GROUNDING_REPLIES,
    getGroundingReply,
    buildTrendChartSVG,
    attachHoldAction
  };
});
