# 🚌 Bus Tickets App

Application de réservation de billets de bus, avec un backend Node.js/Express et un frontend HTML/CSS/JS statique.

## Stack technique

- **Backend** : Node.js, Express 5, PostgreSQL (via `pg`), JWT pour l'authentification, bcrypt pour les mots de passe
- **Frontend** : HTML/CSS/JS statique

## Prérequis

- Node.js (v18 ou plus recommandé)
- npm
- PostgreSQL installé et un serveur actif
- Un outil pour servir des fichiers statiques (ex : `serve`), installable via `npm install -g serve`

## Installation

1. Cloner le dépôt

```bash
git clone https://github.com/Aliya-nadi/bus-tickets-app.git
cd bus-tickets-app
```

2. Installer les dépendances du backend

```bash
cd backend
npm install
```

## Configuration

Créer un fichier `.env` dans le dossier `backend/` avec les variables suivantes :
```
PORT=3000
DB_HOST=localhost
DB_PORT=5432
DB_NAME=nom_de_ta_base
DB_USER=ton_utilisateur_postgres
DB_PASSWORD=ton_mot_de_passe


```
Adapter les valeurs selon ta configuration PostgreSQL locale.

## Lancement du backend

Depuis le dossier `backend/` :

```bash
node index.js
```

Le serveur démarre par défaut sur `http://localhost:3000`.

## Lancement du frontend

Depuis le dossier `frontend/` :

```bash
npx serve
```

Puis ouvrir l'URL indiquée dans le terminal (généralement `http://localhost:3000` ou un autre port si le backend l'occupe déjà).

## Structure du projet
```

bus-tickets-app/
├── backend/
│ ├── index.js
│ ├── src/
│ │ ├── config/db.js
│ │ ├── middlewares/auth.js
│ │ └── routes/
│ └── package.json
└── frontend/
├── index.html
├── css/
├── js/
├── images/
└── pages/
```

