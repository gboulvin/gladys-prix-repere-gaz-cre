// Scene actions, keyed like the manifest `scene_actions`.

import { createLogger } from '@gladysassistant/integration-sdk';
import { refresh } from './devices/gasPrice.js';
import { getGrid } from './devices/gasPrice.js';

const logger = createLogger({ name: 'scenes' });

export const SCENE_ACTIONS = {
  // Force a download of the CRE page, publish the states and return the figures.
  async refresh_price(gladys, { config }) {
    logger.info('Scene action refresh_price');
    await refresh(gladys, config, { force: true });
    const grid = await getGrid(config);
    return {
      period: grid.period,
      heating_price: grid.heating.average.ttc,
      cooking_price: grid.cooking.average.ttc,
    };
  },
};
