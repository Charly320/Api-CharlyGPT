import { Injectable, Logger } from '@nestjs/common';
import * as oracledb from 'oracledb';
import { OracleService } from '../../../infrastructure/database/oracle/oracle.service';
import { IDocumentRepository } from './document.repository.interface';

@Injectable()
export class DocumentRepository implements IDocumentRepository {
  private readonly logger = new Logger(DocumentRepository.name);

  constructor(private readonly oracleService: OracleService) {}

  async crearDocumento(data: {
    nombreArchivo: string;
    nombreOriginal: string;
    extension: string;
    mimeType: string;
    tamanoBytes: number;
    rutaArchivo: string;
    hashArchivo: string;
    usuarioCarga: number;
  }): Promise<any> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_DOCUMENTO.PR_CREAR_DOCUMENTO(:P_NOMBRE_ARCHIVO, :P_NOMBRE_ORIGINAL, :P_EXTENSION, :P_MIME_TYPE, :P_TAMANO_BYTES, :P_RUTA_ARCHIVO, :P_HASH_ARCHIVO, :P_USUARIO_CARGA, :O_DOCUMENTO_ID, :O_CODIGO, :O_MENSAJE); END;`;

    const binds = {
      P_NOMBRE_ARCHIVO: { val: data.nombreArchivo, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_NOMBRE_ORIGINAL: { val: data.nombreOriginal, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_EXTENSION: { val: data.extension, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_MIME_TYPE: { val: data.mimeType, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_TAMANO_BYTES: { val: data.tamanoBytes, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_RUTA_ARCHIVO: { val: data.rutaArchivo, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_HASH_ARCHIVO: { val: data.hashArchivo, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_USUARIO_CARGA: { val: data.usuarioCarga, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      O_DOCUMENTO_ID: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_CODIGO: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_MENSAJE: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 4000 },
    };

    this.logger.log('PR_CREAR_DOCUMENTO -> columnas: NOMBRE_ARCHIVO, NOMBRE_ORIGINAL, EXTENSION, MIME_TYPE, TAMANO_BYTES, RUTA_ARCHIVO, HASH_ARCHIVO, USUARIO_CARGA');
    this.logger.log(`SQL: ${sql}`);

    const result = await this.oracleService.execute(sql, binds);
    return result.outBinds;
  }

  async actualizarAnalisis(data: {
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
  }): Promise<any> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_DOCUMENTO.PR_ACTUALIZAR_ANALISIS(:P_DOCUMENTO_ID, :P_TIPO_DOCUMENTO, :P_CATEGORIA_DOCUMENTO, :P_TEXTO_EXTRAIDO, :P_RESUMEN_IA, :P_MODELO_IA, :P_SCORE_DOCUMENTO, :P_AREA_PROFESIONAL, :P_ROL_PRINCIPAL, :P_NIVEL_SENIORITY, :P_TECNOLOGIAS, :P_SKILLS, :P_ANOS_EXPERIENCIA, :P_EMPRESAS_DESTACADAS, :P_UNIVERSIDADES, :P_CERTIFICACIONES, :P_PERFIL_TECNICO_SCORE, :O_CODIGO, :O_MENSAJE); END;`;

