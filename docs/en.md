# Prix repère gaz (CRE)

The monthly reference gas price published by the CRE (French energy regulator), for the GRDF zone (about 95 % of residential customers). Useful to compare it with your own gas offer, or to follow gas offers indexed on it. France only, cloud access, no account and no API key.

## Installation

1. In Gladys, open **Integrations**, then the external integrations store.
2. Search for **Prix repère gaz (CRE)** and click **Install**.
3. Wait for the container to start, then add the **Gas reference price (CRE)** device from the discovery list.

## Configuration

- **Check interval (hours)**: how often the CRE page is checked (the grid changes once a month). Default 6.
- **Yearly consumption (kWh)**: used by the widget to estimate a yearly heating bill. Default 12000.
- **Test the CRE connection** button: downloads the grid and shows the period read.

## Usage

The device holds six read-only sensors, in euros, with history: average price per kWh (TTC and HT) and yearly subscription (TTC) for **heating** and for **cooking / hot water**. TTC means including taxes, HT excluding taxes.

## Scenes and dashboards

- **Trigger "New reference price"**: fires once when the CRE publishes a new month. Variables: `period` (YYYY-MM), `heating_price` and `cooking_price` (€/kWh TTC). It does not fire the first time the integration starts.
- **Action "Refresh the reference price"**: downloads the grid now. Outputs: `period`, `heating_price`, `cooking_price`.
- **Widget "Gas reference price"**: period, heating and cooking prices, a yearly heating estimate and a refresh button.

## Help

A question or a problem? Ask on the [Gladys community forum](https://community.gladysassistant.com) or open an issue on the [GitHub repository](https://github.com/gboulvin/gladys-prix-repere-gaz-cre/issues).
