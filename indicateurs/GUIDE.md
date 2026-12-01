# Indicateurs destinés à la publication

Les deux vues sont générées par dashboard.mjs. La bibliothèque de méthodes et les listes de groupes autorisés sont dans methodes.mjs. Les définitions des indicateurs apparaissent aussi dans chaque page sous « Méthodes de lecture ».

## Préparer les données

1. Calculer les indicateurs dans l’application source. Les loyers, échéances, positions, flux, montants absolus et coordonnées restent dans cette application. Un fichier bancaire ou fiscal ne doit pas entrer dans ce répertoire.
2. Constituer un export explicitement destiné à la publication. Utiliser uniquement des comparaisons à périmètre constant. Un mois non documenté est omis. Une valeur nulle signifie zéro mesuré. Arrondir chaque valeur à deux décimales au plus. Chaque indice débute à 100 sur la première date fournie pour son groupe.
3. Examiner la fenêtre temporelle, les conventions, les croisements possibles entre groupes et la confidentialité. Vérifier notamment qu’un pourcentage ne révèle pas un montant via un autre contenu. Faire valider séparément l’export et sa diffusion par le propriétaire.
4. Enregistrer l’export approuvé hors du site, puis lancer depuis la racine du projet la commande suivante.

~~~
node indicateurs/importer.mjs immobilier chemin-vers-export.json
~~~

Le second type accepté est finances. L’importeur interrompt la mise à jour si le schéma est invalide. Un import réussi remplace atomiquement le jeu de données de la rubrique en préparation. La prise en compte nécessite ensuite de régénérer le site. La publication relève d’une action distincte. Pour retirer une série, fournir un nouvel export approuvé dont elle est absente.

## Contrat JSON v1

| Propriété | Valeur admise |
| --- | --- |
| version | Entier 1 |
| kind | immobilier ou finances |
| approved | Booléen true après revue |
| asOf | Date effective de validation AAAA-MM-JJ, au plus tard aujourd’hui |
| rows | Liste d’observations. Une liste vide retire toutes les valeurs |

Chaque observation contient exclusivement month, group, metric et value. month indique un mois clos, au format AAAA-MM. group et metric reprennent exactement des clés de methodes.mjs. value est un nombre fini. Pour les pourcentages, 1 représente un point de pourcentage. Les clés, types, doublons, bornes, origine des indices, dates et précisions sont contrôlés. La validation de schéma ne garantit pas l’exactitude économique des chiffres ou leur confidentialité par recoupement.

Les CSV et classeurs se convertissent hors du site vers ce contrat. Aucune connexion à Gestion Patrimoine ni transmission de fichiers privés. Une intégration ultérieure peut produire le même JSON à partir d’une API autorisée et versionnée. Les frais, revenus, conventions de change, historiques requis et fréquences doivent correspondre aux méthodes affichées. Pour une convention différente, créer une nouvelle version du contrat.

## Lecture et limites

Lorsqu’une série approuvée existe, le tableau HTML expose les observations. JavaScript active les sélecteurs, le graphique et sa transcription tabulaire. Les périodes de 12 ou 36 mois s’arrêtent à la dernière observation du groupe choisi. Le changement de fenêtre déplace la vue, sans recalculer la base ou le début du cumul. Une rupture de série interrompt le trait. Sans série disponible, le visiteur consulte les méthodes. Les indices de référence, simulations, ratio de Sharpe et performances attribuées à des biens individuels attendent une source et un périmètre comparables et validés. Les rendements et TRI doivent être calculés et contrôlés en amont.

Référence de méthode pour la distinction entre rendements temporels et pondérés par les flux : [CFA Institute, GIPS Standards Handbook for Firms](https://www.gipsstandards.org/standards/gips-standards-for-firms/gips-standards-handbook-for-firms/). Les conventions immobilières décrites sont celles du tableau de bord.

## Vérification

Depuis la racine, exécuter node --test indicateurs/test.mjs puis node --check dist/assets/dashboard.js. Les données de test sont synthétiques et restent dans les tests.

