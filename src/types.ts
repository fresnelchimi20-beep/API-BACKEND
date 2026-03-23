export interface Article {
  id: number;
  titre: string;
  contenu: string;
  auteur: string;
  date: string;
  categorie: string;
  tags?: string;
}
