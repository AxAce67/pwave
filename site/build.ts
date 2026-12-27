import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { INVITE, REPO, SITE, content, documents, type Lang } from "./content.ts";

interface Stage {
  time: string;
  ja: StageText;
  en: StageText;
}
interface StageText {
  content: string;
  description: string;
  footer: string;
  alt: string;
}

const root = import.meta.dirname;
const out = path.join(root, "dist");
const readJson = <T>(name: string): T => JSON.parse(readFileSync(path.join(root, name), "utf8")) as T;
const stages = readJson<Stage[]>("stages.json");
const wave = readJson<[number, number][]>("wave.json");

// The waveform starts at the origin time.
const WAVE_START = "21:54:48";
const WAVE_SECONDS = 942;
const toSeconds = (time: string) => time.split(":").reduce((total, part) => total * 60 + Number(part), 0);
const position = (time: string) => ((toSeconds(time) - toSeconds(WAVE_START)) / WAVE_SECONDS) * 100;

const escape = (value: string) => value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** Converts the few Discord Markdown rules that PWave uses. */
const markdown = (value: string) =>
  escape(value)
    .split("\n")
    .map((line) => (line.startsWith("-# ") ? `<small>${line.slice(3)}</small>` : line))
    .join("<br>")
    .replace(/\*\*(.+?)\*\*/g, "<b>$1</b>")
    .replace(/\[([^\]]+)\]\((https:[^)]+)\)/g, '<a href="$2">$1</a>');

const wavePath = wave.map(([low, high], y) => `M${low - 1} ${y}H${high + 1}`).join("");

const home = (lang: Lang) => (lang === "ja" ? "/" : "/en/");

function page(lang: Lang, route: string, title: string, description: string, body: string, hasDemo = false): string {
  const t = content[lang];
  const other: Lang = lang === "ja" ? "en" : "ja";
  const anchor = (id: string) => (hasDemo ? `#${id}` : `${home(lang)}#${id}`);
  return `<!doctype html>
<html lang="${lang}">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>${title}</title>
<meta name="description" content="${escape(description)}">
<meta name="theme-color" content="#d33a25">
<link rel="canonical" href="${SITE}${home(lang)}${route}">
<link rel="alternate" hreflang="ja" href="${SITE}${home("ja")}${route}">
<link rel="alternate" hreflang="en" href="${SITE}${home("en")}${route}">
<link rel="alternate" hreflang="x-default" href="${SITE}${home("ja")}${route}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="PWave">
<meta property="og:title" content="${title}">
<meta property="og:description" content="${escape(description)}">
<meta property="og:url" content="${SITE}${home(lang)}${route}">
<meta property="og:image" content="${SITE}/img/og.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-96.png">
<link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="preload" href="/fonts/bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header class="top">
<a class="brand" href="${home(lang)}"><img src="/img/logo.png" height="34" alt="">PWave</a>
<nav>${Object.entries(t.nav).map(([id, label]) => `<a href="${anchor(id)}">${label}</a>`).join("")}</nav>
<a class="lang" href="${home(other)}${route}" lang="${other}" hreflang="${other}">${t.footer.other}</a>
</header>
<main>
${body}
</main>
<footer>
<div class="wrap">
<p class="links"><a href="${home(lang)}">${t.footer.home}</a><a href="${home(lang)}terms/">${t.footer.terms}</a><a href="${home(lang)}privacy/">${t.footer.privacy}</a><a href="${REPO}">GitHub</a></p>
<p>${t.footer.sources}: <a href="https://www.jma.go.jp/bosai/map.html#contents=earthquake_map">${lang === "ja" ? "気象庁" : "Japan Meteorological Agency"}</a>, <a href="https://www.p2pquake.net/">${lang === "ja" ? "P2P地震情報" : "P2PQuake"}</a>, <a href="https://wolfx.jp/">Wolfx Project</a><br>
${t.footer.wave}: <a href="https://doi.org/10.7914/SN/II">Global Seismograph Network (II)</a></p>
</div>
</footer>
${hasDemo ? '<script src="/demo.js" defer></script>\n' : ""}</body>
</html>
`;
}

