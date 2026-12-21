#!/usr/bin/env node
// SEO check of the built website. Run from the repo root after `npm run build`:
//
//   node scripts/seo-audit/audit.mjs                   check and print the report
//   node scripts/seo-audit/audit.mjs --save before     also keep this result as "before"
//   node scripts/seo-audit/audit.mjs --compare before  fail (exit 1) if any error or warning is new since "before"
//
// It serves the build locally (out/ for a static export, `next start` otherwise), visits every page
// it can reach from the home page and the sitemap, and checks what search engines read: titles,
// descriptions, headings, canonical links, image alt text, structured data, links, sitemap and robots.txt.
// Reports go to scripts/seo-audit/out/ (not committed).
import { spawn } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import { extname, join, resolve } from "node:path";
import { parse } from "node-html-parser";

const ROOT = process.cwd();
const OUT_DIR = join(ROOT, "scripts/seo-audit/out");
const PORT = 4311;
const BASE = `http://127.0.0.1:${PORT}`;
const MAX_PAGES = 400;

const TITLE_MIN = 30;
const TITLE_MAX = 65;
const DESCRIPTION_MIN = 70;
const DESCRIPTION_MAX = 160;
const ARTICLE_MIN_LINKS = 3;

const args = process.argv.slice(2);
const saveAs = args.includes("--save") ? args[args.indexOf("--save") + 1] : null;
const compareWith = args.includes("--compare") ? args[args.indexOf("--compare") + 1] : null;

// ---------- Serving the build ----------

const TYPES = {
  ".html": "text/html; charset=utf-8",
  ".xml": "application/xml",
  ".txt": "text/plain",
  ".json": "application/json",
  ".js": "text/javascript",
  ".css": "text/css",
  ".webp": "image/webp",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".avif": "image/avif",
  ".gif": "image/gif",
  ".pdf": "application/pdf",
  ".woff2": "font/woff2",
};

function staticFile(dir, urlPath) {
  const clean = decodeURIComponent(urlPath.split("?")[0]);
  const candidates = [join(dir, clean), join(dir, clean, "index.html"), join(dir, `${clean.replace(/\/$/, "")}.html`)];
  return candidates.find((file) => file.startsWith(dir) && existsSync(file) && statSync(file).isFile()) ?? null;
}

async function startServer() {
  const outDir = resolve(ROOT, "out");
  if (existsSync(join(outDir, "index.html"))) {
    const server = createServer((req, res) => {
      const file = staticFile(outDir, req.url ?? "/");
      if (!file) {
        const notFound = join(outDir, "404.html");
        res.writeHead(404, { "content-type": TYPES[".html"] });
        res.end(existsSync(notFound) ? readFileSync(notFound) : "Not found");
        return;
      }
      res.writeHead(200, { "content-type": TYPES[extname(file)] ?? "application/octet-stream" });
      res.end(readFileSync(file));
    });
    await new Promise((done) => server.listen(PORT, "127.0.0.1", done));
    return { kind: "static export (out/)", stop: () => server.close() };
  }
  if (!existsSync(join(ROOT, ".next/BUILD_ID"))) {
    throw new Error("No build found. Run `npm run build` first.");
  }
  const next = spawn(join(ROOT, "node_modules/.bin/next"), ["start", "-p", String(PORT), "-H", "127.0.0.1"], {
    cwd: ROOT,
    stdio: ["ignore", "pipe", "pipe"],
    env: { ...process.env, NODE_ENV: "production" },
  });
  let log = "";
  next.stdout.on("data", (chunk) => (log += chunk));
  next.stderr.on("data", (chunk) => (log += chunk));
  for (let attempt = 0; attempt < 60; attempt += 1) {
    try {
      const response = await fetch(`${BASE}/`, { redirect: "manual" });
      if (response.status > 0) return { kind: "next start", stop: () => next.kill("SIGTERM") };
    } catch {
      await new Promise((wait) => setTimeout(wait, 500));
    }
  }
  next.kill("SIGTERM");
  throw new Error(`next start did not answer on port ${PORT}.\n${log.slice(-2000)}`);
}

// ---------- Fetching ----------

async function get(path) {
  try {
    const response = await fetch(`${BASE}${path}`, { redirect: "manual" });
    const type = response.headers.get("content-type") ?? "";
    const body = type.includes("text") || type.includes("xml") || type.includes("json") ? await response.text() : "";
    return { status: response.status, type, body, location: response.headers.get("location") };
  } catch (error) {
    return { status: 0, type: "", body: "", location: null, error: String(error) };
  }
}

