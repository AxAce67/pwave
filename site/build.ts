import { createHash } from "node:crypto";
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import path from "node:path";
import { INVITE, REPO, SITE, content, documents, type Block, type Lang } from "./content.ts";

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

function page(lang: Lang, route: string, title: string, description: string, body: string, script = ""): string {
  const t = content[lang];
  const other: Lang = lang === "ja" ? "en" : "ja";
  const anchor = (id: string) => (script === "demo" ? `#${id}` : `${home(lang)}#${id}`);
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
<meta property="og:locale" content="${lang === "ja" ? "ja_JP" : "en_US"}">
<meta property="og:image" content="${SITE}/img/og-${lang}.png">
<meta property="og:image:width" content="1200">
<meta property="og:image:height" content="630">
<meta property="og:image:alt" content="${content[lang].title}">
<meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/img/icon-96.png">
<link rel="apple-touch-icon" href="/img/icon-180.png">
<link rel="preload" href="/fonts/bold.woff2" as="font" type="font/woff2" crossorigin>
<link rel="stylesheet" href="/style.css">
</head>
<body>
<header class="top">
<a class="brand" href="${home(lang)}"><img src="/img/brand.svg" width="28" height="34" alt="">PWave</a>
<nav>${Object.entries(t.nav).map(([id, label]) => `<a href="${anchor(id)}">${label}</a>`).join("")}</nav>
<a class="lang" href="${home(other)}${route}" lang="${other}" hreflang="${other}">${t.footer.other}</a>
</header>
<main>
${body}
</main>
<footer>
<img class="strip" src="/img/wave.svg" width="1400" height="80" loading="lazy" alt="">
<div class="wrap">
<div class="about"><a class="brand" href="${home(lang)}"><img src="/img/brand.svg" width="28" height="34" alt="">PWave</a><p>${t.footer.about}</p></div>
<nav><h2>${t.footer.page}</h2><a href="${home(lang)}">${t.footer.home}</a>${Object.entries(t.nav).map(([id, label]) => `<a href="${anchor(id)}">${label}</a>`).join("")}</nav>
<nav><h2>${t.footer.bot}</h2><a href="${INVITE}">${t.add}</a><a href="${home(lang)}status/">${t.footer.status}</a><a href="${REPO}">${t.source}</a><a href="${REPO}/issues">${t.footer.report}</a></nav>
<nav><h2>${t.footer.rules}</h2><a href="${home(lang)}terms/">${t.footer.terms}</a><a href="${home(lang)}privacy/">${t.footer.privacy}</a></nav>
<p class="credit">${t.footer.sources}: <a href="https://www.jma.go.jp/bosai/map.html#contents=earthquake_map">${lang === "ja" ? "気象庁" : "Japan Meteorological Agency"}</a>, <a href="https://www.p2pquake.net/">${lang === "ja" ? "P2P地震情報" : "P2PQuake"}</a>, <a href="https://wolfx.jp/">Wolfx Project</a><br>
${t.footer.wave}: <a href="https://doi.org/10.7914/SN/II">Global Seismograph Network (II)</a><br>© 2026 Aki</p>
</div>
</footer>
<div class="rail"><a href="#top" aria-label="${t.footer.top}" title="${t.footer.top}"><svg viewBox="0 0 24 24" width="24" height="24" aria-hidden="true"><path d="M12 21V4M4 12l8-8 8 8"/></svg></a></div>
${script && `<script src="/${script}.js" defer></script>\n`}</body>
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
<img src="/img/settings-${lang}.webp" width="1210" height="1116" loading="lazy" alt="${t.settings.alt}"></section></div>
<section class="wrap start" id="start"><div><h2>${t.start.title}</h2>
<ol class="steps">${t.start.steps.map(([name, text]) => `<li><h3>${name}</h3><p>${text}</p></li>`).join("")}</ol></div>
<div class="palette"><h3>${t.start.commandsTitle}</h3>
<dl class="commands">${t.start.commands.map(([name, text]) => `<div><dt><code>${name}</code></dt><dd>${text}</dd></div>`).join("")}</dl></div></section>
<section class="wrap faq" id="faq"><h2>${t.faq.title}</h2>
<div class="answers">${t.faq.items.map(([question, answer]) => `<div><h3>${question}</h3><p>${answer}</p></div>`).join("")}</div></section>
<div class="caution"><section class="wrap"><div><h2>${t.caution.title}</h2><p>${t.caution.text}</p></div>${add}</section></div>`;
  return page(lang, "", t.title, t.description, body, "demo");
}

function documentPage(lang: Lang, name: "terms" | "privacy"): string {
  const t = documents[name][lang];
  const block = (value: Block): string => {
    if (typeof value === "string") return `<p>${value}</p>`;
    if (Array.isArray(value)) return `<ul>${value.map((item) => `<li>${item}</li>`).join("")}</ul>`;
    const [head = [], ...rows] = value.table;
    return `<table><thead><tr>${head.map((cell) => `<th scope="col">${cell}</th>`).join("")}</tr></thead><tbody>${rows
      .map((row) => `<tr>${row.map((cell, i) => `<td data-label="${head[i]}">${cell}</td>`).join("")}</tr>`)
      .join("")}</tbody></table>`;
  };
  const body = `<div class="cream"><header class="wrap title"><h1>${t.title}</h1><p>${t.intro}</p><p class="updated">${t.updated}</p></header></div>
<div class="wrap document">
<nav class="contents" aria-label="${t.contents}"><h2>${t.contents}</h2><ol>${t.sections.map(([title], i) => `<li><a href="#s${i + 1}">${title}</a></li>`).join("")}</ol></nav>
<article>${t.sections.map(([title, blocks], i) => `<section id="s${i + 1}"><h2>${i + 1}. ${title}</h2>${blocks.map(block).join("")}</section>`).join("\n")}</article>
</div>`;
  return page(lang, `${name}/`, `${t.title}${lang === "ja" ? "｜" : " – "}PWave`, t.intro, body);
}

function statusPage(lang: Lang): string {
  const { status: t } = content[lang];
  const data = Object.entries(t.labels).map(([name, label]) => `data-${name}="${label}"`).join(" ");
  const part = ([tag, name, text]: (typeof t.parts)[number]) =>
    `<section data-tag="${tag}"><h2>${name}</h2><p class="state unknown">${t.loading}</p><p class="about">${text}</p><p class="uptime"></p>
<div class="days" aria-hidden="true">${'<i class="none"></i>'.repeat(30)}</div><p class="range"><span>${t.from}</span><span>${t.today}</span></p></section>`;
  const body = `<div class="status" ${data}>
<div class="cream"><header class="wrap title"><h1>${t.title}</h1><p>${t.lead}</p>
<div class="overall" role="status"><p class="state unknown">${t.loading}</p><p class="checked"></p></div><noscript><p>${t.script}</p></noscript></header></div>
<div class="wrap parts">${t.parts.map(part).join("\n")}
<p class="legend">${["up", "maintenance", "degraded", "down", "none"].map((name) => `<span><i class="${name}"></i>${t.labels[name]}</span>`).join("")}</p>
<p>${t.outside}</p></div>
</div>`;
  return page(lang, "status/", `${t.title}${lang === "ja" ? "｜" : " – "}PWave`, t.lead, body, "status");
}

function notFound(lang: Lang): string {
  const { missing: t, footer } = content[lang];
  const title = t.title.replace("<br>", "");
  const body = `<div class="hero">
<div><p class="code">404</p><h1>${t.title}</h1><p>${t.lead}</p><p class="actions"><a class="add" href="${home(lang)}">${footer.home}</a><a class="plain" href="${home(lang)}status/">${footer.status}</a></p></div>
<img src="/img/japan.webp" width="1000" height="971" alt="">
</div>`;
  return page(lang, "404.html", `${title}${lang === "ja" ? "｜" : " – "}PWave`, t.lead, body)
    .replace(/<link rel="(canonical|alternate)"[^>]*>\n/g, "")
    .replace(/<meta property="og:url"[^>]*>\n/, "");
}

const pages = new Map<string, string>();
for (const lang of ["ja", "en"] as const) {
  const folder = lang === "ja" ? "" : "en/";
  pages.set(`${folder}index.html`, landing(lang));
  pages.set(`${folder}404.html`, notFound(lang));
  pages.set(`${folder}status/index.html`, statusPage(lang));
  for (const name of ["terms", "privacy"] as const) {
    pages.set(`${folder}${name}/index.html`, documentPage(lang, name));
  }
}

// The web fonts hold only the characters listed in chars.txt. See scripts/build-site-fonts.sh.
const ascii = Array.from({ length: 95 }, (_, index) => String.fromCharCode(32 + index));
const used = [...new Set([...ascii, ...[...pages.values()].join("")])].filter((char) => char >= " ").sort();
if (process.argv.includes("--chars")) {
  writeFileSync(path.join(root, "chars.txt"), used.join(""));
  process.exit();
}
const known = new Set(readFileSync(path.join(root, "chars.txt"), "utf8"));
const missing = used.filter((char) => !known.has(char));
if (missing.length > 0) {
  throw new Error(`Run scripts/build-site-fonts.sh, these characters are missing: ${missing.join("")}`);
}

rmSync(out, { recursive: true, force: true });
cpSync(path.join(root, "public"), out, { recursive: true });
// Fonts are cached for a day, so their addresses change with their content.
const versioned = (text: string) =>
  text.replace(/\/(fonts\/[\w-]+\.woff2)/g, (url, file: string) => `${url}?v=${createHash("sha256").update(readFileSync(path.join(out, file))).digest("hex").slice(0, 8)}`);
writeFileSync(path.join(out, "style.css"), versioned(readFileSync(path.join(out, "style.css"), "utf8")));
for (const [name, html] of pages) {
  mkdirSync(path.dirname(path.join(out, name)), { recursive: true });
  writeFileSync(path.join(out, name), versioned(html));
}
// The same recording as in the demo, laid out horizontally for the footer.
writeFileSync(
  path.join(out, "img/wave.svg"),
  `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 -104 ${wave.length} 208" preserveAspectRatio="none"><path d="${wave.map(([low, high], x) => `M${x} ${-high - 1}V${-low + 1}`).join("")}" fill="none" stroke="#f6f0e4" stroke-width="1.1"/></svg>\n`
);
const urls = [...pages.keys()].filter((name) => !name.endsWith("404.html")).map((name) => `${SITE}/${name.replace("index.html", "")}`);
writeFileSync(path.join(out, "robots.txt"), `User-agent: *\nAllow: /\nSitemap: ${SITE}/sitemap.xml\n`);
writeFileSync(
  path.join(out, "sitemap.xml"),
  `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">${urls.map((url) => `<url><loc>${url}</loc></url>`).join("")}</urlset>\n`
);
console.log(`Built ${pages.size} pages`);
