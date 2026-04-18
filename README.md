# SpeakBac

SpeakBac aide les lyceens a preparer le Grand Oral du bac avec une analyse IA de leurs entrainements audio et video.

## Tester En Local

1. Installer les dependances a la racine du repo:
   `npm install`
2. Creer un fichier `.env.local` a la racine du repo avec:
   `DEEPGRAM_API_KEY=...`
3. Lancer l'application web:
   `npm run dev:web`
4. Ouvrir l'application:
   `http://localhost:3000`
5. Tester la capture:
   - ouvrir `/coach`
   - autoriser camera + micro
   - enregistrer un passage
   - envoyer le fichier au serveur local
   - lancer l'analyse Deepgram

Le media envoye est stocke localement dans `apps/web/uploads/coach-sessions/`.

## Vision

Offrir un coach d'eloquence simple, rapide et rassurant, specialise sur les presentations orales des lyceens.

## Promesse produit

- Entrainer son oral en moins de 3 minutes
- Recevoir un retour immediat et actionnable
- Debloquer des axes d'amelioration premium pour progresser vite avant l'examen

## Cibles prioritaires

- Lyceens de terminale preparant le Grand Oral
- Parents cherchant un outil concret de preparation
- Plus tard: lycees prives et organismes de soutien scolaire

## MVP

- Enregistrement audio depuis le web
- Transcription et analyse du discours
- Feedback en direct sur quelques signaux simples
- Score final partiellement floute
- Creation de compte obligatoire pour voir le score complet
- Paywall sur les axes d'amelioration approfondis et l'entrainement illimite

## Dossier docs

- [Spec produit](./docs/product-spec.md)
- [Architecture technique](./docs/technical-architecture.md)
- [Roadmap](./docs/roadmap.md)

## Principes de produit

- Time to value inferieur a 3 minutes
- Zero friction au premier essai
- Audio + video des le cadrage produit
- Priorite de lancement sur des signaux simples et fiables avant d'aller vers une analyse comportementale plus fine
- Positionnement tres niche sur le Grand Oral
- Boucles de retention simples: email, relances, progression, challenges

## Etat du projet

Le repo contient maintenant une premiere base front-end, une capture camera/micro locale, un upload serveur local, et une route d'analyse mockee pour commencer a brancher le vrai pipeline produit.
