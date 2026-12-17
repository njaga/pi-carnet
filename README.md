<img src="public/icon.svg" width="68" height="68" alt="Logo PI CARNET, carte QR dorée" />

# PI CARNET

Anciennement Pi Links. [Ouvrir PI CARNET](https://pi-carnet.ndiagandiaye.com/) · Carnet de codes de paiement et de QR pour le Sénégal et l’UEMOA.

PI CARNET fonctionne **sans compte**. Les alias, contacts et images QR restent dans le navigateur de l’appareil. Pour changer de téléphone, exportez une sauvegarde chiffrée `.pilinks`, puis importez-la sur le nouvel appareil avec votre phrase secrète.

## Changement d’adresse

Le carnet est maintenant sur [pi-carnet.ndiagandiaye.com](https://pi-carnet.ndiagandiaye.com/). Les données locales ne traversent pas les domaines. Si votre carnet est encore à l’ancienne adresse, [ouvrez ses réglages](https://pi-links.ndiagandiaye.com/?ancien=1&vue=reglages), exportez un fichier chiffré et importez-le sur le nouveau site.

## Fonctionnalités

- Enregistrer, rechercher et organiser ses codes avec des libellés, des étiquettes et des favoris.
- Scanner ou importer un QR sur l’appareil, le consulter, le copier ou le partager.
- Choisir parmi 175 établissements référencés, avec drapeaux et logos lorsqu’ils sont disponibles, dont Wave.
- Utiliser le thème clair, sombre ou système, verrouiller le carnet et régler son verrouillage automatique.
- Exporter, importer ou supprimer les données locales. L’effacement ne supprime pas les fichiers de sauvegarde déjà exportés.
- Activer un rappel d’export toutes les semaines, toutes les deux semaines ou tous les mois, sur un navigateur compatible. Les transitions GSAP respectent la préférence de réduction des animations.

Les notifications sont facultatives : le serveur ne reçoit que la souscription technique et la cadence, pas les données du carnet. PI CARNET ne traite aucun paiement et n’est pas affilié à la BCEAO. Vérifiez le bénéficiaire dans votre application de paiement. Les marques et logos tiers ne sont pas couverts par la licence MIT ; leurs sources sont indiquées dans [le catalogue des visuels](public/institutions/sources.json).

## Développement

Node.js 22 ou ultérieur. Next.js, React, TypeScript, Tailwind CSS et GSAP.

```bash
npm ci
npm run dev
```

Le carnet est disponible sur http://localhost:3000 sans configuration de base de données ni compte. Les routes de l’ancienne version à comptes restent dans le code pour compatibilité ; les écrans de connexion et d’inscription redirigent vers le carnet.

```bash
npm test
npm run typecheck
npm run build -- --webpack
```

## Production

La version de référence est hébergée sur o2switch. Après compilation, `server.cjs` lance l’application Node.js (port `PORT` ou 3000). Pour configurer les notifications facultatives, voir [SECURITY.md](SECURITY.md). Les clés, bases et archives de déploiement ne font pas partie du dépôt.
