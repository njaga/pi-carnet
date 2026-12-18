# Contribuer à PI CARNET

Merci de votre intérêt ! L'objectif est un gestionnaire d'alias et de QR codes PI-SPI indépendant, accessible, mobile-first et respectueux de la vie privée.

1. Ouvrir une issue décrivant le problème ou la fonctionnalité avant un changement majeur.
2. Créer une branche (`feat/...` ou `fix/...`) et une pull request ciblée.
3. Installer avec `npm ci`, puis lancer `npm run dev`. Le carnet ne nécessite ni compte ni base de données.
4. Lancer `npm test`, `npm run typecheck` et `npm run build -- --webpack` avant de proposer une PR.
5. Ajouter des tests pour les validations, routes et risques d'accès non autorisé.
6. Ne jamais committer de `.env.local`, de secrets, de données personnelles ni de QR codes d'utilisateurs.
7. Respecter les droits des marques. Les logos tiers ne sont pas couverts par la licence MIT. Documenter leurs sources dans `public/institutions/sources.json` et utiliser les initiales si aucun logo fiable ne peut être vérifié.

Les fonctionnalités « paiements », « génération de QR PI-SPI » ou « conformité BCEAO » ne doivent pas être revendiquées sans validation réglementaire et technique indépendante.
