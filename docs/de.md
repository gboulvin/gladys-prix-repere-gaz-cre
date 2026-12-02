# Prix repère gaz (CRE)

Der monatliche Gas-Referenzpreis der CRE (französische Energieregulierungsbehörde) für das GRDF-Gebiet (rund 95 % der Privatkunden). Nützlich, um ihn mit Ihrem Gastarif zu vergleichen oder daran gekoppelte Tarife zu verfolgen. Nur Frankreich, Cloud-Zugriff, ohne Konto und ohne API-Schlüssel.

## Installation

1. Öffnen Sie in Gladys **Integrationen** und dann den Store der externen Integrationen.
2. Suchen Sie **Prix repère gaz (CRE)** und klicken Sie auf **Installieren**.
3. Warten Sie, bis der Container gestartet ist, und fügen Sie das Gerät **Gas reference price (CRE)** aus der Erkennungsliste hinzu.

## Konfiguration

- **Prüfintervall (Stunden)**: Wie oft die CRE-Seite geprüft wird (das Raster ändert sich einmal im Monat). Standard 6.
- **Jahresverbrauch (kWh)**: Das Widget schätzt damit die jährlichen Heizkosten. Standard 12000.
- Schaltfläche **CRE-Verbindung testen**: lädt das Raster und zeigt den gelesenen Zeitraum.

## Nutzung

Das Gerät hat sechs schreibgeschützte Sensoren in Euro mit Verlauf: durchschnittlicher Preis pro kWh (brutto und netto) und Jahresgrundpreis (brutto) für **Heizung** und für **Kochen / Warmwasser**.

## Szenen und Dashboards

- **Auslöser „Neuer Referenzpreis“**: wird einmal ausgelöst, wenn die CRE einen neuen Monat veröffentlicht. Variablen: `period` (JJJJ-MM), `heating_price` und `cooking_price` (€/kWh brutto). Beim ersten Start wird er nicht ausgelöst.
- **Aktion „Referenzpreis aktualisieren“**: lädt das Raster sofort. Ausgaben: `period`, `heating_price`, `cooking_price`.
- **Widget „Gas-Referenzpreis“**: Zeitraum, Heiz- und Kochpreis, Jahresschätzung der Heizkosten und Aktualisieren-Schaltfläche.

## Hilfe

Eine Frage oder ein Problem? Fragen Sie im [Gladys-Community-Forum](https://community.gladysassistant.com) oder eröffnen Sie ein Issue im [GitHub-Repository](https://github.com/gboulvin/gladys-prix-repere-gaz-cre/issues).