    const binds = {
      P_DOCUMENTO_ID: { val: data.documentoId, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_TIPO_DOCUMENTO: { val: data.tipo || null, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_CATEGORIA_DOCUMENTO: { val: data.categoriaDocumento || null, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_TEXTO_EXTRAIDO: { val: data.textoExtraido || null, type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_RESUMEN_IA: { val: data.resumen || null, type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_MODELO_IA: { val: data.modeloIa || null, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_SCORE_DOCUMENTO: { val: data.score ?? null, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_AREA_PROFESIONAL: { val: data.areaProfesional || null, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_ROL_PRINCIPAL: { val: data.rolPrincipal || null, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_NIVEL_SENIORITY: { val: data.nivelSeniority || null, type: oracledb.STRING, dir: oracledb.BIND_IN },
      P_TECNOLOGIAS: { val: this.toDelimitedString(data.tecnologias), type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_SKILLS: { val: this.toDelimitedString(data.skills), type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_ANOS_EXPERIENCIA: { val: data.anosExperiencia ?? null, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_EMPRESAS_DESTACADAS: { val: this.toDelimitedString(data.empresasDestacadas), type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_UNIVERSIDADES: { val: this.toDelimitedString(data.universidades), type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_CERTIFICACIONES: { val: this.toDelimitedString(data.certificaciones), type: oracledb.CLOB, dir: oracledb.BIND_IN },
      P_PERFIL_TECNICO_SCORE: { val: data.perfilTecnicoScore ?? null, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      O_CODIGO: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_MENSAJE: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 4000 },
    };

    this.logger.log('PR_ACTUALIZAR_ANALISIS -> orden: DOCUMENTO_ID, TIPO_DOCUMENTO, CATEGORIA_DOCUMENTO, TEXTO_EXTRAIDO, RESUMEN_IA, MODELO_IA, SCORE_DOCUMENTO, AREA_PROFESIONAL, ROL_PRINCIPAL, NIVEL_SENIORITY, TECNOLOGIAS, SKILLS, ANOS_EXPERIENCIA, EMPRESAS_DESTACADAS, UNIVERSIDADES, CERTIFICACIONES, PERFIL_TECNICO_SCORE');
    this.logger.log(`SQL: ${sql}`);
    this.logger.log(`Params: ${JSON.stringify(this.buildParamLog(binds))}`);

    const result = await this.oracleService.execute(sql, binds);
    return result.outBinds;
  }

  async registrarTag(documentoId: number, tag: string): Promise<any> {
    const sql = `BEGIN CHARLYGPT.PKG_CG_DOCUMENTO.PR_REGISTRAR_TAG(:P_DOCUMENTO_ID, :P_TAG, :O_DOCUMENTO_TAG_ID, :O_CODIGO, :O_MENSAJE); END;`;

    const binds = {
      P_DOCUMENTO_ID: { val: documentoId, type: oracledb.NUMBER, dir: oracledb.BIND_IN },
      P_TAG: { val: tag, type: oracledb.STRING, dir: oracledb.BIND_IN },
      O_DOCUMENTO_TAG_ID: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_CODIGO: { type: oracledb.NUMBER, dir: oracledb.BIND_OUT },
      O_MENSAJE: { type: oracledb.STRING, dir: oracledb.BIND_OUT, maxSize: 4000 },
    };

    this.logger.log('PR_REGISTRAR_TAG -> orden: DOCUMENTO_ID, TAG, DOCUMENTO_TAG_ID');
    this.logger.log(`SQL: ${sql}`);

    const result = await this.oracleService.execute(sql, binds);
    return result.outBinds;
  }

  async listDocumentos(usuarioId: number): Promise<any[]> {
    const sql = `SELECT DOCUMENTO_ID as "id",
                        NOMBRE_ORIGINAL as "nombre",
                        TIPO_DOCUMENTO as "tipo",
                        FECHA_CARGA as "fecha",
                        SCORE_DOCUMENTO as "score",
                        RESUMEN_IA as "resumen",
                        AREA_PROFESIONAL as "areaProfesional",
                        NIVEL_SENIORITY as "nivelSeniority",
                        TECNOLOGIAS as "tecnologias",
                        SKILLS as "skills",
                        ANOS_EXPERIENCIA as "anosExperiencia",
                        PERFIL_TECNICO_SCORE as "perfilTecnicoScore"
                 FROM CHARLYGPT.CG_DOCUMENTO
                 WHERE USUARIO_CARGA = :usuarioId
                 ORDER BY DOCUMENTO_ID DESC`;

    this.logger.log('CG_DOCUMENTO columns -> DOCUMENTO_ID, NOMBRE_ORIGINAL, TIPO_DOCUMENTO, FECHA_CARGA, SCORE_DOCUMENTO, RESUMEN_IA, AREA_PROFESIONAL, NIVEL_SENIORITY, TECNOLOGIAS, SKILLS, ANOS_EXPERIENCIA, PERFIL_TECNICO_SCORE');
    this.logger.log(`SQL: ${sql}`);

    const result = await this.oracleService.execute(sql, { usuarioId });
    const docs = [];
    if (result.rows) {
      for (const row of (result.rows as any[])) {
        let resumen = row.resumen;
        if (resumen && typeof resumen.getData === 'function') {
          resumen = await resumen.getData();
        }

        docs.push({
          id: row.id,
          nombre: row.nombre,
          tipo: row.tipo || 'Desconocido',
          fecha: row.fecha || new Date(),
          score: row.score || 0,
          resumen: resumen || '',
          areaProfesional: row.areaProfesional || null,
          nivelSeniority: row.nivelSeniority || null,
          tecnologias: this.fromDelimitedString(row.tecnologias),
          skills: this.fromDelimitedString(row.skills),
          anosExperiencia: row.anosExperiencia ?? null,
          perfilTecnicoScore: row.perfilTecnicoScore ?? null,
        });
      }
    }
    return docs;
  }

  async getDocumentoDetail(documentoId: number): Promise<any> {
    const sql = `SELECT DOCUMENTO_ID as "id",
                        NOMBRE_ORIGINAL as "nombre",
                        NOMBRE_ARCHIVO as "nombreArchivo",
                        RUTA_ARCHIVO as "ruta",
                        TIPO_DOCUMENTO as "tipo",
                        TEXTO_EXTRAIDO as "texto",
                        RESUMEN_IA as "resumen",
                        SCORE_DOCUMENTO as "score",
                        FECHA_CARGA as "fecha",
                        AREA_PROFESIONAL as "areaProfesional",
                        ROL_PRINCIPAL as "rolPrincipal",
                        NIVEL_SENIORITY as "nivelSeniority",
                        TECNOLOGIAS as "tecnologias",
                        SKILLS as "skills",
                        ANOS_EXPERIENCIA as "anosExperiencia",
                        EMPRESAS_DESTACADAS as "empresasDestacadas",
                        UNIVERSIDADES as "universidades",
                        CERTIFICACIONES as "certificaciones",
                        PERFIL_TECNICO_SCORE as "perfilTecnicoScore"
                 FROM CHARLYGPT.CG_DOCUMENTO
                 WHERE DOCUMENTO_ID = :documentoId`;

    this.logger.log('CG_DOCUMENTO detail columns -> DOCUMENTO_ID, NOMBRE_ORIGINAL, NOMBRE_ARCHIVO, RUTA_ARCHIVO, TIPO_DOCUMENTO, TEXTO_EXTRAIDO, RESUMEN_IA, SCORE_DOCUMENTO, FECHA_CARGA, AREA_PROFESIONAL, ROL_PRINCIPAL, NIVEL_SENIORITY, TECNOLOGIAS, SKILLS, ANOS_EXPERIENCIA, EMPRESAS_DESTACADAS, UNIVERSIDADES, CERTIFICACIONES, PERFIL_TECNICO_SCORE');
    this.logger.log(`SQL: ${sql}`);

    const result = await this.oracleService.execute(sql, { documentoId });
    if (result.rows && result.rows.length > 0) {
      const row = result.rows[0] as any;

      let texto = row.texto;
      if (texto && typeof texto.getData === 'function') {
        texto = await texto.getData();
      }

      let resumen = row.resumen;
      if (resumen && typeof resumen.getData === 'function') {
        resumen = await resumen.getData();
      }

      const tagsSql = `SELECT TAG as "tag" FROM CHARLYGPT.CG_DOCUMENTO_TAG WHERE DOCUMENTO_ID = :documentoId`;
      this.logger.log('CG_DOCUMENTO_TAG columns -> DOCUMENTO_ID, TAG');
      this.logger.log(`SQL: ${tagsSql}`);

      const tagsResult = await this.oracleService.execute(tagsSql, { documentoId });
      const tags = tagsResult.rows ? (tagsResult.rows as any[]).map(r => r.tag) : [];

      return {
        id: row.id,
        nombre: row.nombre,
        nombreArchivo: row.nombreArchivo,
        ruta: row.ruta,
        tipo: row.tipo,
        texto: texto,
        resumen: resumen,
        score: row.score,
        fecha: row.fecha,
        tags: tags,
        areaProfesional: row.areaProfesional || null,
        rolPrincipal: row.rolPrincipal || null,
        nivelSeniority: row.nivelSeniority || null,
        tecnologias: this.fromDelimitedString(row.tecnologias),
        skills: this.fromDelimitedString(row.skills),
        anosExperiencia: row.anosExperiencia ?? null,
        empresasDestacadas: this.fromDelimitedString(row.empresasDestacadas),
        universidades: this.fromDelimitedString(row.universidades),
        certificaciones: this.fromDelimitedString(row.certificaciones),
        perfilTecnicoScore: row.perfilTecnicoScore ?? null,
      };
    }
    return null;
  }

  private toDelimitedString(value?: string[]): string | null {
    if (!value || !value.length) return null;
    return value.map(item => item.trim()).filter(Boolean).join(', ');
  }

  private fromDelimitedString(value: any): string[] {
    if (!value) return [];
    if (typeof value.getData === 'function') {
      return [];
    }
    return String(value)
      .split(/[,;\n]/)
      .map(item => item.trim())
      .filter(Boolean);
  }

  private buildParamLog(binds: Record<string, any>) {
    const summarize = (value: any) => {
      if (value === null || value === undefined) return null;
      if (typeof value === 'string') {
        return value.length > 120 ? `${value.substring(0, 120)}...(${value.length})` : value;
      }
      return value;
    };

    return Object.entries(binds).map(([key, entry]) => ({
      name: key,
      value: summarize(entry?.val),
      type: entry?.type?.name || entry?.type?.toString?.(),
      dir: entry?.dir,
    }));
  }
}
