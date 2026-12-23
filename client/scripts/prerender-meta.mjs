import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  ROUTE_SEO,
  SITE_ORIGIN,
  buildStructuredData,
} from "../src/data/routeSeo.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const distDir = path.resolve(__dirname, "../dist");
const templatePath = path.join(distDir, "index.html");

function escapeHtml(value) {
  return String(value)
    .replace(/&/g, "&amp;")
    .replace(/"/g, "&quot;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");
}

function replaceMetaByName(html, name, content) {
  const pattern = new RegExp(
    `(<meta\\s+[^>]*name="${name}"[^>]*content=")[^"]*(")`,
    "s"
  );
  return html.replace(pattern, `$1${escapeHtml(content)}$2`);
}

function replaceMetaByProperty(html, prop, content) {
  const pattern = new RegExp(
    `(<meta\\s+[^>]*property="${prop}"[^>]*content=")[^"]*(")`,
    "s"
  );
  return html.replace(pattern, `$1${escapeHtml(content)}$2`);
}

const template = fs.readFileSync(templatePath, "utf8");
let generated = 0;

for (const [route, meta] of Object.entries(ROUTE_SEO)) {
  if (route === "/") continue;

  const url = `${SITE_ORIGIN}${route}`;
  const schemaJson = JSON.stringify(
    buildStructuredData(route, meta.title, meta.description),
    null,
    2
  ).replace(/</g, "\\u003c");

  let pageHtml = template;
  pageHtml = pageHtml.replace(
    /<title>[\s\S]*?<\/title>/,
    `<title>${escapeHtml(meta.title)}</title>`
  );
  pageHtml = pageHtml.replace(
    /(<link\s+rel="canonical"\s+href=")[^"]*(")/,
    `$1${escapeHtml(url)}$2`
  );
  pageHtml = replaceMetaByName(pageHtml, "description", meta.description);
  pageHtml = replaceMetaByProperty(pageHtml, "og:url", url);
  pageHtml = replaceMetaByProperty(pageHtml, "og:title", meta.title);
  pageHtml = replaceMetaByProperty(pageHtml, "og:description", meta.description);
  pageHtml = replaceMetaByName(pageHtml, "twitter:title", meta.title);
  pageHtml = replaceMetaByName(pageHtml, "twitter:description", meta.description);
  pageHtml = pageHtml.replace(
    /<script type="application\/ld\+json">[\s\S]*?<\/script>/,
    `<script type="application/ld+json">\n${schemaJson}\n    </script>`
  );
  pageHtml = pageHtml.replace(
    /<h1 style="[^"]*">[\s\S]*?<\/h1>/,
    `<h1 style="font-size:28px;margin:0 0 12px">${escapeHtml(meta.h1)}</h1>`
  );
  pageHtml = pageHtml.replace(
    /<p style="[^"]*">[\s\S]*?<\/p>/,
    `<p style="margin:0 0 16px">${escapeHtml(meta.lead)}</p>`
  );

  const outDir = path.join(distDir, route.replace(/^\/+/, ""));
  fs.mkdirSync(outDir, { recursive: true });
  fs.writeFileSync(path.join(outDir, "index.html"), pageHtml, "utf8");
  generated += 1;
}

console.log(`Prerendered SEO metadata HTML for ${generated} routes.`);
