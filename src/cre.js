// -----------------------------------------------------------------------------
// CRE "prix repère de vente de gaz" source.
//
// The CRE (Commission de régulation de l'énergie) publishes the monthly
// reference price grid for residential gas customers on a public web page.
// This module downloads that page and extracts the grid. There is no key and
// no account: Node's built-in `fetch` is enough, and the HTML is parsed with
// plain regular expressions so the integration keeps the SDK as its only
// dependency.
// -----------------------------------------------------------------------------

import { createLogger } from '@gladysassistant/integration-sdk';

const logger = createLogger({ name: 'cre' });

export const CRE_URL =
  'https://www.cre.fr/consommateurs/prix-reperes-et-references/prix-repere-de-vente-de-gaz-naturel-a-destination-des-clients-residentiels.html';

const MONTHS = [
  'janvier',
  'février',
  'mars',
  'avril',
  'mai',
  'juin',
  'juillet',
  'août',
  'septembre',
  'octobre',
  'novembre',
  'décembre',
];

const ENTITIES = {
  nbsp: ' ',
  euro: '€',
  rsquo: '’',
  egrave: 'è',
  eacute: 'é',
  ecirc: 'ê',
  agrave: 'à',
  ucirc: 'û',
  ocirc: 'ô',
};

// Turn the HTML into plain text: tags dropped, entities decoded, blanks folded.
function toText(html) {
  return html
    .replace(/<(script|style)[^>]*>[\s\S]*?<\/\1>/gi, ' ')
    .replace(/<[^>]+>/g, ' ')
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&([a-z]+);/gi, (match, name) => ENTITIES[name.toLowerCase()] ?? match)
    .replace(/\s+/g, ' ')
    .trim();
}

// French decimal ("0,15129", "1 150,67") to a number.
const toNumber = (text) => Number(text.replace(/[\s ]/g, '').replace(',', '.'));

// The four figures of a grid row: cooking HT, cooking TTC, heating HT, heating TTC.
function rowValues(text, label) {
  const match = text.match(
    new RegExp(`${label}[^0-9]{0,30}?((?:[\\d\\s]+,\\d+\\s+){3}[\\d\\s]+,\\d+)`, 'i'),
  );
  if (!match) {
    throw new Error(`CRE page: row "${label}" not found`);
  }
  const values = match[1]
    .trim()
    .split(/\s+(?=\d+,)/)
    .map(toNumber);
  if (values.length !== 4 || values.some((value) => !Number.isFinite(value))) {
    throw new Error(`CRE page: row "${label}" is malformed`);
  }
  return values;
}

/**
 * Extract the price grid from the HTML of the CRE page.
 * Prices are in €/kWh, subscriptions in €/year, the mean reference price in
 * €/MWh. `period` is `YYYY-MM`.
 */
export function parseGrid(html) {
  const text = toText(html);
  const title = text.match(/prix repère de vente du gaz pour (\p{L}+) (\d{4})/iu);
  const month = title ? MONTHS.indexOf(title[1].toLowerCase()) : -1;
  if (month < 0) {
    throw new Error('CRE page: grid title not found');
  }
  const period = `${title[2]}-${String(month + 1).padStart(2, '0')}`;
  const [subCookHt, subCookTtc, subHeatHt, subHeatTtc] = rowValues(
    text,
    'Abonnement \\(en €/an\\)',
  );
  const [avgCookHt, avgCookTtc, avgHeatHt, avgHeatTtc] = rowValues(
    text,
    'Prix par kWh moyen \\(en €/kWh\\)',
  );
  const [lowCookHt, lowCookTtc, lowHeatHt, lowHeatTtc] = rowValues(
    text,
    'Prix par kWh fourchette basse \\(en €/kWh\\)',
  );
  const [highCookHt, highCookTtc, highHeatHt, highHeatTtc] = rowValues(
    text,
    'Prix par kWh fourchette haute \\(en €/kWh\\)',
  );
  const mean = text.match(
    /prix repère moyen de ([\d\s,]+) €\/MWh HT\s*,? soit ([\d\s,]+) €\/MWh TTC/i,
  );
  return {
    period,
    cooking: {
      subscription: { ht: subCookHt, ttc: subCookTtc },
      average: { ht: avgCookHt, ttc: avgCookTtc },
      low: { ht: lowCookHt, ttc: lowCookTtc },
      high: { ht: highCookHt, ttc: highCookTtc },
    },
    heating: {
      subscription: { ht: subHeatHt, ttc: subHeatTtc },
      average: { ht: avgHeatHt, ttc: avgHeatTtc },
      low: { ht: lowHeatHt, ttc: lowHeatTtc },
      high: { ht: highHeatHt, ttc: highHeatTtc },
    },
    // €/MWh, all consumers together (absent if the sentence changes).
    mean: mean ? { ht: toNumber(mean[1]), ttc: toNumber(mean[2]) } : null,
  };
}

/** Download and parse the current grid. */
export async function fetchGrid(fetchImpl = fetch) {
  logger.debug('CRE request ->', CRE_URL);
  const response = await fetchImpl(CRE_URL, { signal: AbortSignal.timeout(15_000) });
  if (!response.ok) {
    throw new Error(`CRE HTTP ${response.status}`);
  }
  return parseGrid(await response.text());
}
