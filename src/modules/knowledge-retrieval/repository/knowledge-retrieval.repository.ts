import { Injectable, Logger } from '@nestjs/common';
import { OracleService } from '../../../infrastructure/database/oracle/oracle.service';
import { IKnowledgeRetrievalRepository, KnowledgeDocumentRecord } from './knowledge-retrieval.repository.interface';

@Injectable()
export class KnowledgeRetrievalRepository implements IKnowledgeRetrievalRepository {
  private readonly logger = new Logger(KnowledgeRetrievalRepository.name);

  constructor(private readonly oracleService: OracleService) {}

  async searchDocuments(terms: string[], limit: number): Promise<KnowledgeDocumentRecord[]> {
    if (!terms.length) return [];

    const termConditions: string[] = [];
    const scoreParts: string[] = [];
    const binds: Record<string, any> = {
      limit,
    };

    terms.forEach((term, index) => {
      const key = `term${index}`;
      binds[key] = term;

      const nameMatch = `INSTR(UPPER(d.NOMBRE_ORIGINAL), UPPER(:${key})) > 0`;
      const typeMatch = `INSTR(UPPER(d.TIPO_DOCUMENTO), UPPER(:${key})) > 0`;
      const areaMatch = `INSTR(UPPER(d.AREA_PROFESIONAL), UPPER(:${key})) > 0`;
      const rolMatch = `INSTR(UPPER(d.ROL_PRINCIPAL), UPPER(:${key})) > 0`;
      const seniorityMatch = `INSTR(UPPER(d.NIVEL_SENIORITY), UPPER(:${key})) > 0`;
      const resumenMatch = `DBMS_LOB.INSTR(UPPER(d.RESUMEN_IA), UPPER(:${key})) > 0`;
      const textoMatch = `DBMS_LOB.INSTR(UPPER(d.TEXTO_EXTRAIDO), UPPER(:${key})) > 0`;
      const tecnologiasMatch = `DBMS_LOB.INSTR(UPPER(d.TECNOLOGIAS), UPPER(:${key})) > 0`;
      const skillsMatch = `DBMS_LOB.INSTR(UPPER(d.SKILLS), UPPER(:${key})) > 0`;
      const empresasMatch = `DBMS_LOB.INSTR(UPPER(d.EMPRESAS_DESTACADAS), UPPER(:${key})) > 0`;
      const universidadesMatch = `DBMS_LOB.INSTR(UPPER(d.UNIVERSIDADES), UPPER(:${key})) > 0`;
      const certificacionesMatch = `DBMS_LOB.INSTR(UPPER(d.CERTIFICACIONES), UPPER(:${key})) > 0`;
      const tagMatch = `EXISTS (SELECT 1 FROM CHARLYGPT.CG_DOCUMENTO_TAG t WHERE t.DOCUMENTO_ID = d.DOCUMENTO_ID AND INSTR(UPPER(t.TAG), UPPER(:${key})) > 0)`;

      termConditions.push(`(${nameMatch} OR ${typeMatch} OR ${areaMatch} OR ${rolMatch} OR ${seniorityMatch} OR ${resumenMatch} OR ${textoMatch} OR ${tecnologiasMatch} OR ${skillsMatch} OR ${empresasMatch} OR ${universidadesMatch} OR ${certificacionesMatch} OR ${tagMatch})`);
      scoreParts.push(`(CASE WHEN ${nameMatch} THEN 3 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${areaMatch} THEN 3 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${rolMatch} THEN 2 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${seniorityMatch} THEN 2 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${typeMatch} THEN 2 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${tecnologiasMatch} THEN 3 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${skillsMatch} THEN 2 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${resumenMatch} THEN 2 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${textoMatch} THEN 1 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${empresasMatch} THEN 1 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${universidadesMatch} THEN 1 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${certificacionesMatch} THEN 2 ELSE 0 END)`);
      scoreParts.push(`(CASE WHEN ${tagMatch} THEN 2 ELSE 0 END)`);
    });

    const whereClause = termConditions.length ? `(${termConditions.join(' OR ')})` : '1=0';
    const scoreExpression = scoreParts.length ? scoreParts.join(' + ') : '0';

    const sql = `SELECT d.DOCUMENTO_ID as "id",
                       d.NOMBRE_ORIGINAL as "nombre",
                       d.TIPO_DOCUMENTO as "tipo",
                       d.SCORE_DOCUMENTO as "score",
                       d.PERFIL_TECNICO_SCORE as "perfilTecnicoScore",
                       d.ANOS_EXPERIENCIA as "anosExperiencia",
                       (${scoreExpression}) as "relevancia"
                FROM CHARLYGPT.CG_DOCUMENTO d
                WHERE ${whereClause}
                ORDER BY "relevancia" DESC, d.PERFIL_TECNICO_SCORE DESC NULLS LAST, d.ANOS_EXPERIENCIA DESC NULLS LAST, d.DOCUMENTO_ID DESC
                FETCH FIRST :limit ROWS ONLY`;

    this.logger.log('Retrieval columns -> DOCUMENTO_ID, NOMBRE_ORIGINAL, TIPO_DOCUMENTO, SCORE_DOCUMENTO, PERFIL_TECNICO_SCORE, ANOS_EXPERIENCIA');
    this.logger.log(`SQL: ${sql}`);

    const result = await this.oracleService.execute(sql, binds);
    const records: KnowledgeDocumentRecord[] = [];

    if (result.rows) {
      for (const row of result.rows as any[]) {
        const content = await this.getDocumentContent(row.id);
        const tags = await this.getDocumentTags(row.id);

        records.push({
          id: row.id,
          nombre: row.nombre,
          tipo: row.tipo || 'Documento',
          resumen: content.resumen,
          texto: content.texto,
          score: row.score || 0,
          relevancia: row.relevancia || 0,
          tags,
          areaProfesional: content.areaProfesional,
          rolPrincipal: content.rolPrincipal,
          nivelSeniority: content.nivelSeniority,
          tecnologias: content.tecnologias,
          skills: content.skills,
          anosExperiencia: content.anosExperiencia ?? row.anosExperiencia ?? null,
          empresasDestacadas: content.empresasDestacadas,
          universidades: content.universidades,
          certificaciones: content.certificaciones,
          perfilTecnicoScore: content.perfilTecnicoScore ?? row.perfilTecnicoScore ?? null,
        });
      }
    }

    this.logger.log(`Retrieval resultados: ${records.length}`);
    return records;
  }

