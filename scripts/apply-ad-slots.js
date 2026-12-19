#!/usr/bin/env node
/**
 * Apply distinct AdSense Display Slot IDs & exact dimensions from ad-slots.json across:
 * - All posts/*.html (by data-ad-placement attribute)
 * - index.html & posts.html
 * - assets/js/main.js (AD_SLOTS config + in-feed unit)
 * - dashboard/seo-admin.html (generator templates)
 *
 * Usage: node scripts/apply-ad-slots.js
 */
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const cfg = JSON.parse(fs.readFileSync(path.join(root, 'ad-slots.json'), 'utf8'));

const placementToSpec = {
  'below-toc': cfg.belowToc,
  'in-content-1': cfg.inContent1,
  'in-content-2': cfg.inContent2,
  'sidebar': cfg.sidebar,
  'above-footer': cfg.aboveFooter,
  'home-top': cfg.homeTop,
  'home-grid': cfg.homeGrid,
  'in-feed': cfg.inFeed
};

function buildInsTag(placement, spec) {
  if (spec.responsive) {
    return `<ins class="adsbygoogle" style="display:block;" data-ad-client="ca-pub-5314498336592071" data-ad-placement="${placement}" data-ad-slot="${spec.slot}" data-ad-format="auto" data-full-width-responsive="true" data-lazy-ad="1"></ins>`;
  }
  return `<ins class="adsbygoogle" style="display:inline-block;width:${spec.width}px;height:${spec.height}px;" data-ad-client="ca-pub-5314498336592071" data-ad-placement="${placement}" data-ad-slot="${spec.slot}" data-lazy-ad="1"></ins>`;
}

function updateHtmlFile(filePath) {
  let html = fs.readFileSync(filePath, 'utf8');
  const orig = html;
  html = html.replace(/<ins\b[^>]*class="adsbygoogle"[^>]*><\/ins>/g, (tag) => {
    const pm = tag.match(/data-ad-placement="([^"]+)"/);
    if (!pm) return tag;
    const spec = placementToSpec[pm[1]];
    if (!spec) return tag;
    return buildInsTag(pm[1], spec);
  });
  if (html !== orig) {
    fs.writeFileSync(filePath, html, 'utf8');
    return true;
  }
  return false;
}

let updatedCount = 0;

// 1. All posts/*.html
const postsDir = path.join(root, 'posts');
for (const f of fs.readdirSync(postsDir)) {
  if (f.endsWith('.html') && updateHtmlFile(path.join(postsDir, f))) updatedCount++;
}

// 2. index.html, posts.html, dashboard/seo-admin.html
for (const rel of ['index.html', 'posts.html', 'dashboard/seo-admin.html']) {
  const full = path.join(root, rel);
  if (fs.existsSync(full) && updateHtmlFile(full)) updatedCount++;
}

// 3. assets/js/main.js AD_SLOTS block + in-feed ins tag
const mainJsPath = path.join(root, 'assets/js/main.js');
let mainJs = fs.readFileSync(mainJsPath, 'utf8');
const origMainJs = mainJs;

const newSlotsBlock = `const AD_SLOTS = {
            belowToc: '${cfg.belowToc.slot}',
            inContent1: '${cfg.inContent1.slot}',
            inContent2: '${cfg.inContent2.slot}',
            sidebar: '${cfg.sidebar.slot}',
            aboveFooter: '${cfg.aboveFooter.slot}',
            homeTop: '${cfg.homeTop.slot}',
            homeGrid: '${cfg.homeGrid.slot}',
            inFeed: '${cfg.inFeed.slot}'
        };`;
mainJs = mainJs.replace(/const AD_SLOTS = \{[\s\S]*?\};/, newSlotsBlock);

// Ensure in-feed unit uses exact 300x250 fixed dimensions for slot 6248953466
const inFeedStyle = cfg.inFeed.responsive
  ? `style="display:block;" data-ad-client="ca-pub-5314498336592071" data-ad-slot="' + AD_SLOTS.inFeed + '" data-ad-placement="in-feed" data-ad-format="auto" data-full-width-responsive="true" data-lazy-ad="1"`
  : `style="display:inline-block;width:${cfg.inFeed.width}px;height:${cfg.inFeed.height}px;" data-ad-client="ca-pub-5314498336592071" data-ad-slot="' + AD_SLOTS.inFeed + '" data-ad-placement="in-feed" data-lazy-ad="1"`;

mainJs = mainJs.replace(
  /<ins class="adsbygoogle"[^>]*data-ad-placement="in-feed"[^>]*><\/ins>/,
  `<ins class="adsbygoogle" ${inFeedStyle}></ins>`
);

if (mainJs !== origMainJs) {
  fs.writeFileSync(mainJsPath, mainJs, 'utf8');
  updatedCount++;
}

console.log(`[apply-ad-slots] Updated ${updatedCount} file(s) with real Display Ad slots from ad-slots.json`);
