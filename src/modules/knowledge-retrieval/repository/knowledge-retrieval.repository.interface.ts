export interface KnowledgeDocumentRecord {
  id: number;
  nombre: string;
  tipo: string;
  resumen?: string;
  texto?: string;
  score?: number;
  relevancia?: number;
  tags: string[];
  areaProfesional?: string | null;
  rolPrincipal?: string | null;
  nivelSeniority?: string | null;
  tecnologias?: string[];
  skills?: string[];
  anosExperiencia?: number | null;
  empresasDestacadas?: string[];
  universidades?: string[];
  certificaciones?: string[];
  perfilTecnicoScore?: number | null;
}

export interface IKnowledgeRetrievalRepository {
  searchDocuments(terms: string[], limit: number): Promise<KnowledgeDocumentRecord[]>;
  listDocumentsForComparison(usuarioId: number, limit: number): Promise<KnowledgeDocumentRecord[]>;
}
