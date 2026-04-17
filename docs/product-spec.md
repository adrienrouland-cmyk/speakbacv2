# Spec produit - SpeakBac

## 1. Positionnement

SpeakBac est une web app de preparation orale pour les lyceens, centree d'abord sur le Grand Oral du bac.

Le produit ne se vend pas comme un outil generique de prise de parole. Il se vend comme un entrainement concret a un examen scolaire stressant, avec des retours immediats et comprehensibles sur la voix, le contenu et la presence a l'ecran.

## 2. Problemes utilisateurs

### Lyceen

- Ne sait pas si son oral est bon
- A du mal a gerer son stress et son rythme
- Ne detecte pas ses tics de langage et repetitions
- N'a pas envie de lire une longue analyse complexe
- Veut progresser vite avant l'epreuve

### Parent

- Cherche un outil simple qui donne une valeur visible rapidement
- Veut comprendre si l'enfant progresse

## 3. Proposition de valeur

En moins de 3 minutes, l'utilisateur peut:

1. lancer un entrainement
2. parler sur son sujet
3. recevoir un diagnostic utile
4. comprendre quoi corriger maintenant

## 4. MVP fonctionnel

### 4.1 Experience d'entree

- Landing page orientee Grand Oral
- CTA principal: essayer une analyse gratuite
- Entrainement sans carte bancaire
- Compte demande apres la premiere valeur percue, pas avant

### 4.2 Analyse audio et video

- Enregistrement audio et video depuis navigateur
- Upload et traitement asynchrone
- Transcription du contenu
- Extraction de metriques vocales, verbales et visuelles

### 4.3 Feedback en direct

MVP prudent: feedback pseudo temps reel par fenetres courtes, pas necessairement streaming ultra-bas niveau.

Signals prioritaires:

- debit trop rapide / trop lent
- silences trop longs
- fillers
- repetitions detectees
- perte de rythme
- regard trop souvent hors ecran / hors camera
- stabilite generale de la posture si faisable de maniere robuste

Restitution:

- badges vert / rouge
- message court et pedagogique
- mascotte pouvant reagir selon la qualite du passage

### 4.4 Resultat final

- note globale
- note floutee partiellement pour les non inscrits
- 3 points forts
- 3 points faibles
- resume rapide
- quelques signaux visuels simples: regard, stabilite, presence

### 4.5 Conversion

- creation de compte obligatoire pour debloquer la note complete
- offre premium pour debloquer:
  - axes d'amelioration detailles
  - davantage de metriques
  - historique des sessions
  - entrainement illimite
  - questions type du jury

## 5. Metriques produit

### Metriques visibles utilisateur

- WPM
- tonalite / energie vocale
- regularite du rythme
- repetitions
- fillers et silences
- complexite du langage
- regard camera / ecran
- stabilite visuelle

### Metriques internes

- temps jusqu'a premiere analyse
- taux de creation de compte apres premiere analyse
- taux de conversion premium
- nombre d'entrainements par semaine
- retention J3 / J7 / J30

## 6. Hypotheses produit

- L'audio et quelques signaux video simples creent plus de valeur que l'audio seul
- La video coute trop cher au debut par rapport a la valeur marginale
- Le meilleur levier de monetisation est le plan d'amelioration avance
- Les lyceens accepteront un compte si la valeur est deja visible

## 7. Boucles de retention

- Relance a 3 jours sans entrainement
- Relance a 7 jours avec conseil gratuit d'eloquence
- Score de progression semaine apres semaine
- Defis partageables plus tard

## 8. Hors MVP

- Analyse video avancee
- Correction de posture et regard
- Coaching de structure du discours
- Generation de questions de jury personnalisees
- Affiliation cours particuliers
- B2B etablissements

## 9. Risques

- Cout de traitement audio si usage massif
- Cout et robustesse du traitement video
- Feedback en direct trop complexe pour un premier lancement
- Trop de metriques nuit a la comprehension
- Saisonnalite forte du Grand Oral

## 10. Decision actuelle

Le MVP doit etre une web app mobile-friendly audio + video, avec une premiere experience ultra rapide et un paywall centre sur les axes d'amelioration.
