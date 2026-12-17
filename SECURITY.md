# Sécurité et confidentialité

Pour signaler un problème, contactez **contact@ndiagandiaye.com** sans inclure de code de paiement, image QR, mot de passe, jeton ni donnée personnelle dans une issue publique.

- Le carnet ne se synchronise pas. Les scans et les sauvegardes chiffrées sont traités sur l’appareil. Conservez votre phrase secrète : elle ne peut pas être récupérée par PI CARNET.
- Ne réactivez pas les inscriptions de l’ancienne version sans configurer la validation d’e-mail et les protections anti-abus. Les variables de cette version sont documentées dans `.env.example`.
- Les QR importés ne sont pas authentifiés par PI CARNET. Vérifiez le bénéficiaire dans votre application de paiement.

## Rappels push (facultatifs)

Le serveur lit `settings.json` depuis `PILINKS_REMINDER_DIR` (chemin absolu) ou `~/.pi-links-reminders/`. Le fichier contient une paire VAPID (`publicKey`, `privateKey`), une origine HTTPS exacte (`origin`) et un contact `mailto:` (`subject`). Protégez le dossier et ses fichiers ; ne les versionnez pas. SQLite conserve la souscription technique et sa cadence dans ce même dossier. Une tâche planifiée lance `node scripts/send-reminders.cjs` pour les rappels arrivés à échéance.
