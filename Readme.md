# 🎨 BG Remover — Guide Complet

Suppression de fond d'image avec IA (rembg) + FastAPI + React + Déploiement gratuit.

---

## 📁 Structure du Projet

```
bg-remover/
├── backend/
│   ├── main.py              # API FastAPI
│   ├── requirements.txt     # Dépendances Python
│   └── Dockerfile           # Pour le déploiement
│
└── frontend/
    ├── index.html
    ├── package.json
    ├── vite.config.js
    ├── vercel.json
    ├── .env.local            # Variables d'environnement (dev)
    ├── .env.production       # Variables d'environnement (prod)
    └── src/
        ├── main.jsx
        ├── index.css
        ├── App.jsx           # Composant principal
        └── App.css           # Styles
```

---

## 🚀 Lancement en local

### 1. Backend (FastAPI)

```bash
cd backend

# Créer un environnement virtuel (recommandé)
python -m venv venv
source venv/bin/activate        # Linux/Mac
# ou
venv\Scripts\activate           # Windows

# Installer les dépendances
pip install -r requirements.txt

# Lancer le serveur
uvicorn main:app --reload --port 8000
```

✅ API disponible sur : http://localhost:8000  
📖 Swagger docs sur : http://localhost:8000/docs

---

### 2. Frontend (React + Vite)

```bash
cd frontend

# Installer les dépendances
npm install

# Lancer en développement
npm run dev
```

✅ Frontend disponible sur : http://localhost:5173

---

## ☁️ Déploiement

### Backend → Render.com (gratuit)

1. Crée un compte sur [render.com](https://render.com)
2. Clique **"New"** → **"Web Service"**
3. Connecte ton dépôt GitHub (push le dossier `backend/`)
4. Configure :
   - **Runtime** : `Docker`
   - **Build Command** : (automatique via Dockerfile)
   - **Start Command** : `uvicorn main:app --host 0.0.0.0 --port 8000`
5. Dans **Environment Variables**, ajoute :
   - `ALLOWED_ORIGINS` = `https://ton-app.vercel.app`
6. Clique **Deploy** → Attends 3-5 minutes
7. Copie l'URL de ton service (ex: `https://bg-remover-api.onrender.com`)

> ⚠️ **Important** : Sur le plan gratuit Render, le service se met en veille après 15min d'inactivité. Le premier appel peut prendre 30-60 secondes.

---

### Frontend → Vercel (gratuit)

1. Crée un compte sur [vercel.com](https://vercel.com)
2. Clique **"New Project"** → importe ton dépôt GitHub
3. Sélectionne le dossier `frontend/` comme **Root Directory**
4. Dans **Environment Variables**, ajoute :
   - `VITE_API_URL` = `https://bg-remover-api.onrender.com`  
     (remplace par l'URL de ton service Render)
5. Clique **Deploy** → c'est prêt en 1 minute !

---

## 🔧 Variables d'environnement

### Backend
| Variable | Description | Défaut |
|---|---|---|
| `ALLOWED_ORIGINS` | URLs autorisées (CORS), séparées par virgule | `http://localhost:5173` |

### Frontend
| Variable | Description |
|---|---|
| `VITE_API_URL` | URL du backend FastAPI |

---

## 🧪 Tester l'API avec curl

```bash
curl -X POST http://localhost:8000/remove-bg \
  -F "file=@ma_photo.jpg" \
  --output resultat.png
```

---

## ✨ Fonctionnalités

- ✅ Upload par clic ou glisser-déposer
- ✅ Support JPEG, PNG, WebP (max 10 MB)
- ✅ Barre de progression animée
- ✅ Aperçu avant/après
- ✅ Fond damier pour visualiser la transparence
- ✅ Téléchargement en PNG transparent
- ✅ Validation côté client et serveur
- ✅ Design sombre élégant avec animations

---

## 🛠️ Technologies utilisées

| Couche | Technologie |
|---|---|
| IA de suppression | [rembg](https://github.com/danielgatis/rembg) (U2Net) |
| Backend | FastAPI + Python |
| Frontend | React 18 + Vite |
| Déploiement API | Render.com |
| Déploiement UI | Vercel |

---

## 📈 Améliorations possibles

- Ajouter un historique des images traitées (localStorage)
- Permettre de choisir une couleur de fond de remplacement
- Ajouter un mode lot (batch) pour plusieurs images
- Intégrer Cloudinary pour stocker les résultats
- Ajouter une authentification et un système de crédits