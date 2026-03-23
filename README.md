# Blog API Backend - TP INF222

Ce projet est une API Backend pour la gestion d'un blog simple, réalisée dans le cadre du cours **INF222 – EC1 (Développement Backend)**.

## 🚀 Technologies utilisées

- **Langage** : Node.js (Express)
- **Base de données** : SQLite (In-memory)
- **Documentation** : Swagger (OpenAPI 3.0)
- **Frontend** : React (Vite) pour les tests visuels
- **Animations** : Motion

## 🛠️ Installation et Lancement

### Prérequis
- Node.js (v18+)
- npm ou yarn

### Étapes d'installation
1. Clonez le dépôt (ou téléchargez les fichiers).
2. Installez les dépendances :
   ```bash
   npm install
   ```
3. Lancez le serveur de développement :
   ```bash
   npm run dev
   ```
4. Accédez à l'application :
   - Interface Web : `http://localhost:3000`
   - Documentation Swagger : `http://localhost:3000/api-docs`

## 📖 Endpoints de l'API

### Articles
| Méthode | Endpoint | Description |
| :--- | :--- | :--- |
| `POST` | `/api/articles` | Créer un nouvel article |
| `GET` | `/api/articles` | Récupérer tous les articles (filtres optionnels : `categorie`, `auteur`, `date`) |
| `GET` | `/api/articles/{id}` | Récupérer un article spécifique par son ID |
| `PUT` | `/api/articles/{id}` | Modifier un article existant |
| `DELETE` | `/api/articles/{id}` | Supprimer un article |
| `GET` | `/api/articles/search?query=...` | Rechercher des articles par texte (titre ou contenu) |

## 📝 Exemples d'utilisation

### Créer un article (POST)
**Requête :**
```json
{
  "titre": "Introduction au Web",
  "contenu": "Le développement web est passionnant...",
  "auteur": "Charles",
  "date": "2026-03-23",
  "categorie": "Technologie",
  "tags": "web, dev, backend"
}
```

### Rechercher un article (GET)
```bash
GET /api/articles/search?query=Introduction
```

## ✅ Bonnes Pratiques implémentées
- **Validation des entrées** : Vérification des champs obligatoires lors de la création.
- **Codes HTTP corrects** : 200 (OK), 201 (Created), 400 (Bad Request), 404 (Not Found), 500 (Internal Server Error).
- **Séparation des préoccupations** : Structure claire entre le serveur, la base de données et l'interface.
- **Documentation interactive** : Swagger UI intégré pour tester les endpoints sans outils tiers.

## 👤 Auteur
- **Nom** : [chimi fresnel]
- **Filière** : [info]
- **UE** : INF222
# API-BACKEND