/** Follows up to 5 local redirects; returns the final response and path. */
async function getFollow(path) {
  let current = path;
  for (let hop = 0; hop < 5; hop += 1) {
    const response = await get(current);
    if (response.status >= 300 && response.status < 400 && response.location) {
      const next = new URL(response.location, `${BASE}${current}`);
      if (next.origin !== BASE) return { ...response, path: current, external: next.href };
      current = next.pathname + next.search;
      continue;
    }
    return { ...response, path: current };
  }
  return { status: 0, type: "", body: "", path: current, error: "too many redirects" };
}

// ---------- Helpers ----------

const ASSET = /\.(webp|png|jpe?g|svg|gif|avif|ico|pdf|xml|txt|json|js|css|woff2?|mp4|webm)$/i;

/** Same path with or without a trailing slash counts as one page. */
const pageKey = (path) => (path === "/" ? "/" : path.replace(/\/+$/, ""));

function sameSite(url, origin) {
  const strip = (host) => host.replace(/^www\./, "");
  return strip(url.host) === strip(new URL(origin).host);
}

function internalPath(href, fromPath, origin) {
  if (!href || /^(mailto:|tel:|sms:|javascript:|#|data:)/i.test(href)) return null;
  let url;
  try {
    url = new URL(href, `${origin}${fromPath}`);
  } catch {
    return null;
  }
  if (!/^https?:$/.test(url.protocol) || !sameSite(url, origin)) return null;
  return decodeURI(url.pathname);
}

const text = (node) => (node?.text ?? "").replace(/\s+/g, " ").trim();
const attr = (root, selector, name) => root.querySelector(selector)?.getAttribute(name)?.trim() ?? null;

function schemaTypes(data, found = new Set()) {
  if (Array.isArray(data)) data.forEach((item) => schemaTypes(item, found));
  else if (data && typeof data === "object") {
    const type = data["@type"];
    (Array.isArray(type) ? type : type ? [type] : []).forEach((value) => found.add(String(value)));
    Object.values(data).forEach((value) => schemaTypes(value, found));
  }
  return found;
}

const BUSINESS_TYPES = /Organization|LocalBusiness|Service$|Store|Business|ChildCare|Laundry|DryCleaning|Person|Corporation/;
const ARTICLE_TYPES = /^(Article|BlogPosting|NewsArticle)$/;

// ---------- The audit ----------

async function audit() {
  const issues = [];
  const add = (severity, rule, path, message, detail = "") =>
    issues.push({ severity, rule, path, message, key: `${rule} ${path}${detail ? ` ${detail}` : ""}` });

  // robots.txt and sitemap.xml
  const robots = await getFollow("/robots.txt");
  const sitemap = await getFollow("/sitemap.xml");
  const sitemapLocs = sitemap.status === 200 ? [...sitemap.body.matchAll(/<loc>\s*([^<\s]+)\s*<\/loc>/g)].map((m) => m[1]) : [];
  const origin = (() => {
    if (sitemapLocs[0]) return new URL(sitemapLocs[0]).origin;
    const line = robots.body.match(/^sitemap:\s*(\S+)/im);
    return line ? new URL(line[1]).origin : null;
  })();
  if (!origin) throw new Error("Can't tell the site's address: no sitemap.xml locations and no Sitemap line in robots.txt.");

  if (robots.status !== 200) add("error", "robots-missing", "/robots.txt", "robots.txt is missing.");
  else {
    if (/^disallow:\s*\/\s*$/im.test(robots.body) && !/^allow:\s*\/\s*$/im.test(robots.body))
      add("error", "robots-blocks-all", "/robots.txt", "robots.txt blocks the whole site.");
    const line = robots.body.match(/^sitemap:\s*(\S+)/im);
    if (!line) add("warning", "robots-no-sitemap", "/robots.txt", "robots.txt doesn't point to the sitemap.");
    else if (new URL(line[1]).origin !== origin)
      add("error", "robots-sitemap-host", "/robots.txt", `robots.txt points to ${line[1]}, not ${origin}/sitemap.xml.`);
  }
  if (sitemap.status !== 200 || !sitemapLocs.length) add("error", "sitemap-missing", "/sitemap.xml", "sitemap.xml is missing or empty.");

  const inSitemap = new Map();
  for (const loc of sitemapLocs) {
    const url = new URL(loc);
    if (url.origin !== origin) add("error", "sitemap-host", url.pathname, `Sitemap address ${loc} doesn't use ${origin}.`);
    inSitemap.set(pageKey(decodeURI(url.pathname)), decodeURI(url.pathname));
  }

  // Crawl
  const pages = new Map(); // key -> page info
  const queue = ["/", ...inSitemap.values()];
  const queued = new Set(queue.map(pageKey));
  const linksTo = new Map(); // target key -> Set of source keys (links inside <main>)
  const anyLinkTo = new Map(); // target key -> Set of source keys (any link)
  const brokenLinks = new Map(); // target path -> Set of sources
  const assets = new Map(); // asset path -> Set of sources

  while (queue.length && pages.size < MAX_PAGES) {
    const path = queue.shift();
    const response = await getFollow(path);
    const key = pageKey(response.path);
    if (pages.has(key)) continue;
    const page = { path: response.path, requested: path, status: response.status, links: [], mainLinks: [] };
    pages.set(key, page);
    if (response.status !== 200 || !response.type.includes("html")) continue;

    const root = parse(response.body, { comment: false });
    page.root = root;
    const main = root.querySelector("main") ?? root.querySelector("body");
    const mainAnchors = new Set(main ? main.querySelectorAll("a") : []);
    const inChrome = (node) => {
      for (let parent = node.parentNode; parent; parent = parent.parentNode) {
        if (["header", "nav", "footer"].includes(parent.rawTagName?.toLowerCase())) return true;
      }
      return false;
    };

    for (const anchor of root.querySelectorAll("a")) {
      const target = internalPath(anchor.getAttribute("href"), response.path, origin);
      if (!target) continue;
      if (ASSET.test(target)) {
        if (!assets.has(target)) assets.set(target, new Set());
        assets.get(target).add(response.path);
        continue;
      }
      const targetKey = pageKey(target);
      if (targetKey === key) continue;
      if (!anyLinkTo.has(targetKey)) anyLinkTo.set(targetKey, new Set());
      anyLinkTo.get(targetKey).add(key);
      if (mainAnchors.has(anchor) && !inChrome(anchor)) {
        if (!linksTo.has(targetKey)) linksTo.set(targetKey, new Set());
        linksTo.get(targetKey).add(key);
        page.mainLinks.push(target);
      }
      page.links.push(target);
      if (!queued.has(targetKey) && !target.startsWith("/api/") && !target.startsWith("/_next/")) {
        queued.add(targetKey);
        queue.push(target);
      }
    }
    for (const image of root.querySelectorAll("img")) {
      const src = image.getAttribute("src");
      const target = src ? internalPath(src, response.path, origin) : null;
      if (target && !target.startsWith("/_next/image")) {
        if (!assets.has(target)) assets.set(target, new Set());
        assets.get(target).add(response.path);
      }
    }
  }

  // Broken internal links
  for (const [key, page] of pages) {
    if (page.status === 200) continue;
    const sources = [...(anyLinkTo.get(key) ?? [])];
    if (inSitemap.has(key)) add("error", "sitemap-broken", page.requested, `In the sitemap but answers ${page.status || "nothing"}.`);
    if (sources.length) brokenLinks.set(page.requested, sources);
  }
  for (const [target, sources] of brokenLinks) {
    add("error", "broken-link", target, `Linked from ${sources.slice(0, 5).join(", ")}${sources.length > 5 ? " and more" : ""}, but the page answers ${pages.get(pageKey(target))?.status || "nothing"}.`);
  }
  for (const [target, sources] of assets) {
    const response = await getFollow(target);
    if (response.status !== 200) add("error", "missing-file", target, `Used on ${[...sources].slice(0, 5).join(", ")}, but the file answers ${response.status || "nothing"}.`);
  }

  // Page checks
  const titles = new Map();
  const descriptions = new Map();
  const indexable = [];
  for (const [key, page] of pages) {
    const root = page.root;
    if (!root) continue;
    const path = page.path;
    const robotsMeta = (attr(root, 'meta[name="robots"]', "content") ?? "").toLowerCase();
    const noindex = robotsMeta.includes("noindex");
    page.noindex = noindex;
    const notFoundPage = /404|not found/i.test(text(root.querySelector("title")));
    if (noindex) {
      if (inSitemap.has(key)) add("error", "sitemap-noindex", path, "In the sitemap but marked noindex.");
      continue;
    }
    if (notFoundPage) continue;
    indexable.push(page);

    if (!root.querySelector("html")?.getAttribute("lang")) add("error", "lang-missing", path, "The <html> tag has no lang.");

    const title = text(root.querySelector("title"));
    if (!title) add("error", "title-missing", path, "No <title>.");
    else {
      if (title.length > TITLE_MAX) add("warning", "title-long", path, `Title is ${title.length} characters (over ${TITLE_MAX}): "${title}"`);
      if (title.length < TITLE_MIN) add("warning", "title-short", path, `Title is ${title.length} characters (under ${TITLE_MIN}): "${title}"`);
      if (!titles.has(title)) titles.set(title, []);
      titles.get(title).push(path);
    }

    const description = attr(root, 'meta[name="description"]', "content");
    if (!description) add("error", "description-missing", path, "No meta description.");
    else {
      if (description.length > DESCRIPTION_MAX) add("warning", "description-long", path, `Description is ${description.length} characters (over ${DESCRIPTION_MAX}).`);
      if (description.length < DESCRIPTION_MIN) add("warning", "description-short", path, `Description is ${description.length} characters (under ${DESCRIPTION_MIN}).`);
      if (!descriptions.has(description)) descriptions.set(description, []);
      descriptions.get(description).push(path);
    }

    const h1s = root.querySelectorAll("h1");
    if (!h1s.length) add("error", "h1-missing", path, "No <h1>.");
    if (h1s.length > 1) add("warning", "h1-several", path, `${h1s.length} <h1> headings: ${h1s.map((h) => `"${text(h)}"`).join(", ")}`);

    const canonical = attr(root, 'link[rel="canonical"]', "href");
    if (!canonical) add("error", "canonical-missing", path, "No canonical link.");
    else {
      let url;
      try {
        url = new URL(canonical);
      } catch {
        add("error", "canonical-relative", path, `Canonical "${canonical}" is not a full address.`);
      }
      if (url) {
        if (url.origin !== origin) add("error", "canonical-host", path, `Canonical uses ${url.origin}, the sitemap uses ${origin}.`);
        if (pageKey(decodeURI(url.pathname)) !== key) add("warning", "canonical-other-page", path, `Canonical points to ${url.pathname}.`);
      }
    }

    for (const property of ["og:title", "og:description", "og:image"]) {
      if (!attr(root, `meta[property="${property}"]`, "content")) add("warning", "social-tags", path, `No ${property} tag.`, property);
    }

    for (const image of root.querySelectorAll("img")) {
      if (image.getAttribute("alt") === undefined) {
        add("error", "img-alt-missing", path, `Image without alt: ${image.getAttribute("src") ?? "(no src)"}`, image.getAttribute("src") ?? "");
      }
    }

    const types = new Set();
    for (const script of root.querySelectorAll('script[type="application/ld+json"]')) {
      try {
        schemaTypes(JSON.parse(script.text), types);
      } catch (error) {
        add("error", "schema-invalid", path, `Structured data that isn't valid JSON: ${String(error.message).slice(0, 80)}`);
      }
    }
    page.schema = types;
    if (key === "/" && ![...types].some((type) => BUSINESS_TYPES.test(type)))
      add("warning", "schema-business-missing", path, "The home page has no business (Organization or LocalBusiness) structured data.");

    const bodyText = text(root.querySelector("body"));
    if (/\[?Missing Info/i.test(bodyText)) add("error", "missing-info", path, "The page shows a [Missing Info] placeholder.");

    let last = 1;
    for (const heading of root.querySelectorAll("h1, h2, h3, h4, h5, h6")) {
      const level = Number(heading.rawTagName.slice(1));
      if (level > last + 1) {
        add("info", "heading-skip", path, `Heading jumps from h${last} to h${level}: "${text(heading)}"`, `h${last}-h${level}`);
        break;
      }
      last = level;
    }

    const isArticle = /^\/blog\/[^/]+$/.test(key);
    if (isArticle) {
      if (![...types].some((type) => ARTICLE_TYPES.test(type))) add("warning", "schema-article-missing", path, "Blog article without Article or BlogPosting structured data.");
      const internal = new Set(page.mainLinks.map(pageKey).filter((target) => target !== key));
      if (internal.size < ARTICLE_MIN_LINKS) add("warning", "article-few-links", path, `Links to ${internal.size} other pages of the site from its text (aim for ${ARTICLE_MIN_LINKS} or more).`);
    }
  }

  for (const [title, paths] of titles) if (paths.length > 1) add("error", "title-duplicate", paths.join(" "), `Same title on ${paths.length} pages: "${title}"`);
  for (const [description, paths] of descriptions) if (paths.length > 1) add("error", "description-duplicate", paths.join(" "), `Same description on ${paths.length} pages: "${description.slice(0, 80)}…"`);

  // Sitemap coverage and links between pages
  const indexableKeys = new Set(indexable.map((page) => pageKey(page.path)));
  for (const page of indexable) {
    const key = pageKey(page.path);
    if (inSitemap.size && !inSitemap.has(key)) add("warning", "not-in-sitemap", page.path, "Indexable page that the sitemap leaves out.");
    if (key !== "/" && !anyLinkTo.has(key)) add("warning", "orphan-page", page.path, "No other page links here.");
  }
  // Opportunities: articles that few other pages point to from their text.
  for (const page of indexable) {
    const key = pageKey(page.path);
    if (!/^\/blog\/[^/]+$/.test(key)) continue;
    const from = [...(linksTo.get(key) ?? [])].filter((source) => source !== "/" && source !== "/blog" && indexableKeys.has(source));
    if (from.length < 2) add("info", "article-few-inbound", page.path, `Linked from the text of ${from.length} other page${from.length === 1 ? "" : "s"}${from.length ? ` (${from.join(", ")})` : ""}.`);
  }

  return { origin, pages: pages.size, indexable: indexable.length, sitemap: sitemapLocs.length, issues };
}

// ---------- Report ----------

function printReport(result) {
  const bySeverity = (severity) => result.issues.filter((issue) => issue.severity === severity);
  const lines = [
    `SEO check of ${result.origin}: ${result.pages} pages visited, ${result.indexable} indexable, ${result.sitemap} in the sitemap.`,
    `${bySeverity("error").length} errors, ${bySeverity("warning").length} warnings, ${bySeverity("info").length} opportunities.`,
  ];
  for (const [severity, label] of [
    ["error", "Errors"],
    ["warning", "Warnings"],
    ["info", "Opportunities"],
  ]) {
    const list = bySeverity(severity);
    if (!list.length) continue;
    lines.push("", `${label}:`);
    for (const issue of list) lines.push(`- [${issue.rule}] ${issue.path}: ${issue.message}`);
  }
  console.log(lines.join("\n"));
}

const server = await startServer();
let exitCode = 0;
try {
  const result = await audit();
  result.checkedAt = new Date().toISOString();
  result.build = server.kind;
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(join(OUT_DIR, "report.json"), JSON.stringify(result, null, 2));
  if (saveAs) writeFileSync(join(OUT_DIR, `${saveAs}.json`), JSON.stringify(result, null, 2));
  printReport(result);

  if (compareWith) {
    const file = join(OUT_DIR, `${compareWith}.json`);
    if (!existsSync(file)) throw new Error(`No saved result named "${compareWith}". Run with --save ${compareWith} first.`);
    const before = JSON.parse(readFileSync(file, "utf8"));
    const serious = (list) => new Map(list.filter((issue) => issue.severity !== "info").map((issue) => [issue.key, issue]));
    const old = serious(before.issues);
    const now = serious(result.issues);
    const added = [...now.values()].filter((issue) => !old.has(issue.key));
    const fixed = [...old.values()].filter((issue) => !now.has(issue.key));
    console.log(`\nCompared with "${compareWith}": ${fixed.length} fixed, ${added.length} new.`);
    for (const issue of fixed) console.log(`  fixed: [${issue.rule}] ${issue.path}`);
    for (const issue of added) console.log(`  NEW:   [${issue.rule}] ${issue.path}: ${issue.message}`);
    if (added.length) {
      console.log("\nThe change added new errors or warnings. Fix them or undo the change.");
      exitCode = 1;
    }
  }
} catch (error) {
  console.error(`SEO check failed: ${error.message}`);
  exitCode = 2;
} finally {
  server.stop();
}
process.exit(exitCode);
