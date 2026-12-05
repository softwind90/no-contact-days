const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const { execFileSync } = require("node:child_process");
const utils = require("../date-utils.js");
const card = require("../milestone-card.js");

const root = path.resolve(__dirname, "..");

test("formatElapsedSince renders live d/h/m/s string from local start date", () => {
  const fakeNow = new Date(2026, 11, 5, 9, 4, 7); // Dec 5, 2026 09:04:07 local
  assert.equal(utils.formatElapsedSince("2026-12-03", fakeNow), "2d · 09h · 04m · 07s");
  assert.equal(utils.formatElapsedSince("invalid", fakeNow), "");
});

test("milestone card renderer sanitizes day counts and draws both themes cleanly", () => {
  assert.equal(card.sanitizeDayCount("30 days"), 30);
  assert.equal(card.sanitizeDayCount("-5"), 5);
  assert.equal(card.sanitizeDayCount("abc"), 0);
  assert.equal(card.sanitizeDayCount("99999"), 9999);

  for (const theme of ["moonlit", "aurora", "dawn"]) {
    const drawnText = [];
    const mockCtx = {
      clearRect() {},
      createLinearGradient() {
        return { addColorStop() {} };
      },
      createRadialGradient() {
        return { addColorStop() {} };
      },
      fillRect() {},
      beginPath() {},
      moveTo() {},
      lineTo() {},
      arcTo() {},
      quadraticCurveTo() {},
      arc() {},
      clip() {},
      closePath() {},
      fill() {},
      stroke() {},
      save() {},
      restore() {},
      measureText(str) {
        return { width: String(str).length * 24 };
      },
      fillText(str) {
        drawnText.push(String(str));
      }
    };
    const mockCanvas = {
      width: 1080,
      height: 1350,
      getContext() {
        return mockCtx;
      }
    };

    card.drawMilestoneCard(mockCanvas, {
      days: 30,
      personName: "",
      showName: true,
      message: "I chose peace today.",
      theme
    });

    assert.ok(drawnText.includes("NO CONTACT DAYS"));
    assert.ok(drawnText.includes("Day 30"));
    assert.ok(drawnText.includes("No contact streak"));
    assert.ok(drawnText.some((line) => line.includes("I chose peace today.")));
  }
});

test("layout and metadata synchronizer reports zero drift across all active pages", () => {
  const output = execFileSync(process.execPath, [path.join(root, "scripts/sync-layout.mjs"), "--check"], {
    encoding: "utf8"
  });
  assert.match(output, /All 33 active pages are in sync/);
});

test("all HTML pages have valid JSON-LD, favicon, OG tags, and intact local links/assets", () => {
  function walk(dir, acc = []) {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      if (entry.name.startsWith(".") || ["node_modules", "scripts", "tests"].includes(entry.name)) continue;
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) walk(full, acc);
      else if (entry.name.endsWith(".html")) acc.push(full);
    }
    return acc;
  }

  for (const file of walk(root)) {
    const rel = path.relative(root, file);
    if (rel.startsWith("google") || rel === "content-roadmap.html") continue;
    const html = fs.readFileSync(file, "utf8");

    assert.ok(html.includes('rel="icon"'), `${rel} missing favicon`);
    assert.ok(html.includes('rel="manifest"'), `${rel} missing PWA manifest`);
    assert.ok(html.includes('pwa.js'), `${rel} missing pwa.js`);
    assert.ok(html.includes('property="og:title"'), `${rel} missing og:title`);
    assert.ok(html.includes('name="twitter:card"'), `${rel} missing twitter:card`);

    for (const m of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      assert.doesNotThrow(() => JSON.parse(m[1]), `${rel} has invalid JSON-LD`);
    }

    for (const m of html.matchAll(/(?:href|src)="([^"]+)"/g)) {
      const val = m[1];
      if (/^(?:https?:|mailto:|tel:|#|data:)/.test(val)) continue;
      const clean = val.split("#")[0].split("?")[0];
      if (!clean) continue;
      const target = clean.startsWith("/") ? path.join(root, clean.slice(1)) : path.resolve(path.dirname(file), clean);
      const exists = fs.existsSync(target) && (fs.statSync(target).isFile() || fs.existsSync(path.join(target, "index.html")));
      assert.ok(exists, `${rel} has broken local reference: ${val}`);
    }
  }
});
