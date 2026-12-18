# PI CARNET pour Android

Version de test de PI CARNET utilisant la PWA officielle via Trusted Web Activity. Elle ne traite aucun paiement et ne crée aucun compte. Le lancement peut afficher la barre du navigateur tant que Google n’a pas vérifié l’association du domaine et du certificat.

## Compiler

Avec JDK 17 ou 21, Android SDK Platform 36, les outils Android de compilation 35.0.0 et Gradle 8.13 :

```sh
gradle -p android :app:bundleRelease :app:assembleDebug
```

- `app/build/outputs/bundle/release/app-release.aab` : à signer avec la clé d’importation sous contrôle du propriétaire avant de le téléverser.
- `app/build/outputs/apk/debug/app-debug.apk` : version de test à installer manuellement sur un Android de confiance. Ce n’est pas l’application Play.

## Avant le test fermé

1. Vérifier le paquet `com.ndiagandiaye.picarnet` puis configurer Play App Signing. Ne jamais partager ni versionner la clé d’importation.
2. Récupérer l’empreinte SHA-256 du **certificat de signature de l’application** dans Play Console (pas seulement celle du certificat d’importation). Publier ensuite son association à `com.ndiagandiaye.picarnet` sur le domaine officiel dans `/.well-known/assetlinks.json`. Ne pas associer de clé de débogage au domaine de production.
3. Tester une première ouverture en ligne, puis la relance en mode avion, le scan/import de QR, la copie, le verrouillage et la restauration d’un fichier fictif `.picarnet`. Vérifier aussi le parcours des rappels facultatifs.
4. Renseigner Play Console avec la [confidentialité](https://pi-carnet.ndiagandiaye.com/privacy), les pratiques réelles (dont les données techniques des rappels facultatifs), ainsi que la déclaration sur les fonctionnalités financières : le carnet ne déclenche pas de paiement. Présenter PI CARNET comme un outil indépendant, pas une application officielle PI-SPI.
