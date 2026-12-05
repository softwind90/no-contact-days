(function (root, factory) {
  const api = factory();
  if (typeof module === "object" && module.exports) {
    module.exports = api;
  }
  if (root) {
    root.NoContactMilestoneCard = api;
  }
})(typeof globalThis !== "undefined" ? globalThis : this, () => {
  const THEMES = {
    moonlit: {
      bgStops: [
        [0, "#071724"],
        [0.52, "#0f293c"],
        [1, "#183c4f"]
      ],
      topGlow: ["rgba(155, 218, 206, 0.28)", "rgba(116, 179, 173, 0.1)", "rgba(155, 218, 206, 0)"],
      lowerGlow: ["rgba(128, 196, 186, 0.16)", "rgba(128, 196, 186, 0)"],
      cardFill: "rgba(10, 29, 43, 0.72)",
      outerStroke: "rgba(224, 244, 241, 0.28)",
      innerStroke: "rgba(155, 218, 206, 0.16)",
      eyebrow: "#9bdace",
      moonHalo: "rgba(155, 218, 206, 0.14)",
      moonFill: "#e8f6f4",
      moonCut: "#0e283b",
      headline: "#c9e0de",
      dayColor: "#f4faf9",
      divider: "rgba(155, 218, 206, 0.26)",
      quote: "#e1f1ef",
      footer: "#8eb3b5"
    },
    dawn: {
      bgStops: [
        [0, "#f5f8f6"],
        [0.5, "#e6efe9"],
        [1, "#dde6e4"]
      ],
      topGlow: ["rgba(112, 168, 152, 0.22)", "rgba(112, 168, 152, 0.08)", "rgba(112, 168, 152, 0)"],
      lowerGlow: ["rgba(183, 125, 99, 0.14)", "rgba(183, 125, 99, 0)"],
      cardFill: "rgba(255, 253, 250, 0.82)",
      outerStroke: "rgba(42, 79, 68, 0.2)",
      innerStroke: "rgba(42, 79, 68, 0.12)",
      eyebrow: "#3f695b",
      moonHalo: "rgba(63, 105, 91, 0.12)",
      moonFill: "#2c5044",
      moonCut: "#eef4f0",
      headline: "#425952",
      dayColor: "#142622",
      divider: "rgba(63, 105, 91, 0.22)",
      quote: "#223b34",
      footer: "#5d726b"
    }
  };

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function wrapCanvasText(ctx, text, x, y, maxWidth, lineHeight, maxLines = 4) {
    const words = String(text || "").split(/(\s+)/);
    let line = "";
    let linesDrawn = 0;
    for (let index = 0; index < words.length; index += 1) {
      const word = words[index];
      const testLine = line + word;
      if (ctx.measureText(testLine.trim()).width > maxWidth && line.trim()) {
        ctx.fillText(line.trimEnd(), x, y);
        linesDrawn += 1;
        if (linesDrawn >= maxLines) return y;
        line = word.trimStart();
        y += lineHeight;
      } else {
        line = testLine;
      }
      if (index === words.length - 1 && line.trim()) {
        ctx.fillText(line.trimEnd(), x, y);
      }
    }
    return y;
  }

  function sanitizeDayCount(value) {
    const parsed = Number.parseInt(String(value ?? "").replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(parsed, 9999);
  }

  function drawMilestoneCard(canvas, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const theme = THEMES[options.theme] || THEMES.moonlit;
    const days = sanitizeDayCount(options.days);
    const personName = String(options.personName || "").trim();
    const showName = Boolean(options.showName && personName);
    const headline = showName ? `No contact with ${personName}` : (options.headline || "No contact streak");
    const quote =
      String(options.message || "").trim() ||
      "I did not text them today. I came back to myself instead.";
    const footerLine =
      String(options.footerLine || "").trim() ||
      new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", year: "numeric" }).format(new Date());

    const width = canvas.width || 1080;
    const height = canvas.height || 1350;

    ctx.clearRect(0, 0, width, height);

    const bg = ctx.createLinearGradient(0, 0, width * 0.4, height);
    theme.bgStops.forEach(([stop, color]) => bg.addColorStop(stop, color));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    const topGlow = ctx.createRadialGradient(840, 190, 30, 840, 190, 480);
    topGlow.addColorStop(0, theme.topGlow[0]);
    topGlow.addColorStop(0.55, theme.topGlow[1]);
    topGlow.addColorStop(1, theme.topGlow[2]);
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);

    const lowerGlow = ctx.createRadialGradient(220, 1140, 20, 220, 1140, 520);
    lowerGlow.addColorStop(0, theme.lowerGlow[0]);
    lowerGlow.addColorStop(1, theme.lowerGlow[1]);
    ctx.fillStyle = lowerGlow;
    ctx.fillRect(0, 0, width, height);

    ctx.fillStyle = theme.cardFill;
    roundRect(ctx, 88, 88, 904, 1174, 38);
    ctx.fill();

    ctx.strokeStyle = theme.outerStroke;
    ctx.lineWidth = 2.5;
    roundRect(ctx, 88, 88, 904, 1174, 38);
    ctx.stroke();

    ctx.strokeStyle = theme.innerStroke;
    ctx.lineWidth = 1.5;
    roundRect(ctx, 124, 124, 832, 1102, 26);
    ctx.stroke();

    ctx.fillStyle = theme.eyebrow;
    ctx.font = "700 30px system-ui, -apple-system, sans-serif";
    ctx.fillText("NO CONTACT DAYS", 174, 218);

    ctx.save();
    ctx.fillStyle = theme.moonHalo;
    ctx.beginPath();
    ctx.arc(854, 206, 48, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.moonFill;
    ctx.beginPath();
    ctx.arc(852, 206, 28, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = theme.moonCut;
    ctx.beginPath();
    ctx.arc(864, 198, 23, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();

    ctx.fillStyle = theme.headline;
    ctx.font = "600 52px system-ui, -apple-system, sans-serif";
    wrapCanvasText(ctx, headline, 174, 378, 720, 66, 2);

    ctx.fillStyle = theme.dayColor;
    ctx.font = "800 184px system-ui, -apple-system, sans-serif";
    ctx.fillText(`Day ${days}`, 166, 616);

    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(174, 694);
    ctx.lineTo(906, 694);
    ctx.stroke();

    ctx.fillStyle = theme.quote;
    ctx.font = "600 46px system-ui, -apple-system, sans-serif";
    wrapCanvasText(ctx, quote, 174, 792, 730, 66, 4);

    ctx.fillStyle = theme.footer;
    ctx.font = "600 26px system-ui, -apple-system, sans-serif";
    ctx.fillText("Private no contact tracker · thenocontacttracker.com", 174, 1126);
    ctx.fillText(footerLine, 174, 1174);
  }

  return {
    THEMES,
    sanitizeDayCount,
    drawMilestoneCard
  };
});
