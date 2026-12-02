# Prix repère gaz (CRE)

Le prix repère mensuel du gaz publié par la CRE (Commission de régulation de l'énergie), pour la zone GRDF (environ 95 % des clients résidentiels). Utile pour le comparer à votre offre de gaz, ou suivre les offres indexées dessus. France uniquement, accès cloud, sans compte ni clé d'API.

## Installation

1. Dans Gladys, ouvrez **Intégrations**, puis le store des intégrations externes.
2. Cherchez **Prix repère gaz (CRE)** et cliquez sur **Installer**.
3. Attendez le démarrage du conteneur, puis ajoutez l'appareil **Gas reference price (CRE)** depuis la liste de découverte.

## Configuration

- **Intervalle de vérification (heures)** : fréquence de consultation de la page CRE (la grille change une fois par mois). 6 par défaut.
- **Consommation annuelle (kWh)** : sert au widget pour estimer une facture annuelle de chauffage. 12000 par défaut.
- Bouton **Tester la connexion à la CRE** : télécharge la grille et affiche la période lue.

## Utilisation

L'appareil porte six capteurs en lecture seule, en euros, avec historique : prix moyen par kWh (TTC et HT) et abonnement annuel (TTC) pour le **chauffage** et pour la **cuisson / eau chaude**.

## Scènes et tableaux de bord

- **Déclencheur « Nouveau prix repère »** : se déclenche une fois quand la CRE publie un nouveau mois. Variables : `period` (AAAA-MM), `heating_price` et `cooking_price` (€/kWh TTC). Il ne se déclenche pas au premier démarrage.
- **Action « Actualiser le prix repère »** : télécharge la grille immédiatement. Sorties : `period`, `heating_price`, `cooking_price`.
- **Widget « Prix repère gaz »** : période, prix chauffage et cuisson, estimation annuelle du chauffage et bouton d'actualisation.

## Aide

Une question ou un problème ? Demandez sur le [forum de la communauté Gladys](https://community.gladysassistant.com) ou ouvrez une issue sur le [dépôt GitHub](https://github.com/gboulvin/gladys-prix-repere-gaz-cre/issues).
