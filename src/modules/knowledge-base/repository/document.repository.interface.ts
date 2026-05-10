export interface IDocumentRepository {
  crearDocumento(data: {
    nombreArchivo: string;
    nombreOriginal: string;
    extension: string;
    mimeType: string;
    tamanoBytes: number;
    rutaArchivo: string;
    hashArchivo: string;
    usuarioCarga: number;
  }): Promise<any>;

  actualizarAnalisis(data: {
    documentoId: number;
    textoExtraido?: string;
    resumen?: string;
    score?: number;
    tipo?: string;
    categoriaDocumento?: string | null;
    modeloIa?: string;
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
  }): Promise<any>;

  registrarTag(documentoId: number, tag: string): Promise<any>;

  listDocumentos(usuarioId: number): Promise<any[]>;

  getDocumentoDetail(documentoId: number): Promise<any>;
}
