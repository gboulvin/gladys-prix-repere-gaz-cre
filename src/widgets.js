// Dashboard widget: the current reference grid.

import { createLogger, WIDGET_COLORS } from '@gladysassistant/integration-sdk';
import { getGrid, refresh } from './devices/gasPrice.js';

const logger = createLogger({ name: 'widgets' });

export const GAS_PRICE_WIDGET = 'gas_price';
const ACTIONS = { REFRESH: 'refresh' };

const eur = (value, digits = 4) => `${value.toFixed(digits)} €`;

export const WIDGETS = {
  [GAS_PRICE_WIDGET]: {
    async get(gladys, { config }) {
      logger.debug(`onWidgetGet <- ${GAS_PRICE_WIDGET}`);
      let grid;
      try {
        grid = await getGrid(config);
      } catch (err) {
        logger.error('CRE unavailable', err);
        return {
          ttl_seconds: 300,
          components: [
            {
              type: 'status',
              items: [
                {
                  label: {
                    en: 'CRE reference price',
                    fr: 'Prix repère CRE',
                    de: 'CRE-Referenzpreis',
                    es: 'Precio de referencia CRE',
                  },
                  icon: 'alert-triangle',
                  value: {
                    en: 'Unavailable',
                    fr: 'Indisponible',
                    de: 'Nicht verfügbar',
                    es: 'No disponible',
                  },
                  color: WIDGET_COLORS.DANGER,
                },
              ],
            },
          ],
        };
      }
      const yearly =
        grid.heating.subscription.ttc + grid.heating.average.ttc * config.annual_consumption;
      return {
        ttl_seconds: 3600,
        components: [
          {
            type: 'status',
            items: [
              {
                label: { en: 'Period', fr: 'Période', de: 'Zeitraum', es: 'Periodo' },
                icon: 'calendar',
                value: grid.period,
                color: WIDGET_COLORS.NEUTRAL,
              },
              {
                label: {
                  en: 'Heating (per kWh, TTC)',
                  fr: 'Chauffage (par kWh TTC)',
                  de: 'Heizung (pro kWh, brutto)',
                  es: 'Calefacción (por kWh, con IVA)',
                },
                icon: 'flame',
                value: eur(grid.heating.average.ttc, 5),
                color: WIDGET_COLORS.INFO,
              },
              {
                label: {
                  en: 'Cooking / hot water (per kWh, TTC)',
                  fr: 'Cuisson / eau chaude (par kWh TTC)',
                  de: 'Kochen / Warmwasser (pro kWh, brutto)',
                  es: 'Cocina/agua caliente (kWh, con IVA)',
                },
                icon: 'flame',
                value: eur(grid.cooking.average.ttc, 5),
                color: WIDGET_COLORS.INFO,
              },
              {
                label: {
                  en: `Heating estimate (${config.annual_consumption} kWh/year)`,
                  fr: `Estimation chauffage (${config.annual_consumption} kWh/an)`,
                  de: `Heizkosten (${config.annual_consumption} kWh/Jahr)`,
                  es: `Estimación calefacción (${config.annual_consumption} kWh/año)`,
                },
                icon: 'euro',
                value: eur(yearly, 0),
                color: WIDGET_COLORS.NEUTRAL,
              },
            ],
          },
          {
            type: 'button',
            label: { en: 'Refresh', fr: 'Actualiser', de: 'Aktualisieren', es: 'Actualizar' },
            icon: 'refresh-cw',
            style: 'secondary',
            action: { key: ACTIONS.REFRESH },
          },
        ],
      };
    },

    async action(gladys, { actionKey, config }) {
      logger.info(`onWidgetAction <- ${GAS_PRICE_WIDGET}.${actionKey}`);
      if (actionKey === ACTIONS.REFRESH) {
        const grid = await refresh(gladys, config, { force: true });
        return {
          en: `Updated: grid of ${grid.period}.`,
          fr: `Mis à jour : grille de ${grid.period}.`,
          de: `Aktualisiert: Preisraster ${grid.period}.`,
          es: `Actualizado: tarifa de ${grid.period}.`,
        };
      }
      throw new Error(`Unknown widget action: ${actionKey}`);
    },
  },
};

/** Ask the core to re-pull every widget now. */
export function refreshWidgets(gladys) {
  for (const key of Object.keys(WIDGETS)) {
    gladys.requestWidgetRefresh(key);
  }
}
