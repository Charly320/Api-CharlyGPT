import { Injectable, Logger, Inject, HttpException, HttpStatus } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { IDocumentRepository } from '../repository/document.repository.interface';
import { FilesystemService } from '../filesystem/filesystem.service';
import { PdfParserService } from '../parser/pdf-parser.service';
import { OllamaClientService } from '../../shared-ai/service/ollama-client.service';
import { KNOWLEDGE_BASE_SYSTEM_PROMPT } from '../prompts/knowledge-base-system-prompt';
import * as crypto from 'crypto';

@Injectable()
export class KnowledgeBaseService {
  private readonly logger = new Logger(KnowledgeBaseService.name);

  constructor(
    @Inject('IDocumentRepository')
    private readonly documentRepository: IDocumentRepository,
    private readonly filesystemService: FilesystemService,
    private readonly pdfParserService: PdfParserService,
    private readonly ollamaClient: OllamaClientService,
    private readonly configService: ConfigService,
  ) {}

  async uploadAndAnalyze(file: Express.Multer.File, usuarioId: number): Promise<any> {
    try {
      this.logger.log(`Iniciando carga de documento: ${file.originalname}`);

      // 1. Guardar en Filesystem
      const { nombreArchivo, ruta, ext } = await this.filesystemService.saveFile(file);

      // 2. Registrar en Oracle (Metadata inicial)
      const fileHash = crypto.createHash('sha256').update(file.buffer).digest('hex');
      const registerResult = await this.documentRepository.crearDocumento({
        nombreArchivo,
        nombreOriginal: file.originalname,
        extension: ext,
        mimeType: file.mimetype,
        tamanoBytes: file.size,
        rutaArchivo: ruta,
        hashArchivo: fileHash,
        usuarioCarga: usuarioId,
      });

      if (registerResult.O_CODIGO !== 0) {
        throw new Error(registerResult.O_MENSAJE);
      }

      const documentoId = registerResult.O_DOCUMENTO_ID;

      // 3. Extraer texto
      const textoExtraido = await this.pdfParserService.extractText(file.buffer);

      // 4. Análisis IA automático
      const analysisResult = await this.performInitialAiAnalysis(textoExtraido);
      const modeloIa = this.configService.get<string>('OLLAMA_MODEL', 'mistral');

      // 5. Actualizar Oracle con análisis
      await this.documentRepository.actualizarAnalisis({
        documentoId,
        textoExtraido,
        resumen: analysisResult.resumen,
        score: analysisResult.score,
        tipo: analysisResult.tipo,
        categoriaDocumento: analysisResult.categoriaDocumento,
        modeloIa,
        areaProfesional: analysisResult.areaProfesional,
        rolPrincipal: analysisResult.rolPrincipal,
        nivelSeniority: analysisResult.nivelSeniority,
        tecnologias: analysisResult.tecnologias,
        skills: analysisResult.skills,
        anosExperiencia: analysisResult.anosExperiencia,
        empresasDestacadas: analysisResult.empresasDestacadas,
        universidades: analysisResult.universidades,
        certificaciones: analysisResult.certificaciones,
        perfilTecnicoScore: analysisResult.perfilTecnicoScore,
      });

      // 6. Registrar Tags
      for (const tag of analysisResult.tags) {
        await this.documentRepository.registrarTag(documentoId, tag);
      }

      this.logger.log(`Documento ${documentoId} procesado exitosamente`);

      return {
        id: documentoId,
        nombre: file.originalname,
        tipo: analysisResult.tipo,
        score: analysisResult.score,
        tags: analysisResult.tags,
      };

    } catch (error) {
      this.logger.error('Error en uploadAndAnalyze', error);
      throw new HttpException(
        error.message || 'Error al procesar el documento en la Base de Conocimiento',
        HttpStatus.INTERNAL_SERVER_ERROR,
      );
    }
  }

