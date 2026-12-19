#!/usr/bin/env node
/**
 * Génère les blocs de tarification de index.html depuis pricing.json.
 *
 *   node scripts/pricing.mjs          met à jour index.html
 *   node scripts/pricing.mjs --check  vérifie que index.html est à jour
 */
import { readFile, writeFile } from "node:fs/promises";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const configPath = join(root, "pricing.json");
const htmlPath = join(root, "index.html");
const readmePath = join(root, "README.md");
const check = process.argv.includes("--check");

const config = JSON.parse(await readFile(configPath, "utf8"));
const originalHtml = await readFile(htmlPath, "utf8");

const NBSP = "\u00a0";
const escapeHtml = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;");

const formatAmount = (amount) => String(amount).replace(/\B(?=(\d{3})+(?!\d))/g, NBSP);
const priceDisplay = (tier) => tier.price.type === "from"
  ? `${formatAmount(tier.price.amount)}${NBSP}${config.currencyLabel}`
  : tier.price.display;

const tiers = config.section.tiers;
const tierById = new Map(tiers.map((tier) => [tier.id, tier]));

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

assert(tiers.length === 3, "pricing.json doit définir exactement trois offres.");
assert(new Set(tiers.map((tier) => tier.id)).size === tiers.length, "Les identifiants d’offre doivent être uniques.");
assert(new Set(tiers.map((tier) => tier.anchor)).size === tiers.length, "Les ancres d’offre doivent être uniques.");

const requiredFeatures = {
  static: [
    "Design moderne et responsive",
    "Interactions et animations",
    "Intégration WhatsApp",
    "Sans tableau de bord admin"
  ],
  dynamic: [
    "Design responsive sur mesure",
    "Tableau de bord admin",
    "Gestion dynamique du contenu",
    "Base de données selon vos besoins"
  ],
  custom: [
    "Sites avancés",
    "Plateformes e-commerce",
    "Applications web et mobiles",
    "Systèmes de gestion métier"
  ]
};

for (const tier of tiers) {
  assert(tier.name && tier.description && tier.kicker, `Offre incomplète : ${tier.id}`);
  assert(Array.isArray(tier.features) && tier.features.length >= 3, `Fonctionnalités manquantes : ${tier.id}`);
  if (tier.price.type === "from") {
    assert(Number.isFinite(tier.price.amount), `Montant invalide : ${tier.id}`);
    assert(tier.price.label === "À partir de", `Le libellé de prix doit être « À partir de » : ${tier.id}`);
  } else {
    assert(tier.price.type === "quote" && tier.price.display, `Prix sur devis invalide : ${tier.id}`);
  }
  for (const feature of requiredFeatures[tier.id] ?? []) {
    assert(tier.features.includes(feature), `Fonctionnalité requise absente pour ${tier.id} : ${feature}`);
  }
}

function interpolate(text) {
  const staticTier = tierById.get("static");
  const dynamicTier = tierById.get("dynamic");
  assert(staticTier && dynamicTier, "Les offres static et dynamic sont requises pour les métadonnées.");
  return text
    .replaceAll("{staticPrice}", priceDisplay(staticTier))
    .replaceAll("{dynamicPrice}", priceDisplay(dynamicTier));
}

const metaDescription = interpolate(config.meta.description);
const metaImageAlt = interpolate(config.meta.imageAlt);
assert(metaDescription.length <= 160, `Meta description trop longue (${metaDescription.length} caractères, maximum 160).`);

function renderHeroRates() {
  const rows = config.hero.rates.map((rate) => {
    const tier = tierById.get(rate.tier);
    assert(tier, `Offre inconnue dans le hero : ${rate.tier}`);
    const price = tier.price.type === "from"
      ? `${escapeHtml(tier.price.label)} <strong>${escapeHtml(priceDisplay(tier))}</strong>`
      : `<strong>${escapeHtml(priceDisplay(tier))}</strong>`;
    return `        <a href="#${escapeHtml(tier.anchor)}">${escapeHtml(rate.name)} <span>${price}</span></a>`;
  });
  rows.push(`        <a href="#services" class="link">${escapeHtml(config.hero.compareLabel)} <span aria-hidden="true">↓</span></a>`);
  return rows.join("\n");
}

function renderOffer(tier) {
  const price = tier.price.type === "from"
    ? `          <span class="price__label">${escapeHtml(tier.price.label)}</span>\n          <strong>${escapeHtml(priceDisplay(tier))}</strong>`
    : `          <strong>${escapeHtml(priceDisplay(tier))}</strong>`;
  const features = tier.features.map((feature) => `            <li>${escapeHtml(feature)}</li>`).join("\n");
  return `      <article class="offer" id="${escapeHtml(tier.anchor)}" data-tier="${escapeHtml(tier.id)}">
        <div class="offer__title">
          <p class="type">${escapeHtml(tier.kicker)}</p>
          <h3>${escapeHtml(tier.name)}</h3>
        </div>
        <div class="offer__body">
          <p>${escapeHtml(tier.description)}</p>
          <ul class="offer__features">
${features}
          </ul>
        </div>
        <p class="price">
${price}
        </p>
      </article>`;
}

