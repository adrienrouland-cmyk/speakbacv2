# Architecture technique - SpeakBac

## 1. Choix de direction

Nous partons sur une web app moderne avec possibilite d'ajout a l'ecran d'accueil.

Pourquoi:

- plus rapide a lancer qu'une app mobile native
- compatible mobile et desktop
- suffisant pour valider l'usage audio et video
- permet une PWA ensuite

## 2. Architecture cible

### Front-end

- Next.js pour landing, app et API web si besoin de transition
- TypeScript
- UI mobile-first
- PWA dans une seconde etape courte

### Back-end

- API Node.js/TypeScript
- logique applicative separee de l'UI
- pipeline d'analyse media asynchrone

### Base de donnees

- PostgreSQL

### Auth

- email magic link ou OTP
- auth demandee apres la premiere analyse gratuite

### Paiement

- Stripe

### Stockage

- stockage temporaire des fichiers audio et video

### Notifications

- email transactionnel pour relances
- push web plus tard si utile et realiste

## 3. Pipeline d'analyse MVP

1. L'utilisateur enregistre son audio et sa video
2. Le front upload le media
3. Le back stocke le fichier et cree une session d'analyse
4. Un worker lance:
   - transcription
   - extraction de metriques audio simples
   - extraction de metriques video simples
   - generation de feedback
5. Le front affiche:
   - feedback synthese
   - score masque ou complet selon statut

## 4. Metriques techniquement faisables vite

- duree
- vitesse moyenne de parole
- nombre et longueur des pauses
- fillers detectes
- repetitions lexicales
- longueur moyenne des phrases
- richesse lexicale approximative
- estimation simple du regard face camera
- detection de mouvements excessifs
- presence du visage dans le cadre

## 5. Temps reel

Pour le MVP, preferer une approche "quasi temps reel":

- envoi par petits segments ou
- calculs locaux simples pendant l'enregistrement
- resultats fines apres traitement final

Cela reduit le risque technique tout en conservant l'effet "coach live".

## 6. Architecture monorepo recommandee

```text
apps/
  web/
  api/
packages/
  ui/
  config/
  analytics/
  audio-core/
docs/
```

## 7. Stack recommandee

### Version pragmatique

- Next.js
- TypeScript
- PostgreSQL
- Prisma
- Stripe
- Resend ou equivalent pour l'email

### IA / audio

- transcription via fournisseur de speech-to-text
- calcul de metriques maison pour garder les couts sous controle
- LLM seulement pour la synthese pedagogique finale

### Video

- analyse de vision par signaux limites et explicables
- priorite a des heuristiques robustes plutot qu'a une pseudo precision fragile
- suivi du regard et de la presence dans le cadre comme premiers cas d'usage

## 8. Ce qu'on reporte

- websocket complexe
- mobile native
- dashboard parent
- B2B admin
- analyse video avancee du langage corporel fin

## 9. Decisions a valider ensemble

- monorepo Next.js seul ou front/back distincts
- fournisseur de transcription
- niveau exact du feedback live au lancement
- freemium ou essai limite plus agressif
