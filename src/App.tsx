import React, { useState, useEffect } from "react";
import { Article } from "./types";
import { Plus, Trash2, Search, BookOpen, ExternalLink, Tag, User, Calendar, Layout } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";

export default function App() {
  const [articles, setArticles] = useState<Article[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [newArticle, setNewArticle] = useState({
    titre: "",
    contenu: "",
    auteur: "",
    categorie: "Technologie",
    tags: "",
  });

  const fetchArticles = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/articles");
      const data = await response.json();
      setArticles(data);
    } catch (error) {
      console.error("Error fetching articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery) {
      fetchArticles();
      return;
    }
    setLoading(true);
    try {
      const response = await fetch(`/api/articles/search?query=${searchQuery}`);
      const data = await response.json();
      setArticles(data);
    } catch (error) {
      console.error("Error searching articles:", error);
    } finally {
      setLoading(false);
    }
  };

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const response = await fetch("/api/articles", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...newArticle,
          date: new Date().toISOString().split("T")[0],
        }),
      });
      if (response.ok) {
        setNewArticle({ titre: "", contenu: "", auteur: "", categorie: "Technologie", tags: "" });
        setShowForm(false);
        fetchArticles();
      }
    } catch (error) {
      console.error("Error creating article:", error);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      const response = await fetch(`/api/articles/${id}`, { method: "DELETE" });
      if (response.ok) {
        fetchArticles();
      }
    } catch (error) {
      console.error("Error deleting article:", error);
    }
  };

  useEffect(() => {
    fetchArticles();
  }, []);

  return (
    <div className="min-h-screen bg-[#F5F5F0] font-serif text-[#141414]">
      {/* Header */}
      <header className="border-b border-[#141414] p-8 flex justify-between items-end">
        <div>
          <h1 className="text-6xl font-black tracking-tighter uppercase leading-none">
            Blog <span className="italic font-light">Backend</span>
          </h1>
          <p className="mt-2 text-sm uppercase tracking-widest opacity-60">TP INF222 - Programmation Web</p>
        </div>
        <div className="flex gap-4">
          <a 
            href="/api-docs" 
            target="_blank" 
            className="flex items-center gap-2 px-4 py-2 border border-[#141414] hover:bg-[#141414] hover:text-[#F5F5F0] transition-colors uppercase text-xs font-bold tracking-widest"
          >
            Documentation Swagger <ExternalLink size={14} />
          </a>
          <button 
            onClick={() => setShowForm(!showForm)}
            className="bg-[#141414] text-[#F5F5F0] px-6 py-2 flex items-center gap-2 hover:opacity-90 transition-opacity uppercase text-xs font-bold tracking-widest"
          >
            {showForm ? "Fermer" : "Nouvel Article"} <Plus size={16} />
          </button>
        </div>
      </header>

      <main className="p-8 max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Sidebar / Search */}
        <div className="lg:col-span-4 space-y-8">
          <section className="border border-[#141414] p-6 bg-white">
            <h2 className="text-xs uppercase font-bold tracking-widest mb-4 italic opacity-50">Recherche</h2>
            <form onSubmit={handleSearch} className="relative">
              <input 
                type="text" 
                placeholder="Titre ou contenu..." 
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full border-b border-[#141414] py-2 pr-10 focus:outline-none focus:border-opacity-50 font-mono text-sm"
              />
              <button type="submit" className="absolute right-0 top-1/2 -translate-y-1/2">
                <Search size={18} />
              </button>
            </form>
          </section>

          <AnimatePresence>
            {showForm && (
              <motion.section 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 20 }}
                className="border border-[#141414] p-6 bg-white shadow-[8px_8px_0px_#141414]"
              >
                <h2 className="text-xs uppercase font-bold tracking-widest mb-6 italic opacity-50">Créer un article</h2>
                <form onSubmit={handleCreate} className="space-y-4">
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-widest">Titre</label>
                    <input 
                      required
                      type="text" 
                      value={newArticle.titre}
                      onChange={(e) => setNewArticle({...newArticle, titre: e.target.value})}
                      className="w-full border border-[#141414] p-2 text-sm focus:bg-[#F5F5F0] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-widest">Auteur</label>
                    <input 
                      required
                      type="text" 
                      value={newArticle.auteur}
                      onChange={(e) => setNewArticle({...newArticle, auteur: e.target.value})}
                      className="w-full border border-[#141414] p-2 text-sm focus:bg-[#F5F5F0] outline-none"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-widest">Catégorie</label>
                    <select 
                      value={newArticle.categorie}
                      onChange={(e) => setNewArticle({...newArticle, categorie: e.target.value})}
                      className="w-full border border-[#141414] p-2 text-sm focus:bg-[#F5F5F0] outline-none"
                    >
                      <option>Technologie</option>
                      <option>Développement</option>
                      <option>Design</option>
                      <option>Culture</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[10px] uppercase font-bold tracking-widest">Contenu</label>
                    <textarea 
                      required
                      rows={4}
                      value={newArticle.contenu}
                      onChange={(e) => setNewArticle({...newArticle, contenu: e.target.value})}
                      className="w-full border border-[#141414] p-2 text-sm focus:bg-[#F5F5F0] outline-none"
                    />
                  </div>
                  <button 
                    type="submit" 
                    className="w-full bg-[#141414] text-[#F5F5F0] py-3 uppercase text-xs font-bold tracking-widest hover:opacity-90 transition-opacity"
                  >
                    Publier l'article
                  </button>
                </form>
              </motion.section>
            )}
          </AnimatePresence>
        </div>

        {/* Articles List */}
        <div className="lg:col-span-8 space-y-12">
          {loading ? (
            <div className="flex justify-center p-12">
              <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-[#141414]"></div>
            </div>
          ) : articles.length === 0 ? (
            <div className="border-2 border-dashed border-[#141414] p-20 text-center opacity-40">
              <BookOpen size={48} className="mx-auto mb-4" />
              <p className="uppercase tracking-widest text-sm font-bold">Aucun article trouvé</p>
            </div>
          ) : (
            <div className="grid gap-12">
              {articles.map((article, index) => (
                <motion.article 
                  key={article.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  className="group relative"
                >
                  <div className="flex justify-between items-start mb-4">
                    <div className="flex items-center gap-4 text-[10px] uppercase font-bold tracking-widest opacity-50">
                      <span className="flex items-center gap-1"><Calendar size={12} /> {article.date}</span>
                      <span className="flex items-center gap-1"><User size={12} /> {article.auteur}</span>
                      <span className="flex items-center gap-1 bg-[#141414] text-[#F5F5F0] px-2 py-0.5"><Layout size={10} /> {article.categorie}</span>
                    </div>
                    <button 
                      onClick={() => handleDelete(article.id)}
                      className="opacity-0 group-hover:opacity-100 text-red-600 hover:scale-110 transition-all"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <h3 className="text-4xl font-bold tracking-tight mb-4 group-hover:italic transition-all">
                    {article.titre}
                  </h3>
                  <p className="text-lg leading-relaxed opacity-80 mb-6 line-clamp-3">
                    {article.contenu}
                  </p>
                  <div className="h-[1px] w-full bg-[#141414] opacity-10"></div>
                </motion.article>
              ))}
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-[#141414] p-8 mt-20 text-center">
        <p className="text-[10px] uppercase font-bold tracking-widest opacity-40">
          Réalisé pour le TP INF222 - Backend Development
        </p>
      </footer>
    </div>
  );
}
