# Contrôle technique — HEC-KIN Mobile Démo

Date du contrôle : 19 décembre 2026

## Contrôles réalisés localement
- Archive ZIP extraite sans erreur.
- Syntaxe TypeScript/JSX analysée pour `App.tsx`, `index.ts` et `src/data.ts` : aucune erreur de syntaxe détectée.
- Fichiers `package.json`, `app.json`, `eas.json` et `tsconfig.json` : JSON valides.
- Dépendances alignées sur Expo SDK 57 : Expo `~57.0.23`, React Native `0.86.3`, React `19.2.3`, AsyncStorage `2.2.0`; `react-native-svg` fixé à `15.15.4` pour suivre la version attendue par la ligne SDK 57.
- Le parcours de simulation indique explicitement qu'aucun paiement n'est envoyé et conserve le frais en attente.

## Contrôles encore bloqués
- L'installation npm n'a pas abouti : l'environnement de contrôle ne parvient pas à résoudre `registry.npmjs.org` (`Could not resolve host`).
- En conséquence, le contrôle TypeScript complet avec les types React Native/Expo n'a pas pu être exécuté.
- Aucun build EAS/APK n'a été lancé et aucune installation sur appareil Android n'a été réalisée.

## Prochaine étape pour obtenir l'APK
Depuis un environnement connecté à Internet, dans le dossier du projet :

```bash
npm install
npx expo install --check
npm run typecheck
npx eas-cli login
npm run build:android:preview
```

Le lien APK ne doit être communiqué qu'après réussite du build EAS Android.
