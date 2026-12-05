#!/usr/bin/env node
/**
 * Lightweight static layout & metadata synchronizer for No Contact Days.
 * Usage:
 *   node scripts/sync-layout.mjs          # sync all active pages in place
 *   node scripts/sync-layout.mjs --check  # exit 1 if any page is out of sync
 */

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, "..");
const checkOnly = process.argv.includes("--check");

const SUBPAGE_NAV = [
  { slug: "tools/", label: "Tools" },
  { slug: "no-contact-tracker/", label: "Tracker" },
  { slug: "no-contact-calculator/", label: "Calculator" },
  { slug: "want-to-text-your-ex/", label: "Texting Urge" },
  { slug: "no-contact-rule-after-breakup/", label: "No Contact Rule" }
];

const FOOTER_LINKS = [
  { slug: "tools/", label: "Tools" },
  { slug: "no-contact-tracker/", label: "Tracker" },
  { slug: "no-contact-calculator/", label: "Calculator" },
  { slug: "want-to-text-your-ex/", label: "SOS pause" },
  { slug: "no-contact-milestone-card/", label: "Milestone card" },
  { slug: "no-contact-rule-after-breakup/", label: "No contact rule" },
  { slug: "about/", label: "About" },
  { slug: "editorial-policy/", label: "Editorial policy" },
  { slug: "privacy/", label: "Privacy" }
];

const OG_IMAGE = "https://www.thenocontacttracker.com/assets/og-default.png";
const OG_IMAGE_ALT = "No Contact Days, a private no contact tracker";

function walkHtml(dir, results = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name.startsWith(".") || entry.name === "node_modules" || entry.name === "scripts" || entry.name === "tests") {
      continue;
    }
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkHtml(full, results);
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      results.push(full);
    }
  }
  return results.sort();
}

function escapeAttr(value) {
  return String(value || "")
    .replaceAll("&", "&amp;")
    .replaceAll('"', "&quot;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;");
}

function unescapeAttr(value) {
  return String(value || "")
    .replaceAll("&quot;", '"')
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">");
}

function buildSubpageNav(currentSlug) {
  const lines = SUBPAGE_NAV.map(({ slug, label }) => {
    const active = currentSlug === slug ? ' aria-current="page"' : "";
    return `        <a href="../${slug}"${active}>${label}</a>`;
  });
  return `<nav class="site-nav" aria-label="Main navigation">\n${lines.join("\n")}\n      </nav>`;
}

function buildFooterNav(isRoot) {
  const prefix = isRoot ? "./" : "../";
  const lines = FOOTER_LINKS.map(({ slug, label }) => `          <a href="${prefix}${slug}">${label}</a>`);
  return `<nav class="footer-links" aria-label="Footer links">\n${lines.join("\n")}\n        </nav>`;
}

function syncPage(filePath) {
  const rel = path.relative(root, filePath).replaceAll(path.sep, "/");
  if (rel.startsWith("google") || rel === "content-roadmap.html") {
    return { rel, changed: false, skipped: true };
  }

  const isRoot = rel === "index.html";
  const currentSlug = isRoot ? "" : rel.replace(/index\.html$/, "");
  const original = fs.readFileSync(filePath, "utf8");
  let updated = original;

  // 1. Standardize subpage top navigation
  if (!isRoot) {
    const navRe = /<nav class="site-nav"[^>]*>[\s\S]*?<\/nav>/;
    if (navRe.test(updated)) {
      updated = updated.replace(navRe, buildSubpageNav(currentSlug));
    }
  }

  // 2. Standardize footer links across all active pages
  const footerNavRe = /<nav class="footer-links"[^>]*>[\s\S]*?<\/nav>/;
  if (footerNavRe.test(updated)) {
    updated = updated.replace(footerNavRe, buildFooterNav(isRoot));
  }

  // 3. Ensure OpenGraph & Twitter meta tags exist
  if (!updated.includes('property="og:title"')) {
    const titleMatch = updated.match(/<title>([\s\S]*?)<\/title>/);
    const descMatch = updated.match(/<meta\s+name="description"\s+content="([^"]*)"\s*\/>/s);
    const canonicalMatch = updated.match(/<link\s+rel="canonical"\s+href="([^"]*)"\s*\/>/);

    const title = unescapeAttr((titleMatch?.[1] || "No Contact Days").trim());
    const desc = unescapeAttr((descMatch?.[1] || "Private no contact tracker and breakup recovery tools.").trim());
    const url = canonicalMatch?.[1] || `https://www.thenocontacttracker.com/${currentSlug}`;

    const ogBlock = [
      `    <meta property="og:title" content="${escapeAttr(title)}" />`,
      `    <meta property="og:description" content="${escapeAttr(desc)}" />`,
      `    <meta property="og:type" content="website" />`,
      `    <meta property="og:url" content="${escapeAttr(url)}" />`,
      `    <meta property="og:image" content="${OG_IMAGE}" />`,
      `    <meta property="og:image:alt" content="${OG_IMAGE_ALT}" />`,
      `    <meta name="twitter:card" content="summary_large_image" />`
    ].join("\n");

    if (canonicalMatch) {
      updated = updated.replace(canonicalMatch[0], `${ogBlock}\n    ${canonicalMatch[0]}`);
    }
  } else if (!updated.includes('name="twitter:card"')) {
    const ogAltMatch = updated.match(/<meta\s+property="og:image:alt"\s+content="[^"]*"\s*\/>/);
    if (ogAltMatch) {
      updated = updated.replace(
        ogAltMatch[0],
        `${ogAltMatch[0]}\n    <meta name="twitter:card" content="summary_large_image" />`
      );
    }
  }

  // 4. Ensure PWA manifest, theme-color, and pwa.js registration across all active pages
  const prefix = isRoot ? "./" : "../";
  if (!updated.includes('rel="manifest"')) {
    const pwaHeadBlock = [
      `    <meta name="theme-color" content="#081b2a" />`,
      `    <meta name="apple-mobile-web-app-capable" content="yes" />`,
      `    <meta name="apple-mobile-web-app-status-bar-style" content="black-translucent" />`,
      `    <link rel="manifest" href="${prefix}manifest.webmanifest" />`
    ].join("\n");
    const stylesheetTag = `    <link rel="stylesheet" href="${prefix}styles.css" />`;
    if (updated.includes(stylesheetTag)) {
      updated = updated.replace(stylesheetTag, `${pwaHeadBlock}\n${stylesheetTag}`);
    }
  }

  if (!updated.includes("pwa.js")) {
    updated = updated.replace("  </body>", `    <script src="${prefix}pwa.js"></script>\n  </body>`);
  }

  const changed = updated !== original;
  if (changed && !checkOnly) {
    fs.writeFileSync(filePath, updated, "utf8");
  }
  return { rel, changed, skipped: false };
}

const files = walkHtml(root);
const changedFiles = [];

for (const file of files) {
  const res = syncPage(file);
  if (res.changed) changedFiles.push(res.rel);
}

if (checkOnly) {
  if (changedFiles.length > 0) {
    console.error(`Layout/meta drift detected in ${changedFiles.length} file(s):`);
    for (const f of changedFiles) console.error(`  - ${f}`);
    process.exit(1);
  }
  console.log(`All ${files.length - 2} active pages are in sync.`);
} else {
  console.log(`Synced ${changedFiles.length} of ${files.length - 2} active pages.`);
}
