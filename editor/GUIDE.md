# Atelier éditorial local

Ouvrir `index.html` dans un navigateur depuis le dossier `editor` du projet, avec `editor.js`, `model.js` et `editor.css` à côté. Aucune installation ni compte requis. Les brouillons restent dans le navigateur de cet ordinateur. Une fenêtre privée, une suppression des données de navigation ou le déplacement des fichiers peuvent rendre la sauvegarde locale inaccessible. Le bouton **Exporter la copie privée** crée une sauvegarde complète à conserver hors du projet.

## Cycle de révision

1. Créer la fiche, choisir sa rubrique, saisir les textes destinés au lecteur, enregistrer.
2. Soumettre à validation. Relire le texte, les droits d’utilisation, la date et le lien ainsi que les informations qui pourraient identifier un tiers. Valider le contenu.
3. Cocher **Inclure dans l’export public**. L’aperçu affiche tous les champs qui seront exportés. Modifier un champ d’une fiche validée la remet en brouillon et la retire de la sélection.
4. Télécharger `selection.json`, créer si nécessaire le répertoire `content` à la racine du projet et y placer ce fichier. Il remplace toute la sélection précédente. Une sélection vide retire toutes les fiches rédactionnelles de la prochaine version.
5. Demander la régénération des pages et vérifier l’aperçu. La mise en ligne demande une autorisation distincte. Après publication réelle, l’atelier permet de marquer la fiche **Publié** manuellement.

Le passage en privé ou en archive retire la fiche des futurs exports. Pour la retirer d’un site déjà publié, intégrer et déployer une nouvelle sélection. La restauration d’une copie privée réinitialise toutes les cases de sélection.

## Intégration

`renderEntries(kind)` dans `render.mjs` lit la sélection lors de la génération des pages. La valeur de `kind` est `articles`, `actualites`, `projets` ou `experiences`. L’absence de sélection renvoie une chaîne vide. Une sélection mal formée interrompt la génération. L’ordre de la sélection est conservé.

L’export public contient exclusivement la rubrique, le titre, le résumé, le corps de texte, la catégorie, la date et le lien HTTPS facultatif. L’atelier écarte les identifiants de gestion, les états, les fiches non sélectionnées et les champs inconnus. La relecture humaine reste nécessaire pour repérer une information personnelle tapée dans un champ éditorial. Placer les copies privées hors du répertoire de sources et hors de `dist`. Le site sert uniquement le HTML généré.

Les ressources NSI, données chiffrées et documents PDF utilisent les mécanismes spécialisés du projet. L’atelier gère ici les fiches rédactionnelles. Pour vérifier le mécanisme de sélection et de rendu, exécuter `node --test editor/editor.test.mjs` depuis la racine du projet.