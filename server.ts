import express from "express";
import { createServer as createViteServer } from "vite";
import path from "path";
import { fileURLToPath } from "url";
import sqlite3 from "sqlite3";
import cors from "cors";
import swaggerJsdoc from "swagger-jsdoc";
import swaggerUi from "swagger-ui-express";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(cors());
  app.use(express.json());

  // --- Database Setup ---
  const db = new sqlite3.Database(":memory:", (err) => {
    if (err) {
      console.error("Error opening database", err.message);
    } else {
      console.log("Connected to the in-memory SQLite database.");
      db.run(`CREATE TABLE articles (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        titre TEXT NOT NULL,
        contenu TEXT NOT NULL,
        auteur TEXT NOT NULL,
        date TEXT NOT NULL,
        categorie TEXT NOT NULL,
        tags TEXT
      )`);
    }
  });

  // --- Swagger Setup ---
  const swaggerOptions = {
    definition: {
      openapi: "3.0.0",
      info: {
        title: "Blog API - INF222",
        version: "1.0.0",
        description: "API pour la gestion d'un blog simple (TP INF222)",
      },
      servers: [
        {
          url: "http://localhost:3000",
          description: "Serveur local",
        },
      ],
    },
    apis: ["./server.ts"], // Fichier où se trouvent les annotations Swagger
  };

  const swaggerDocs = swaggerJsdoc(swaggerOptions);
  app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerDocs));

  // --- API Endpoints ---

  /**
   * @openapi
   * /api/articles:
   *   post:
   *     summary: Créer un nouvel article
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             required: [titre, contenu, auteur, date, categorie]
   *             properties:
   *               titre: { type: string }
   *               contenu: { type: string }
   *               auteur: { type: string }
   *               date: { type: string }
   *               categorie: { type: string }
   *               tags: { type: string }
   *     responses:
   *       201:
   *         description: Article créé avec succès
   */
  app.post("/api/articles", (req, res) => {
    const { titre, contenu, auteur, date, categorie, tags } = req.body;
    if (!titre || !contenu || !auteur || !date || !categorie) {
      return res.status(400).json({ error: "Tous les champs obligatoires doivent être remplis" });
    }

    const sql = `INSERT INTO articles (titre, contenu, auteur, date, categorie, tags) VALUES (?, ?, ?, ?, ?, ?)`;
    db.run(sql, [titre, contenu, auteur, date, categorie, tags], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.status(201).json({ id: this.lastID, message: "Article créé avec succès" });
    });
  });

  /**
   * @openapi
   * /api/articles:
   *   get:
   *     summary: Récupérer tous les articles (avec filtres optionnels)
   *     parameters:
   *       - in: query
   *         name: categorie
   *         schema: { type: string }
   *       - in: query
   *         name: auteur
   *         schema: { type: string }
   *       - in: query
   *         name: date
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Liste des articles
   */
  app.get("/api/articles", (req, res) => {
    const { categorie, auteur, date } = req.query;
    let sql = "SELECT * FROM articles WHERE 1=1";
    const params: any[] = [];

    if (categorie) {
      sql += " AND categorie = ?";
      params.push(categorie);
    }
    if (auteur) {
      sql += " AND auteur = ?";
      params.push(auteur);
    }
    if (date) {
      sql += " AND date = ?";
      params.push(date);
    }

    db.all(sql, params, (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  /**
   * @openapi
   * /api/articles/search:
   *   get:
   *     summary: Rechercher des articles par texte
   *     parameters:
   *       - in: query
   *         name: query
   *         required: true
   *         schema: { type: string }
   *     responses:
   *       200:
   *         description: Résultats de la recherche
   */
  app.get("/api/articles/search", (req, res) => {
    const { query } = req.query;
    if (!query) {
      return res.status(400).json({ error: "Le paramètre 'query' est requis" });
    }

    const sql = "SELECT * FROM articles WHERE titre LIKE ? OR contenu LIKE ?";
    const searchTerm = `%${query}%`;
    db.all(sql, [searchTerm, searchTerm], (err, rows) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      res.json(rows);
    });
  });

  /**
   * @openapi
   * /api/articles/{id}:
   *   get:
   *     summary: Récupérer un article par son ID
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer }
   *     responses:
   *       200:
   *         description: Détails de l'article
   *       404:
   *         description: Article non trouvé
   */
  app.get("/api/articles/:id", (req, res) => {
    const sql = "SELECT * FROM articles WHERE id = ?";
    db.get(sql, [req.params.id], (err, row) => {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (!row) {
        return res.status(404).json({ error: "Article non trouvé" });
      }
      res.json(row);
    });
  });

  /**
   * @openapi
   * /api/articles/{id}:
   *   put:
   *     summary: Modifier un article existant
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer }
   *     requestBody:
   *       required: true
   *       content:
   *         application/json:
   *           schema:
   *             type: object
   *             properties:
   *               titre: { type: string }
   *               contenu: { type: string }
   *               categorie: { type: string }
   *               tags: { type: string }
   *     responses:
   *       200:
   *         description: Article mis à jour
   */
  app.put("/api/articles/:id", (req, res) => {
    const { titre, contenu, categorie, tags } = req.body;
    const sql = `UPDATE articles SET 
      titre = COALESCE(?, titre), 
      contenu = COALESCE(?, contenu), 
      categorie = COALESCE(?, categorie), 
      tags = COALESCE(?, tags) 
      WHERE id = ?`;
    
    db.run(sql, [titre, contenu, categorie, tags, req.params.id], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Article non trouvé" });
      }
      res.json({ message: "Article mis à jour avec succès" });
    });
  });

  /**
   * @openapi
   * /api/articles/{id}:
   *   delete:
   *     summary: Supprimer un article
   *     parameters:
   *       - in: path
   *         name: id
   *         required: true
   *         schema: { type: integer }
   *     responses:
   *       200:
   *         description: Article supprimé
   */
  app.delete("/api/articles/:id", (req, res) => {
    const sql = "DELETE FROM articles WHERE id = ?";
    db.run(sql, [req.params.id], function (err) {
      if (err) {
        return res.status(500).json({ error: err.message });
      }
      if (this.changes === 0) {
        return res.status(404).json({ error: "Article non trouvé" });
      }
      res.json({ message: "Article supprimé avec succès" });
    });
  });

  // --- Vite Middleware ---
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
    console.log(`Swagger docs available at http://localhost:${PORT}/api-docs`);
  });
}

startServer();
