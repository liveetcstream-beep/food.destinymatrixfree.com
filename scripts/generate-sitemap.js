#!/usr/bin/env node
const fs = require('fs');
const path = require('path');

const root = path.resolve(__dirname, '..');
const base = 'https://food.destinymatrixfree.com';
const today = new Date().toISOString().slice(0, 10);

const urls = [
  { loc: `${base}/`, priority: '1.0', freq: 'daily' },
  { loc: `${base}/posts`, priority: '0.9', freq: 'daily' },
  { loc: `${base}/about-us`, priority: '0.6', freq: 'monthly' },
  { loc: `${base}/contact-us`, priority: '0.5', freq: 'monthly' },
  { loc: `${base}/privacy-policy`, priority: '0.3', freq: 'yearly' },
  { loc: `${base}/terms-and-conditions`, priority: '0.3', freq: 'yearly' },
  { loc: `${base}/disclaimer`, priority: '0.3', freq: 'yearly' },
  { loc: `${base}/cookie-policy`, priority: '0.3', freq: 'yearly' }
];

const postsDir = path.join(root, 'posts');
for (const f of fs.readdirSync(postsDir).filter(x => x.endsWith('.html')).sort()) {
  urls.push({
    loc: `${base}/posts/${f.replace(/\.html$/, '')}`,
    priority: '0.8',
    freq: 'weekly'
  });
}

const xml = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">',
  ...urls.map(u => [
    '  <url>',
    `    <loc>${u.loc}</loc>`,
    `    <lastmod>${today}</lastmod>`,
    `    <changefreq>${u.freq}</changefreq>`,
    `    <priority>${u.priority}</priority>`,
    '  </url>'
  ].join('\n')),
  '</urlset>',
  ''
].join('\n');

fs.writeFileSync(path.join(root, 'sitemap.xml'), xml, 'utf8');
console.log(`[generate-sitemap] Wrote ${urls.length} URLs to sitemap.xml (${base}, lastmod=${today})`);
