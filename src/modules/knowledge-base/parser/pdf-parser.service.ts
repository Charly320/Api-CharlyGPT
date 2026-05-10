import { Injectable, Logger, HttpException, HttpStatus } from '@nestjs/common';

@Injectable()
export class PdfParserService {
  private readonly logger = new Logger(PdfParserService.name);

  async extractText(buffer: Buffer): Promise<string> {
    let extractedText = '';
    try {
      // Importación dinámica de pdfjs-dist para entorno nodenext/esm
      const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
      
      const loadingTask = pdfjsLib.getDocument({
        data: new Uint8Array(buffer),
        useSystemFonts: true,
        disableFontFace: true
      });

      const pdf = await loadingTask.promise;
      this.logger.debug(`PDF cargado: ${pdf.numPages} páginas`);

      for (let i = 1; i <= pdf.numPages; i++) {
        const page = await pdf.getPage(i);
        const textContent = await page.getTextContent();
        
        const pageText = textContent.items
          .map((item: any) => item.str)
          .join(' ');
          
        extractedText += pageText + '\n';
      }

    } catch (parseErr) {
      this.logger.error('Error al extraer texto con pdfjs-dist', parseErr);
      throw new HttpException(`Error al procesar el PDF: ${parseErr.message}`, HttpStatus.INTERNAL_SERVER_ERROR);
    }

    if (!extractedText || extractedText.trim().length === 0) {
      throw new HttpException(
        'El PDF no contiene texto extraíble o está vacío.',
        HttpStatus.BAD_REQUEST,
      );
    }

    return extractedText;
  }
}
