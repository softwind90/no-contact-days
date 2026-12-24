#!/usr/bin/env node
/**
 * Lightweight static layout & metadata synchronizer for No Contact Days 2.0.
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

const TEXTING_SLUGS = new Set([
  "texting/",
  "what-to-text-an-ex/",
  "should-i-text-my-ex/",
  "what-if-my-ex-texts-me/",
  "should-i-text-my-ex-happy-birthday/",
  "texting-your-ex-after-no-contact/",
  "how-to-text-your-ex-without-looking-desperate/",
  "last-text-before-no-contact/",
  "broke-no-contact/"
]);

const TOOL_SLUGS = new Set([
  "tools/",
  "no-contact-tracker/",
  "no-contact-tracker-printable/",
  "no-contact-calculator/",
  "breakup-days-calculator/",
  "no-contact-milestone-card/"
]);

const FOOTER_LINKS = [
  { slug: "", label: "My Tracker" },
  { slug: "texting/", label: "Texting" },
  { slug: "guides/", label: "Guides" },
  { slug: "tools/", label: "All Tools" },
  { slug: "no-contact-calculator/", label: "Calculator" },
  { slug: "want-to-text-your-ex/#unsent-message-tool", label: "SOS pause" },
  { slug: "no-contact-milestone-card/", label: "Milestone card" },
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

function getActiveSection(currentSlug) {
  if (currentSlug === "") return "tracker";
  if (currentSlug === "want-to-text-your-ex/") return "sos";
  if (TEXTING_SLUGS.has(currentSlug)) return "texting";
  if (TOOL_SLUGS.has(currentSlug)) return "more";
  return "guides";
}

function buildHeader(isRoot, currentSlug) {
  const prefix = isRoot ? "./" : "../";
  const active = getActiveSection(currentSlug);
  const homeHref = isRoot ? "#top" : "../";
  const brandMarkup = isRoot
    ? `<a class="brand-row" href="${homeHref}" aria-label="No Contact Days home">
        <img class="brand-mark brand-image" src="./assets/moonlit-brand-moon.png" alt="" width="36" height="36" />
        <span>No Contact Days</span>
      </a>`
    : `<a class="brand-row" href="${homeHref}"><span class="brand-mark">N</span><span>No Contact Days</span></a>`;

  const navItems = [
    { key: "tracker", href: isRoot ? "./" : "../", label: "My Tracker" },
    { key: "texting", href: `${prefix}texting/`, label: "Texting" },
    { key: "guides", href: `${prefix}guides/`, label: "Guides" }
  ];

  const navLines = navItems.map(({ key, href, label }) => {
    const attr = active === key ? ' aria-current="page"' : "";
    return `        <a href="${href}"${attr}>${label}</a>`;
  });

  const sosActive = active === "sos" ? ' aria-current="page"' : "";
  const sosHref = `${prefix}want-to-text-your-ex/#unsent-message-tool`;

  return `<header class="site-header">
      ${brandMarkup}
      <nav class="site-nav" aria-label="Main navigation">
${navLines.join("\n")}
      </nav>
      <a class="nav-sos-btn" href="${sosHref}"${sosActive} aria-label="SOS: pause before texting your ex">SOS · Pause</a>
    </header>`;
}

function buildMobileBottomNav(isRoot, currentSlug) {
  const prefix = isRoot ? "./" : "../";
  const active = getActiveSection(currentSlug);
  const items = [
    {
      key: "tracker",
      href: isRoot ? "./" : "../",
      label: "Tracker",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>'
    },
    {
      key: "texting",
      href: `${prefix}texting/`,
      label: "Texting",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 12a8 8 0 0 1-8 8H7l-4 3 1.5-4.5A8 8 0 1 1 21 12Z"/></svg>'
    },
    {
      key: "guides",
      href: `${prefix}guides/`,
      label: "Guides",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v17H6.5A2.5 2.5 0 0 0 4 22V5.5Z"/><path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20"/></svg>'
    },
    {
      key: "more",
      href: `${prefix}tools/`,
      label: "More",
      icon: '<svg viewBox="0 0 24 24" aria-hidden="true"><rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="13.5" width="6.5" height="6.5" rx="1.5"/></svg>'
    }
  ];

  const links = items.map(({ key, href, label, icon }) => {
    const attr = active === key ? ' aria-current="page"' : "";
    return `      <a href="${href}"${attr}>${icon}<span>${label}</span></a>`;
  });

  return `<nav class="mobile-bottom-nav" aria-label="Mobile navigation">\n${links.join("\n")}\n    </nav>`;
}

function buildFooterNav(isRoot) {
  const prefix = isRoot ? "./" : "../";
  const lines = FOOTER_LINKS.map(({ slug, label }) => {
    const href = slug === "" ? (isRoot ? "./" : "../") : `${prefix}${slug}`;
    return `          <a href="${href}">${label}</a>`;
  });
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

  // 1. Standardize unified 2.0 site header across ALL active pages (including homepage)
  const headerRe = /<header class="site-header">[\s\S]*?<\/header>/;
  if (headerRe.test(updated)) {
    updated = updated.replace(headerRe, buildHeader(isRoot, currentSlug));
  }

  // 2. Standardize footer links across all active pages
  const footerNavRe = /<nav class="footer-links"[^>]*>[\s\S]*?<\/nav>/;
  if (footerNavRe.test(updated)) {
    updated = updated.replace(footerNavRe, buildFooterNav(isRoot));
  }

  // 3. Inject or update fixed mobile bottom navigation bar
  const mobileNavMarkup = buildMobileBottomNav(isRoot, currentSlug);
  const mobileNavRe = /<nav class="mobile-bottom-nav"[^>]*>[\s\S]*?<\/nav>/;
  if (mobileNavRe.test(updated)) {
    updated = updated.replace(mobileNavRe, mobileNavMarkup);
  } else if (updated.includes("</footer>")) {
    updated = updated.replace("</footer>", `</footer>\n\n    ${mobileNavMarkup}`);
  }

  // 4. Ensure OpenGraph & Twitter meta tags exist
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

  // 5. Ensure PWA manifest, theme-color, and pwa.js registration across all active pages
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
