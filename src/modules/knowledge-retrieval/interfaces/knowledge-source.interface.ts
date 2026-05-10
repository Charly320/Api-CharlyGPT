export interface KnowledgeSourceDto {
  id: number;
  nombre: string;
  tipo: string;
  score: number;
  fragmento: string;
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