  async listDocumentsForComparison(usuarioId: number, limit: number): Promise<KnowledgeDocumentRecord[]> {
    const sql = `SELECT DOCUMENTO_ID as "id",
                        NOMBRE_ORIGINAL as "nombre",
                        TIPO_DOCUMENTO as "tipo",
                        SCORE_DOCUMENTO as "score",
                        PERFIL_TECNICO_SCORE as "perfilTecnicoScore",
                        ANOS_EXPERIENCIA as "anosExperiencia"
                 FROM CHARLYGPT.CG_DOCUMENTO
                 WHERE USUARIO_CARGA = :usuarioId
                 ORDER BY PERFIL_TECNICO_SCORE DESC NULLS LAST, ANOS_EXPERIENCIA DESC NULLS LAST, SCORE_DOCUMENTO DESC NULLS LAST, FECHA_CARGA DESC
                 FETCH FIRST :limit ROWS ONLY`;

    this.logger.log('Retrieval comparison columns -> DOCUMENTO_ID, NOMBRE_ORIGINAL, TIPO_DOCUMENTO, SCORE_DOCUMENTO, PERFIL_TECNICO_SCORE, ANOS_EXPERIENCIA');
    this.logger.log(`SQL: ${sql}`);

    const result = await this.oracleService.execute(sql, { usuarioId, limit });
    const records: KnowledgeDocumentRecord[] = [];

    if (result.rows) {
      for (const row of result.rows as any[]) {
        const content = await this.getDocumentContent(row.id);
        const tags = await this.getDocumentTags(row.id);

        records.push({
          id: row.id,
          nombre: row.nombre,
          tipo: row.tipo || 'Documento',
          resumen: content.resumen,
          texto: content.texto,
          score: row.score || 0,
          relevancia: row.score || 0,
          tags,
          areaProfesional: content.areaProfesional,
          rolPrincipal: content.rolPrincipal,
          nivelSeniority: content.nivelSeniority,
          tecnologias: content.tecnologias,
          skills: content.skills,
          anosExperiencia: content.anosExperiencia ?? row.anosExperiencia ?? null,
          empresasDestacadas: content.empresasDestacadas,
          universidades: content.universidades,
          certificaciones: content.certificaciones,
          perfilTecnicoScore: content.perfilTecnicoScore ?? row.perfilTecnicoScore ?? null,
        });
      }
    }

    this.logger.log(`Retrieval comparativo resultados: ${records.length}`);
    return records;
  }

  private async getDocumentContent(documentoId: number): Promise<{
    resumen: string;
    texto: string;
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
  }> {
    const sql = `SELECT RESUMEN_IA as "resumen",
                        TEXTO_EXTRAIDO as "texto",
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

    const result = await this.oracleService.execute(sql, { documentoId });
    if (result.rows && result.rows.length > 0) {
      const row = result.rows[0] as any;
      const resumen = await this.readClob(row.resumen);
      const texto = await this.readClob(row.texto);
      return {
        resumen: resumen || '',
        texto: texto || '',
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

    return { resumen: '', texto: '' };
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

  private async getDocumentTags(documentoId: number): Promise<string[]> {
    const sql = `SELECT TAG as "tag" FROM CHARLYGPT.CG_DOCUMENTO_TAG WHERE DOCUMENTO_ID = :documentoId`;
    const result = await this.oracleService.execute(sql, { documentoId });
    return result.rows ? (result.rows as any[]).map(row => row.tag).filter(Boolean) : [];
  }

  private async readClob(value: any): Promise<string> {
    if (!value) return '';
    if (typeof value === 'string') return value;
    if (typeof value.getData === 'function') {
      return value.getData();
    }
    return '';
  }
}