function demo(lang: Lang): string {
  const { demo: t } = content[lang];
  const input = (_: Stage, i: number) =>
    `<input type="radio" name="stage" id="s${i + 1}"${i === 0 ? " checked" : ""}><label for="s${i + 1}"><time>${stages[i]?.time}</time><b>${t.stages[i]}</b></label>`;
  const message = (stage: Stage, i: number) => {
    const text = stage[lang];
    return `<article class="message m${i + 1}">
<img class="avatar" src="/img/icon-96.png" width="40" height="40" alt="">
<div><p class="author"><b>PWave</b> <span class="app">${t.app}</span> <time>${stage.time.slice(0, 5)}</time></p>
<p>${markdown(text.content)}${i > 0 ? ` <span class="edited">${t.edited}</span>` : ""}</p>
<div class="embed e${i + 1}"><p>${markdown(text.description)}</p>
<img src="/img/stage${i + 1}-${lang}.webp" width="1200" height="675" alt="${escape(text.alt.replaceAll("**", ""))}">
<p class="foot">${escape(text.footer)}</p></div></div>
</article>`;
  };
  const mark = (stage: Stage, i: number) => {
    const y = (position(stage.time) / 100) * wave.length;
    return `<path class="mark k${i + 1}" d="M-104 ${y.toFixed(1)}H104"/>`;
  };
  return `<section class="demo" aria-label="${t.label}">
<div class="time">
<fieldset><legend>${t.label}</legend>${stages.map(input).join("")}</fieldset>
<svg viewBox="-104 0 208 ${wave.length}" preserveAspectRatio="none" role="img" aria-label="${t.wave}">${stages.map(mark).join("")}<path class="trace" d="${wavePath}"/></svg>
<p class="note">${t.note}<span>${t.wave}</span></p>
</div>
<div class="messages">
${stages.map(message).join("\n")}
</div>
</section>`;
}

function landing(lang: Lang): string {
  const t = content[lang];
  const add = `<a class="add" href="${INVITE}">${t.add}</a>`;
  const kind = ([image, name, text, source]: (typeof t.alerts.kinds)[number]) =>
    `<div><img src="/img/${image}-${lang}.webp" width="1200" height="675" loading="lazy" alt=""><h3>${name}</h3><p>${text}</p><p class="from">${t.alerts.from}: ${source}</p></div>`;
  const body = `<div class="hero">
<div><h1>${t.h1}</h1><p>${t.lead}</p><p class="actions">${add}<a class="plain" href="${REPO}">${t.source}</a></p></div>
<img src="/img/japan.webp" width="1000" height="971" alt="">
</div>
${demo(lang)}
<section class="wrap" id="alerts"><h2>${t.alerts.title}</h2><p class="lead">${t.alerts.lead}</p>
<div class="kinds">${t.alerts.kinds.map(kind).join("\n")}</div></section>
<div class="cream" id="speed"><section class="wrap"><h2>${t.speed.title}</h2><p class="lead">${t.speed.lead}</p>
<ol class="scale">${t.speed.marks.map(([seconds, label]) => `<li><b>${seconds}<small>${t.speed.unit}</small></b>${label}</li>`).join("")}</ol>
<p class="lead small">${t.speed.note}</p>
<h3 class="sub">${t.speed.sourcesTitle}</h3>
<div class="sources">${t.speed.sources.map(([name, text]) => `<div><h4>${name}</h4><p>${text}</p></div>`).join("")}</div></section></div>
<div class="navy" id="settings"><section class="wrap split"><div><h2>${t.settings.title}</h2><p class="lead">${t.settings.lead}</p>
<dl class="points">${t.settings.points.map(([name, text]) => `<div><dt>${name}</dt><dd>${text}</dd></div>`).join("")}</dl></div>
<img src="/img/settings.webp" width="1176" height="1012" loading="lazy" alt="${t.settings.alt}"></section></div>
<section class="wrap start" id="start"><div><h2>${t.start.title}</h2>
<ol class="steps">${t.start.steps.map(([name, text]) => `<li><h3>${name}</h3><p>${text}</p></li>`).join("")}</ol></div>
<div class="palette"><h3>${t.start.commandsTitle}</h3>
<dl class="commands">${t.start.commands.map(([name, text]) => `<div><dt><code>${name}</code></dt><dd>${text}</dd></div>`).join("")}</dl></div></section>
<section class="wrap faq" id="faq"><h2>${t.faq.title}</h2>
<div class="answers">${t.faq.items.map(([question, answer]) => `<div><h3>${question}</h3><p>${answer}</p></div>`).join("")}</div></section>
<div class="caution"><section class="wrap"><div><h2>${t.caution.title}</h2><p>${t.caution.text}</p></div>${add}</section></div>`;
  return page(lang, "", t.title, t.description, body, true);
}

