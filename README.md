# HEC-KIN Mobile — démonstration native

Application mobile native construite avec React Native et Expo SDK 57 (Android + iOS). Cette version est destinée à une présentation fonctionnelle à HEC-KIN avant toute validation institutionnelle.

## Fonctionnalités de démonstration
- Accueil étudiant et aperçu des frais
- Liste des frais en attente et exemples fictifs réglés
- Création d'un bon de réinscription fictif
- QR de référence de démonstration (non bancaire)
- Simulation de parcours Mobile Money sans transaction réelle
- Calendrier académique illustratif
- Profil étudiant modifiable localement
- Préférences de thème et réinitialisation des données
- Persistance locale via AsyncStorage
- Icône et écran de démarrage de l'application

## Sécurité et limites
- Données d'étudiant, matricule, frais, dates et transactions sont fictifs.
- Aucun paiement réel, aucune connexion opérateur, aucun statut ne peut être validé par cette application.
- Le QR est un identifiant de démonstration, pas un QR bancaire.
- Aucun backend institutionnel n'est connecté.
- Ne pas utiliser pour collecter des informations réelles ni pour encaisser des frais.

## Environnement
- Expo SDK 57 / React Native 0.86.3 / React 19.2.3
- TypeScript
- Application native Android/iOS uniquement : pas de PWA, pas de service worker et aucun déploiement web.
- Node.js 22.13 ou supérieur recommandé.

## Préparer et vérifier
```bash
npm install
npm run check:expo
npm run typecheck
```

## Produire un APK Android installable
Connectez-vous d'abord à votre compte Expo/EAS, puis lancez :
```bash
npx eas-cli login
npm run build:android:preview
```
Le profil `preview` dans `eas.json` demande une distribution interne au format APK. EAS Build doit terminer sans erreur avant qu'un lien APK puisse être communiqué.

## iOS
```bash
npx eas-cli build --platform ios --profile preview
```
Une distribution sur iPhone physique nécessite la configuration de signature Apple appropriée.
