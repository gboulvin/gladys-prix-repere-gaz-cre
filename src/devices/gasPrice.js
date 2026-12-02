// -----------------------------------------------------------------------------
// Device: the CRE monthly gas reference price (GRDF zone, ~95 % of homes).
// One cloud "device" of read-only price sensors, refreshed by polling. When the
// month changes, the `new_price` scene trigger fires once.
// -----------------------------------------------------------------------------

import {
  createLogger,
  DEVICE_FEATURE_CATEGORIES,
  DEVICE_FEATURE_TYPES,
  DEVICE_FEATURE_UNITS,
  DEVICE_POLL_FREQUENCIES,
} from '@gladysassistant/integration-sdk';
import { fetchGrid } from '../cre.js';
import { loadState, saveState } from '../state.js';

const DEVICE_TYPE = 'gas-reference-price';
// The CRE publishes one grid, for the GRDF distribution zone.
const PLATFORM_DEVICE_ID = 'grdf';

export const NEW_PRICE_TRIGGER = 'new_price';

const logger = createLogger({ name: DEVICE_TYPE });

// name, grid accessor and range of every sensor. Keys are forever.
const FEATURES = [
  {
    key: 'heating-average-ttc',
    name: 'Heating - average price per kWh (TTC)',
    max: 5,
    pick: (g) => g.heating.average.ttc,
  },
  {
    key: 'heating-average-ht',
    name: 'Heating - average price per kWh (HT)',
    max: 5,
    pick: (g) => g.heating.average.ht,
  },
  {
    key: 'heating-subscription-ttc',
    name: 'Heating - subscription per year (TTC)',
    max: 10000,
    pick: (g) => g.heating.subscription.ttc,
  },
  {
    key: 'cooking-average-ttc',
    name: 'Cooking/hot water - average price per kWh (TTC)',
    max: 5,
    pick: (g) => g.cooking.average.ttc,
  },
  {
    key: 'cooking-average-ht',
    name: 'Cooking/hot water - average price per kWh (HT)',
    max: 5,
    pick: (g) => g.cooking.average.ht,
  },
  {
    key: 'cooking-subscription-ttc',
    name: 'Cooking/hot water - subscription per year (TTC)',
    max: 10000,
    pick: (g) => g.cooking.subscription.ttc,
  },
];

let cache = null; // { grid, fetchedAt }

export const gasPrice = {
  key: DEVICE_TYPE,

  deviceExternalId(gladys) {
    return gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID).device;
  },

  buildDevice(gladys) {
    const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
    return {
      name: 'Gas reference price (CRE)',
      external_id: ids.device,
      should_poll: true,
      // Gladys polls once a minute at most; the refresh interval of the
      // config is applied by skipping polls (see getGrid).
      poll_frequency: DEVICE_POLL_FREQUENCIES.EVERY_MINUTES,
      features: FEATURES.map((feature) => ({
        name: feature.name,
        external_id: ids.feature(feature.key),
        category: DEVICE_FEATURE_CATEGORIES.CURRENCY,
        type: DEVICE_FEATURE_TYPES.CURRENCY.DECIMAL,
        unit: DEVICE_FEATURE_UNITS.EURO,
        min: 0,
        max: feature.max,
        read_only: true,
        has_feedback: false,
        keep_history: true,
      })),
    };
  },

  sceneTriggers: [NEW_PRICE_TRIGGER],

  actions: {
    async test_cre(gladys, { config }) {
      const grid = await getGrid(config, { force: true });
      return {
        en: `CRE OK: reference grid of ${grid.period}, heating ${grid.heating.average.ttc} €/kWh TTC.`,
        fr: `CRE OK : grille de ${grid.period}, chauffage ${grid.heating.average.ttc} €/kWh TTC.`,
        de: `CRE OK: Preisraster ${grid.period}, Heizung ${grid.heating.average.ttc} €/kWh brutto.`,
        es: `CRE OK: tarifa de ${grid.period}, calefacción ${grid.heating.average.ttc} €/kWh con IVA.`,
      };
    },
  },

  async onPoll(gladys, config) {
    await refresh(gladys, config);
  },
};

/**
 * Current grid, downloaded at most every `refresh_hours` (or when forced).
 * A failed download throws: the caller keeps its last values.
 */
export async function getGrid(config, { force = false, fetchImpl } = {}) {
  const maxAge = config.refresh_hours * 3_600_000;
  if (!force && cache && Date.now() - cache.fetchedAt < maxAge) {
    return cache.grid;
  }
  const grid = await fetchGrid(fetchImpl);
  cache = { grid, fetchedAt: Date.now() };
  return grid;
}

export function resetCache() {
  cache = null;
}

/**
 * Download (if due), publish the states, and fire `new_price` when the period
 * differs from the last one published. Returns the grid, or null when the
 * download was skipped (not due) — a failure throws.
 */
export async function refresh(gladys, config, { force = false, fetchImpl } = {}) {
  const before = cache;
  const grid = await getGrid(config, { force, fetchImpl });
  if (!force && before === cache) {
    return null;
  }
  const ids = gladys.externalIds(DEVICE_TYPE, PLATFORM_DEVICE_ID);
  await gladys.publishStates(
    FEATURES.map((feature) => ({
      device_feature_external_id: ids.feature(feature.key),
      state: feature.pick(grid),
    })),
  );
  const state = await loadState();
  if (state.period !== grid.period) {
    // First run: remember the period without firing, nothing "changed" yet.
    if (state.period !== undefined) {
      await gladys.publishSceneEvent(NEW_PRICE_TRIGGER, {
        device: ids.device,
        period: grid.period,
        heating_price: grid.heating.average.ttc,
        cooking_price: grid.cooking.average.ttc,
      });
    }
    await saveState({ ...state, period: grid.period });
    logger.info(`New reference grid: ${grid.period}`);
  }
  return grid;
}