  private async performInitialAiAnalysis(text: string): Promise<any> {
    const prompt = `Analiza el siguiente texto extraído de un documento y genera un análisis estructurado en formato JSON.

Texto del documento:
---
${text.substring(0, 12000)}
---

Responde ÚNICAMENTE con un objeto JSON válido con la siguiente estructura:
{
  "categoriaDocumento": "Categoria del documento",
  "tipo": "Tipo de documento",
  "resumen": "Resumen ejecutivo del documento",
  "score": 8.5,
  "tags": ["tag1", "tag2"],
  "areaProfesional": "INFORMATICA",
  "rolPrincipal": "TECHNICAL LEAD",
  "nivelSeniority": "SENIOR",
  "tecnologias": ["Angular", "NestJS", "Oracle"],
  "skills": ["Arquitectura", "APIs", "Liderazgo Tecnico"],
  "anosExperiencia": 8,
  "empresasDestacadas": ["Empresa1", "Empresa2"],
  "universidades": ["Universidad1"],
  "certificaciones": ["Cert1"],
  "perfilTecnicoScore": 95
}

REGLAS OBLIGATORIAS:
- Responde solo JSON valido.
- No uses comentarios.
- No uses markdown ni bloques de codigo.
- No agregues texto fuera del JSON.`;

    const model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
    const aiResponse = await this.ollamaClient.generate(
      `${KNOWLEDGE_BASE_SYSTEM_PROMPT}\n\n${prompt}`,
      model,
    );

    try {
      return this.normalizeAnalysisResult(this.safeParseJson(aiResponse));
    } catch (e) {
      this.logger.error('Error parseando respuesta de IA', aiResponse);
      return {
        tipo: 'Documento',
        categoriaDocumento: null,
        resumen: 'Análisis automatizado fallido, pero el documento fue indexado.',
        score: 0,
        tags: ['error-analisis'],
        areaProfesional: null,
        rolPrincipal: null,
        nivelSeniority: null,
        tecnologias: [],
        skills: [],
        anosExperiencia: null,
        empresasDestacadas: [],
        universidades: [],
        certificaciones: [],
        perfilTecnicoScore: null,
      };
    }
  }

  private safeParseJson(raw: string): any {
    try {
      return JSON.parse(raw);
    } catch {
      const cleaned = raw
        .replace(/```[\s\S]*?```/g, (match) => match.replace(/```/g, ''))
        .replace(/^\s*\/\/.*$/gm, '')
        .replace(/\n\s*\/\/.*$/g, '')
        .replace(/\r/g, '')
        .trim();

      const jsonMatch = cleaned.match(/\{[\s\S]*\}/);
      if (!jsonMatch) {
        throw new Error('No se encontró JSON válido en la respuesta de la IA');
      }

      const withoutComments = jsonMatch[0].replace(/\/\/.*$/gm, '');
      return JSON.parse(withoutComments);
    }
  }

  private normalizeAnalysisResult(raw: any) {
    return {
      tipo: raw?.tipo ?? 'Documento',
      categoriaDocumento: raw?.categoriaDocumento ?? null,
      resumen: raw?.resumen ?? '',
      score: Number.isFinite(raw?.score) ? raw.score : 0,
      tags: this.normalizeList(raw?.tags),
      areaProfesional: raw?.areaProfesional ?? null,
      rolPrincipal: raw?.rolPrincipal ?? null,
      nivelSeniority: raw?.nivelSeniority ?? null,
      tecnologias: this.normalizeList(raw?.tecnologias),
      skills: this.normalizeList(raw?.skills),
      anosExperiencia: Number.isFinite(raw?.anosExperiencia) ? raw.anosExperiencia : null,
      empresasDestacadas: this.normalizeList(raw?.empresasDestacadas),
      universidades: this.normalizeList(raw?.universidades),
      certificaciones: this.normalizeList(raw?.certificaciones),
      perfilTecnicoScore: Number.isFinite(raw?.perfilTecnicoScore) ? raw.perfilTecnicoScore : null,
    };
  }

  private normalizeList(value: any): string[] {
    if (!value) return [];
    if (Array.isArray(value)) {
      return value.map(item => String(item).trim()).filter(Boolean);
    }
    return String(value)
      .split(/[,;\n]/)
      .map(item => item.trim())
      .filter(Boolean);
  }

  async listDocuments(usuarioId: number): Promise<any[]> {
    return this.documentRepository.listDocumentos(usuarioId);
  }

  async getDocumentDetail(documentoId: number): Promise<any> {
    const doc = await this.documentRepository.getDocumentoDetail(documentoId);
    if (!doc) {
      throw new HttpException('Documento no encontrado', HttpStatus.NOT_FOUND);
    }
    return doc;
  }

  async askAboutDocument(documentoId: number, question: string): Promise<string> {
    const doc = await this.documentRepository.getDocumentoDetail(documentoId);
    if (!doc) {
      throw new HttpException('Documento no encontrado', HttpStatus.NOT_FOUND);
    }

    const prompt = `Basándote en el contenido del documento "${doc.nombre}", responde la siguiente pregunta:

Pregunta del usuario: ${question}

Contenido del documento:
---
${doc.texto}
---`;

    const model = this.configService.get<string>('OLLAMA_MODEL', 'mistral');
    return this.ollamaClient.generate(
      `${KNOWLEDGE_BASE_SYSTEM_PROMPT}\n\n${prompt}`,
      model,
    );
  }
}
