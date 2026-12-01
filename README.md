# Portfolio de Yann Tchobdrenovitch

## Développement
Depuis la racine, lancer `node build.mjs` pour générer les pages. Les ressources visuelles et le PDF sont versionnés dans `dist/assets/`. Lancer `node --test editor/editor.test.mjs indicateurs/test.mjs` pour vérifier les contenus et les indicateurs.

## Cloudflare Pages
Utiliser la branche main, la commande de construction `node build.mjs` et le répertoire de sortie `dist`. Cloudflare fournit CF_PAGES_URL à la construction. Pour un domaine personnalisé, définir SITE_URL sur son origine HTTPS. Les pages demandent aux moteurs de recherche de ne pas les indexer pendant la relecture. Ce réglage ne limite pas l’accès des visiteurs.
