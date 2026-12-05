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
      name: "Moonlit Lake",
      usePhoto: true,
      bgStops: [
        [0, "#05121d"],
        [0.48, "#0c2436"],
        [1, "#133347"]
      ],
      overlayStops: [
        [0, "rgba(4, 15, 25, 0.34)"],
        [0.45, "rgba(7, 23, 36, 0.56)"],
        [1, "rgba(4, 16, 27, 0.86)"]
      ],
      topGlow: ["rgba(167, 224, 214, 0.28)", "rgba(116, 182, 176, 0.08)", "rgba(167, 224, 214, 0)"],
      lowerGlow: ["rgba(128, 198, 190, 0.2)", "rgba(128, 198, 190, 0)"],
      cardFill: "rgba(7, 24, 38, 0.62)",
      cardTopHighlight: "rgba(229, 247, 244, 0.44)",
      cardBottomBorder: "rgba(143, 206, 198, 0.16)",
      innerStroke: "rgba(196, 235, 229, 0.12)",
      orbitStroke: "rgba(167, 224, 214, 0.14)",
      starColor: "rgba(232, 248, 245, 0.55)",
      eyebrow: "#9ddccf",
      pillBg: "rgba(157, 220, 207, 0.14)",
      pillBorder: "rgba(157, 220, 207, 0.36)",
      pillText: "#cceee8",
      moonHalo: "rgba(167, 224, 214, 0.18)",
      moonFill: "#eef9f7",
      moonCut: "#0b2234",
      headline: "#c9e2df",
      dayGradTop: "#ffffff",
      dayGradBottom: "#9edbcf",
      dayGlow: "rgba(158, 219, 207, 0.32)",
      divider: "rgba(167, 224, 214, 0.3)",
      sparkle: "#a9e3d8",
      quote: "#edf7f5",
      quoteMark: "rgba(157, 220, 207, 0.34)",
      trackBg: "rgba(255, 255, 255, 0.12)",
      trackFill: ["#a7ddd3", "#6db8ae"],
      footer: "#95b9bc",
      footerBright: "#cde5e3"
    },
    aurora: {
      name: "Midnight Orbit",
      usePhoto: false,
      bgStops: [
        [0, "#040d17"],
        [0.42, "#0b2234"],
        [0.82, "#123445"],
        [1, "#091b29"]
      ],
      overlayStops: null,
      topGlow: ["rgba(155, 224, 212, 0.34)", "rgba(92, 166, 168, 0.12)", "rgba(92, 166, 168, 0)"],
      lowerGlow: ["rgba(194, 161, 128, 0.16)", "rgba(194, 161, 128, 0)"],
      cardFill: "rgba(8, 25, 39, 0.68)",
      cardTopHighlight: "rgba(228, 247, 244, 0.38)",
      cardBottomBorder: "rgba(155, 218, 206, 0.14)",
      innerStroke: "rgba(186, 232, 226, 0.12)",
      orbitStroke: "rgba(165, 224, 214, 0.18)",
      starColor: "rgba(235, 249, 247, 0.65)",
      eyebrow: "#a5e1d5",
      pillBg: "rgba(165, 225, 213, 0.12)",
      pillBorder: "rgba(165, 225, 213, 0.34)",
      pillText: "#d4f2ec",
      moonHalo: "rgba(165, 225, 213, 0.2)",
      moonFill: "#f1faf9",
      moonCut: "#092032",
      headline: "#c4dfdd",
      dayGradTop: "#ffffff",
      dayGradBottom: "#a3ded2",
      dayGlow: "rgba(155, 224, 212, 0.38)",
      divider: "rgba(165, 225, 213, 0.32)",
      sparkle: "#d9c2a3",
      quote: "#ecf6f4",
      quoteMark: "rgba(217, 194, 163, 0.36)",
      trackBg: "rgba(255, 255, 255, 0.1)",
      trackFill: ["#b3e5db", "#d7bfa0"],
      footer: "#8eb2b6",
      footerBright: "#cbe2e0"
    },
    dawn: {
      name: "Dawn Mist",
      usePhoto: false,
      bgStops: [
        [0, "#f7f9f7"],
        [0.48, "#e6efe9"],
        [1, "#dbe6e2"]
      ],
      overlayStops: null,
      topGlow: ["rgba(116, 174, 158, 0.24)", "rgba(116, 174, 158, 0.08)", "rgba(116, 174, 158, 0)"],
      lowerGlow: ["rgba(191, 141, 111, 0.18)", "rgba(191, 141, 111, 0)"],
      cardFill: "rgba(255, 253, 250, 0.78)",
      cardTopHighlight: "rgba(255, 255, 255, 0.92)",
      cardBottomBorder: "rgba(44, 83, 71, 0.16)",
      innerStroke: "rgba(44, 83, 71, 0.1)",
      orbitStroke: "rgba(56, 102, 88, 0.12)",
      starColor: "rgba(63, 105, 91, 0.28)",
      eyebrow: "#3b6759",
      pillBg: "rgba(59, 103, 89, 0.1)",
      pillBorder: "rgba(59, 103, 89, 0.24)",
      pillText: "#284c41",
      moonHalo: "rgba(59, 103, 89, 0.12)",
      moonFill: "#24473c",
      moonCut: "#eef4f0",
      headline: "#4a635b",
      dayGradTop: "#132924",
      dayGradBottom: "#356154",
      dayGlow: "rgba(53, 97, 84, 0.12)",
      divider: "rgba(59, 103, 89, 0.24)",
      sparkle: "#a67558",
      quote: "#1e3730",
      quoteMark: "rgba(166, 117, 88, 0.34)",
      trackBg: "rgba(36, 71, 60, 0.12)",
      trackFill: ["#3b6759", "#6aa594"],
      footer: "#5e756e",
      footerBright: "#28493f"
    }
  };

  const MILESTONES = [1, 3, 7, 14, 30, 45, 60, 90, 100, 180, 365];

  let bgPhotoImage = null;
  let bgPhotoLoading = false;
  let pendingRedraws = [];

  function resolvePhotoUrl() {
    if (typeof document === "undefined") return "";
    const scripts = document.querySelectorAll("script[src]");
    for (const s of scripts) {
      const src = s.getAttribute("src") || "";
      if (src.includes("milestone-card.js")) {
        const prefix = src.replace(/milestone-card\.js(?:\?.*)?$/, "");
        return `${prefix}assets/moonlit-mist-lake.jpg`;
      }
    }
    return "/assets/moonlit-mist-lake.jpg";
  }

  function ensureBackgroundPhoto(onReady) {
    if (typeof Image === "undefined") return null;
    if (bgPhotoImage && bgPhotoImage.complete && bgPhotoImage.naturalWidth > 0) {
      return bgPhotoImage;
    }
    if (typeof onReady === "function") {
      pendingRedraws.push(onReady);
    }
    if (!bgPhotoLoading) {
      bgPhotoLoading = true;
      const img = new Image();
      img.onload = () => {
        bgPhotoImage = img;
        const callbacks = pendingRedraws.slice();
        pendingRedraws = [];
        callbacks.forEach((cb) => cb());
      };
      img.onerror = () => {
        pendingRedraws = [];
      };
      img.src = resolvePhotoUrl();
    }
    return null;
  }

  function roundRect(ctx, x, y, width, height, radius) {
    ctx.beginPath();
    ctx.moveTo(x + radius, y);
    ctx.arcTo(x + width, y, x + width, y + height, radius);
    ctx.arcTo(x + width, y + height, x, y + height, radius);
    ctx.arcTo(x, y + height, x, y, radius);
    ctx.arcTo(x, y, x + width, y, radius);
    ctx.closePath();
  }

  function sanitizeDayCount(value) {
    const parsed = Number.parseInt(String(value ?? "").replace(/[^\d]/g, ""), 10);
    if (!Number.isFinite(parsed) || parsed < 0) return 0;
    return Math.min(parsed, 9999);
  }

  function getMilestoneBadge(days) {
    if (days >= 365) return "ONE FULL YEAR · FREE";
    if (days >= 100) return "100+ DAYS · NEW CHAPTER";
    if (days >= 90) return "90 DAYS · GROUNDED";
    if (days >= 60) return "60 DAYS · STEADY PEACE";
    if (days >= 30) return "ONE MONTH · CLEARER";
    if (days >= 14) return "TWO WEEKS · HOLDING STEADY";
    if (days >= 7) return "FIRST WEEK · PROTECTED";
    if (days >= 1) return "BOUNDARY STARTED";
    return "DAY ZERO · FRESH START";
  }

  function getMilestoneProgress(days) {
    const next = MILESTONES.find((m) => m > days);
    const prev = [...MILESTONES].reverse().find((m) => m <= days) || 0;
    if (!next) {
      return { ratio: 1, label: "365+ days · Boundary protected" };
    }
    const remaining = next - days;
    const ratio = Math.min(1, Math.max(0.06, (days - prev) / (next - prev)));
    return {
      ratio,
      label: `${remaining} ${remaining === 1 ? "day" : "days"} to Day ${next}`
    };
  }

  function getWrappedLines(ctx, text, maxWidth, maxLines = 4) {
    const words = String(text || "").trim().split(/\s+/).filter(Boolean);
    const lines = [];
    let current = "";
    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width > maxWidth && current) {
        lines.push(current);
        current = word;
        if (lines.length >= maxLines - 1) break;
      } else {
        current = candidate;
      }
    }
    if (current && lines.length < maxLines) lines.push(current);
    return lines;
  }

  function drawStarfield(ctx, width, height, color) {
    const stars = [
      [148, 132, 2.2], [296, 94, 1.5], [468, 148, 1.8], [674, 108, 2.4],
      [812, 162, 1.6], [932, 118, 2.0], [184, 286, 1.4], [918, 304, 1.7],
      [112, 462, 1.5], [964, 512, 1.9], [142, 742, 1.4], [946, 786, 1.6],
      [212, 1020, 1.8], [892, 1068, 1.5], [386, 1220, 1.6], [748, 1254, 2.0]
    ];
    ctx.save();
    ctx.fillStyle = color;
    for (const [x, y, r] of stars) {
      if (x <= width && y <= height) {
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    ctx.restore();
  }

  function drawFourPointSparkle(ctx, cx, cy, size, color) {
    ctx.save();
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.moveTo(cx, cy - size);
    ctx.quadraticCurveTo(cx, cy, cx + size, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy + size);
    ctx.quadraticCurveTo(cx, cy, cx - size, cy);
    ctx.quadraticCurveTo(cx, cy, cx, cy - size);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }

  function drawDynamicMoon(ctx, cx, cy, radius, days, theme) {
    ctx.save();
    // Outer soft halo
    const halo = ctx.createRadialGradient(cx, cy, radius * 0.4, cx, cy, radius * 2.4);
    halo.addColorStop(0, theme.moonHalo);
    halo.addColorStop(1, "rgba(0, 0, 0, 0)");
    ctx.fillStyle = halo;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * 2.4, 0, Math.PI * 2);
    ctx.fill();

    // Moon disc clipped cleanly so the shadow crescent never bleeds outside the disc
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.clip();

    ctx.fillStyle = theme.moonFill;
    ctx.beginPath();
    ctx.arc(cx, cy, radius, 0, Math.PI * 2);
    ctx.fill();

    // Progressive moon phase based on streak length (crescent -> half -> waxing -> full at Day 30+)
    if (days < 30) {
      const progress = Math.min(1, days / 30);
      const offsetX = radius * (0.48 + progress * 1.32);
      const cutRadius = radius * 0.96;
      ctx.fillStyle = theme.moonCut;
      ctx.beginPath();
      ctx.arc(cx + offsetX, cy - radius * 0.08, cutRadius, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
    ctx.restore();
  }

  function drawOrbitArcs(ctx, width, height, color) {
    ctx.save();
    ctx.strokeStyle = color;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.42, 410, Math.PI * 1.12, Math.PI * 1.88);
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(width * 0.5, height * 0.42, 470, Math.PI * 0.1, Math.PI * 0.9);
    ctx.stroke();
    ctx.restore();
  }

  function drawMilestoneCard(canvas, options = {}) {
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const themeKey = THEMES[options.theme] ? options.theme : "moonlit";
    const theme = THEMES[themeKey];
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

    // 1. Base gradient backdrop
    const bg = ctx.createLinearGradient(0, 0, width * 0.35, height);
    theme.bgStops.forEach(([stop, color]) => bg.addColorStop(stop, color));
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, width, height);

    // 2. Moonlit Lake photo backdrop (for moonlit theme, with instant vector fallback & async redraw)
    if (theme.usePhoto) {
      const photo = ensureBackgroundPhoto(() => drawMilestoneCard(canvas, options));
      if (photo && typeof ctx.drawImage === "function") {
        const imgRatio = photo.naturalWidth / photo.naturalHeight;
        const canvasRatio = width / height;
        let drawW = width;
        let drawH = height;
        let drawX = 0;
        let drawY = 0;
        if (imgRatio > canvasRatio) {
          drawH = height;
          drawW = height * imgRatio;
          drawX = (width - drawW) * 0.32; // Keep moon & water reflection nicely framed
        } else {
          drawW = width;
          drawH = width / imgRatio;
          drawY = (height - drawH) * 0.5;
        }
        ctx.drawImage(photo, drawX, drawY, drawW, drawH);

        if (theme.overlayStops) {
          const veil = ctx.createLinearGradient(0, 0, 0, height);
          theme.overlayStops.forEach(([stop, color]) => veil.addColorStop(stop, color));
          ctx.fillStyle = veil;
          ctx.fillRect(0, 0, width, height);
        }
      }
    }

    // 3. Ambient glows, starfield & delicate orbital geometry
    const topGlow = ctx.createRadialGradient(width * 0.78, 210, 24, width * 0.78, 210, 520);
    topGlow.addColorStop(0, theme.topGlow[0]);
    topGlow.addColorStop(0.55, theme.topGlow[1]);
    topGlow.addColorStop(1, theme.topGlow[2]);
    ctx.fillStyle = topGlow;
    ctx.fillRect(0, 0, width, height);

    const lowerGlow = ctx.createRadialGradient(width * 0.24, 1120, 20, width * 0.24, 1120, 520);
    lowerGlow.addColorStop(0, theme.lowerGlow[0]);
    lowerGlow.addColorStop(1, theme.lowerGlow[1]);
    ctx.fillStyle = lowerGlow;
    ctx.fillRect(0, 0, width, height);

    drawStarfield(ctx, width, height, theme.starColor);
    drawOrbitArcs(ctx, width, height, theme.orbitStroke);

    // 4. Frosted glass poster card with luminous top-edge highlight
    const cardX = 84;
    const cardY = 92;
    const cardW = width - 168;
    const cardH = height - 184;

    ctx.save();
    ctx.fillStyle = theme.cardFill;
    roundRect(ctx, cardX, cardY, cardW, cardH, 42);
    ctx.fill();

    const borderGrad = ctx.createLinearGradient(cardX, cardY, cardX + cardW, cardY + cardH);
    borderGrad.addColorStop(0, theme.cardTopHighlight);
    borderGrad.addColorStop(0.45, theme.innerStroke);
    borderGrad.addColorStop(1, theme.cardBottomBorder);
    ctx.strokeStyle = borderGrad;
    ctx.lineWidth = 2.5;
    roundRect(ctx, cardX, cardY, cardW, cardH, 42);
    ctx.stroke();

    ctx.strokeStyle = theme.innerStroke;
    ctx.lineWidth = 1.2;
    roundRect(ctx, cardX + 26, cardY + 26, cardW - 52, cardH - 52, 28);
    ctx.stroke();
    ctx.restore();

    // 5. Header row: Brand eyebrow + progressive moon phase emblem
    ctx.fillStyle = theme.eyebrow;
    ctx.font = "700 25px system-ui, -apple-system, sans-serif";
    ctx.textAlign = "left";
    ctx.fillText("NO CONTACT DAYS", 156, 204);

    drawDynamicMoon(ctx, 886, 196, 28, days, theme);

    // 6. Milestone status pill (centered)
    const badgeText = getMilestoneBadge(days);
    ctx.font = "700 22px system-ui, -apple-system, sans-serif";
    const badgeWidth = Math.min(620, ctx.measureText(badgeText).width + 58);
    const badgeX = (width - badgeWidth) / 2;
    const badgeY = 278;

    ctx.fillStyle = theme.pillBg;
    roundRect(ctx, badgeX, badgeY, badgeWidth, 50, 25);
    ctx.fill();
    ctx.strokeStyle = theme.pillBorder;
    ctx.lineWidth = 1.5;
    roundRect(ctx, badgeX, badgeY, badgeWidth, 50, 25);
    ctx.stroke();

    ctx.fillStyle = theme.pillText;
    ctx.textAlign = "center";
    ctx.fillText(badgeText, width / 2, badgeY + 33);

    // 7. Editorial headline + luminous gradient Day count
    ctx.fillStyle = theme.headline;
    ctx.font = "500 40px Georgia, 'Times New Roman', serif";
    const headlineLines = getWrappedLines(ctx, headline, 720, 2);
    headlineLines.forEach((line, i) => {
      ctx.fillText(line, width / 2, 404 + i * 50);
    });

    const dayY = headlineLines.length > 1 ? 654 : 624;
    ctx.save();
    const dayGrad = ctx.createLinearGradient(0, dayY - 170, 0, dayY + 20);
    dayGrad.addColorStop(0, theme.dayGradTop);
    dayGrad.addColorStop(1, theme.dayGradBottom);
    ctx.fillStyle = dayGrad;
    ctx.shadowColor = theme.dayGlow;
    ctx.shadowBlur = 34;
    ctx.font = "700 210px Georgia, 'Times New Roman', serif";
    ctx.fillText(`Day ${days}`, width / 2, dayY);
    ctx.restore();

    // 8. Delicate sparkle divider (─── ✦ ───) with breathing room below "Day" descender
    const divY = dayY + 84;
    ctx.strokeStyle = theme.divider;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(220, divY);
    ctx.lineTo(width / 2 - 34, divY);
    ctx.moveTo(width / 2 + 34, divY);
    ctx.lineTo(width - 220, divY);
    ctx.stroke();
    drawFourPointSparkle(ctx, width / 2, divY, 13, theme.sparkle);

    // 9. Poetic reflection quote (centered italic serif)
    ctx.fillStyle = theme.quoteMark;
    ctx.font = "700 96px Georgia, 'Times New Roman', serif";
    ctx.fillText("“", width / 2, divY + 86);

    ctx.fillStyle = theme.quote;
    ctx.font = "italic 44px Georgia, 'Times New Roman', serif";
    const quoteLines = getWrappedLines(ctx, quote, 720, 4);
    const quoteStartY = divY + 132;
    quoteLines.forEach((line, i) => {
      ctx.fillText(line, width / 2, quoteStartY + i * 62);
    });

    // 10. Subtle milestone progress bar + clean footer signature
    const progress = getMilestoneProgress(days);
    const barW = 540;
    const barX = (width - barW) / 2;
    const barY = 1072;

    ctx.fillStyle = theme.trackBg;
    roundRect(ctx, barX, barY, barW, 10, 5);
    ctx.fill();

    const fillGrad = ctx.createLinearGradient(barX, barY, barX + barW, barY);
    fillGrad.addColorStop(0, theme.trackFill[0]);
    fillGrad.addColorStop(1, theme.trackFill[1]);
    ctx.fillStyle = fillGrad;
    roundRect(ctx, barX, barY, Math.max(18, barW * progress.ratio), 10, 5);
    ctx.fill();

    ctx.fillStyle = theme.footerBright;
    ctx.font = "600 24px system-ui, -apple-system, sans-serif";
    ctx.fillText(progress.label, width / 2, barY + 46);

    ctx.fillStyle = theme.footer;
    ctx.font = "500 23px system-ui, -apple-system, sans-serif";
    ctx.fillText(`${footerLine}  ·  thenocontacttracker.com`, width / 2, 1188);

    // Reset alignment for safety
    ctx.textAlign = "left";
  }

  return {
    THEMES,
    sanitizeDayCount,
    getMilestoneBadge,
    drawMilestoneCard
  };
});