function documentPage(lang: Lang, name: "terms" | "privacy"): string {
  const t = documents[name][lang];
  const items = (list: string[]) => (list.length > 1 ? `<ul>${list.map((item) => `<li>${item}</li>`).join("")}</ul>` : `<p>${list[0]}</p>`);
  const body = `<article class="wrap document"><h1>${t.title}</h1><p class="updated"><time>${t.updated}</time></p><p>${t.intro}</p>
${t.sections.map(([title, list]) => `<h2>${title}</h2>${items(list)}`).join("\n")}</article>`;
  return page(lang, `${name}/`, `${t.title}${lang === "ja" ? "｜" : " – "}PWave`, t.intro, body);
}

function notFound(): string {
  const body = `<article class="wrap document"><h1>ページが見つかりません</h1><p lang="en">Page not found.</p><p><a href="/">PWave</a></p></article>`;
  return page("ja", "", "ページが見つかりません｜PWave", "ページが見つかりません", body).replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, "");
}

const pages = new Map<string, string>([["404.html", notFound()]]);
for (const lang of ["ja", "en"] as const) {
  const folder = lang === "ja" ? "" : "en/";
  pages.set(`${folder}index.html`, landing(lang));
  for (const name of ["terms", "privacy"] as const) {
    pages.set(`${folder}${name}/index.html`, documentPage(lang, name));
  }
}

// The web fonts hold only the characters listed in fonts/chars.txt.
const known = new Set(readFileSync(path.join(root, "chars.txt"), "utf8"));
const missing = [...new Set([...pages.values()].join(""))].filter((char) => !known.has(char) && char > " ").sort();
if (missing.length > 0) {
  if (process.argv.includes("--chars")) {
    writeFileSync(path.join(root, "chars.txt"), [...new Set([...known, ...missing])].sort().join(""));
  } else {
    throw new Error(`Rebuild the fonts, these characters are missing: ${missing.join("")}`);
  }
}

rmSync(out, { recursive: true, force: true });
cpSync(path.join(root, "public"), out, { recursive: true });
// Fonts are cached for a day, so their addresses change with their content.
const versioned = (text: string) =>
  text.replace(/\/(fonts\/\w+\.woff2)/g, (url, file: string) => `${url}?v=${createHash("sha256").update(readFileSync(path.join(out, file))).digest("hex").slice(0, 8)}`);
writeFileSync(path.join(out, "style.css"), versioned(readFileSync(path.join(out, "style.css"), "utf8")));
for (const [name, html] of pages) {
  mkdirSync(path.dirname(path.join(out, name)), { recursive: true });
  writeFileSync(path.join(out, name), versioned(html));
}
const urls = [...pages.keys()].filter((name) => name !== "404.html").map((name) => `${SITE}/${name.replace("index.html", "")}`);
writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(
  path.join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${url}</loc></url>`).join("")}</urlset>\n`
);
console.log(`Built ${pages.size} pages`);