function renderOffers() {
  return `      <div class="heading">
        <h2 id="services-title">${escapeHtml(config.section.title)}</h2>
        <p>${escapeHtml(config.section.intro)}</p>
      </div>
${tiers.map(renderOffer).join("\n")}
      <div class="terms">
        <p>${escapeHtml(config.section.terms)}</p>
        <a href="${escapeHtml(config.section.cta.href)}" class="button">${escapeHtml(config.section.cta.label)} <span aria-hidden="true">↓</span></a>
      </div>`;
}

function replaceRegion(html, name, content) {
  const start = `<!-- pricing:${name}:start -->`;
  const end = `<!-- pricing:${name}:end -->`;
  const startIndex = html.indexOf(start);
  const endIndex = html.indexOf(end, startIndex + start.length);
  assert(startIndex !== -1 && endIndex !== -1, `Marqueurs pricing:${name} introuvables dans index.html.`);
  const lineStart = html.lastIndexOf("\n", startIndex) + 1;
  const indent = html.slice(lineStart, startIndex);
  return `${html.slice(0, startIndex + start.length)}\n${content}\n${indent}${html.slice(endIndex)}`;
}

function replaceMeta(html, matcher, value) {
  const re = new RegExp(`(<meta ${matcher} content=")[^"]*(">)`);
  assert(re.test(html), `Balise meta introuvable : ${matcher}`);
  return html.replace(re, `$1${escapeHtml(value)}$2`);
}

function updateJsonLd(html) {
  const re = /(<script type="application\/ld\+json">)([\s\S]*?)(<\/script>)/;
  const match = html.match(re);
  assert(match, "Script JSON-LD introuvable.");
  const data = JSON.parse(match[2]);
  data.makesOffer = tiers.map((tier) => {
    const offer = {
      "@type": "Offer",
      "name": tier.name,
      "description": tier.description,
      "url": `${config.siteUrl}#${tier.anchor}`
    };
    if (tier.price.type === "from") {
      offer.priceSpecification = {
        "@type": "PriceSpecification",
        "priceCurrency": config.currency,
        "minPrice": String(tier.price.amount)
      };
    }
    return offer;
  });
  const json = JSON.stringify(data, null, 2).split("\n").map((line) => `  ${line}`).join("\n");
  return html.replace(re, `$1\n${json}\n  $3`);
}

let html = originalHtml;
html = replaceRegion(html, "hero", renderHeroRates());
html = replaceRegion(html, "offers", renderOffers());
html = replaceMeta(html, 'name="description"', metaDescription);
html = replaceMeta(html, 'property="og:description"', metaDescription);
html = replaceMeta(html, 'name="twitter:description"', metaDescription);
html = replaceMeta(html, 'property="og:image:alt"', metaImageAlt);
html = replaceMeta(html, 'name="twitter:image:alt"', metaImageAlt);
html = updateJsonLd(html);

const forbidden = [
  { label: "600 DH", re: /\b600\s*DH\b/gi },
  { label: "1 200 DH", re: /\b1\s*200\s*DH\b/gi },
  { label: "1200 DH", re: /\b1200\s*DH\b/gi },
  { label: "dès un prix", re: /\bdès\s+\d[\d\s]*\s*DH/gi }
];
const auditFiles = [
  { path: "index.html", text: html },
  { path: "README.md", text: await readFile(readmePath, "utf8") }
];
for (const file of auditFiles) {
  for (const item of forbidden) {
    const match = file.text.match(item.re);
    if (match) throw new Error(`${file.path} contient encore « ${item.label} » (${match[0]}).`);
  }
}

for (const tier of tiers) {
  assert(html.includes(`id="${tier.anchor}"`), `Ancre absente du HTML : #${tier.anchor}`);
  assert(html.includes(tier.name), `Nom d’offre absent du HTML : ${tier.name}`);
}

if (check) {
  if (html !== originalHtml) {
    console.error("index.html n’est pas à jour. Exécuter : node scripts/pricing.mjs");
    process.exit(1);
  }
  console.log(`Tarifs cohérents : ${tiers.map((tier) => `${tier.name} (${priceDisplay(tier)})`).join(" · ")}`);
} else {
  await writeFile(htmlPath, html);
  console.log("index.html mis à jour depuis pricing.json");
  console.log(tiers.map((tier) => `- ${tier.name} : ${priceDisplay(tier)}`).join("\n"));
}
