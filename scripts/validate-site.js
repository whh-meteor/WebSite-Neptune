/* Run from any directory: node scripts/validate-site.js */
const fs = require("fs");
const path = require("path");
const vm = require("vm");
const root = path.resolve(__dirname, "..");
const pages = ["index.html", "docs/index.html"];
const files = new Map(pages.map(file => [file, fs.readFileSync(path.join(root, file), "utf8")]));
const sandbox = {};
vm.createContext(sandbox);
vm.runInContext(["js/i18n.js", "js/docs-i18n.js"].map(file => fs.readFileSync(path.join(root, file), "utf8")).join("\n") + "\nglobalThis.dict = I18N; globalThis.models = WEATHER_MODELS;", sandbox);
const errors = [];
if (require("./sync-hero")(files.get("index.html")) !== files.get("index.html")) {
  errors.push("轮播与 assets/hero 不一致，请运行 node scripts/sync-hero.js");
}
const keys = new Set();
let jsonCount = 0;
let localCount = 0;
const decode = value => value.replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&#39;/g, "'");
const ids = new Map([...files].map(([file, html]) => [file, [...html.matchAll(/\bid="([^"]+)"/g)].map(match => match[1])]));
const shareUrl = "https://pan.baidu.com/s/15Cm2ebk39K2V8eCf6gk4Tg?pwd=yq1c";
for (const [file, html] of files) {
  for (const match of html.matchAll(/data-i18n(?:-html|-placeholder|-title)?="([^"]+)"/g)) {
    keys.add(match[1]);
    for (const lang of ["zh-CN", "en"]) {
      if (typeof sandbox.dict[lang][match[1]] !== "string") errors.push(`${file}: ${lang} missing ${match[1]}`);
    }
  }
  for (const match of html.matchAll(/<([\w-]+)\b[^>]*\bdata-i18n="([^"]+)"[^>]*>([\s\S]*?)<\/\1>/g)) {
    const actual = decode(match[3].replace(/<[^>]*>/g, ""));
    if (actual !== sandbox.dict["zh-CN"][match[2]]) errors.push(`${file}: default Chinese differs for ${match[2]}: ${actual}`);
  }
  const pageIds = ids.get(file);
  if (new Set(pageIds).size !== pageIds.length) errors.push(`${file}: duplicate element IDs`);
  for (const match of html.matchAll(/<script\b[^>]*type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/g)) {
    try { JSON.parse(match[1]); jsonCount++; } catch (error) { errors.push(`${file}: invalid JSON-LD: ${error.message}`); }
  }
  for (const match of html.matchAll(/\b(?:href|src)="([^"]+)"/g)) {
    const href = decode(match[1]);
    if (/^(https?:|mailto:|data:)/.test(href)) {
      if (href.startsWith("https://pan.baidu.com/") && href !== shareUrl) errors.push(`${file}: stale download URL ${href}`);
      continue;
    }
    const [resource, fragment] = href.split("#");
    let target = resource ? path.resolve(root, path.dirname(file), decodeURIComponent(resource.split("?")[0])) : path.join(root, file);
    if (fs.existsSync(target) && fs.statSync(target).isDirectory()) target = path.join(target, "index.html");
    if (!fs.existsSync(target)) { errors.push(`${file}: missing local asset ${href}`); continue; }
    const relative = path.relative(root, target).replace(/\\/g, "/");
    if (fragment && ids.has(relative) && !ids.get(relative).includes(decodeURIComponent(fragment))) errors.push(`${file}: missing anchor ${href}`);
    localCount++;
  }
  if (/\.pdf\b|pdfModal/.test(html)) errors.push(`${file}: obsolete PDF entry`);
}
const zhKeys = Object.keys(sandbox.dict["zh-CN"]);
const enKeys = Object.keys(sandbox.dict.en);
for (const key of new Set([...zhKeys, ...enKeys])) {
  if (!(key in sandbox.dict["zh-CN"]) || !(key in sandbox.dict.en)) errors.push(`translation dictionaries differ at ${key}`);
}
const modelCount = Object.values(sandbox.models).reduce((total, models) => total + models.length, 0);
if (modelCount !== 19) errors.push(`weather model count: ${modelCount}`);
const metadata = JSON.parse([...files.get("index.html").matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)][0][1]);
if (metadata.softwareVersion !== "1.4.7" || metadata.downloadUrl !== shareUrl) errors.push("release metadata does not match 1.4.7");
const sitemap = fs.readFileSync(path.join(root, "sitemap.xml"), "utf8");
if (!sitemap.includes("https://cupgis.cn/docs/")) errors.push("sitemap missing documentation");
for (const file of ["index.html", "docs/index.html", "js/i18n.js", "js/docs-i18n.js", "js/main.js", "README.md", "AGENTS.md"]) {
  if (/1\.(?:3\.\d+|4\.[0-6])\b|Nuptune/.test(fs.readFileSync(path.join(root, file), "utf8"))) errors.push(`${file}: obsolete version or product claim`);
}
if (errors.length) { console.error(errors.join("\n")); process.exit(1); }
console.log(`OK: ${pages.length} pages; ${keys.size} i18n keys; ${jsonCount} JSON-LD blocks; ${localCount} local links/assets; ${modelCount} weather models; release 1.4.7.`);
console.log("External share contents require manual verification; static checks only validate the configured URL and access code.");
