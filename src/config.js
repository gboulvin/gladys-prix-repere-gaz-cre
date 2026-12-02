// Configuration filled in by the user (see `config_schema` of the manifest).
// DEFAULT_CONFIG mirrors the manifest defaults.

export const DEFAULT_CONFIG = {
  // Hours between two downloads of the CRE page (it changes once a month).
  refresh_hours: 6,
  // Consumption used for the widget's yearly estimate, in kWh.
  annual_consumption: 12000,
};

export function normalizeConfig(raw = {}) {
  const number = (key) => {
    const value = Number(raw[key] ?? DEFAULT_CONFIG[key]);
    return Number.isFinite(value) && value > 0 ? value : DEFAULT_CONFIG[key];
  };
  return {
    ...DEFAULT_CONFIG,
    ...raw,
    refresh_hours: number('refresh_hours'),
    annual_consumption: number('annual_consumption'),
  };
}
