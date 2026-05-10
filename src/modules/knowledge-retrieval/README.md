# Knowledge Retrieval Module

Este modulo agrega una capa inicial de recuperacion documental (RAG) sobre los documentos indexados en Oracle.

## Endpoints

- `POST /api/knowledge-retrieval/ask`

Body:
```json
{
  "question": "¿Quien es Manuel Zapata?"
}
```

Respuesta:
```json
{
  "answer": "...",
  "sources": [
    {
      "id": 1,
      "nombre": "CV Manuel Zapata",
      "tipo": "CV",
      "score": 6,
      "fragmento": "...",
      "tags": ["cv", "manuel"]
    }
  ]
}
```

## Intent Detection

El modulo detecta intenciones para ajustar la estrategia de retrieval:

- `ENTITY_SEARCH`: busqueda literal por terminos.
- `PROFILE_COMPARISON`: compara perfiles usando metadata semantica.
- `TECH_SEARCH`: busca perfiles por tecnologias/skills/area.
- `EXPERIENCE_SEARCH`: prioriza perfiles con mayor experiencia.
- `LEADERSHIP_SEARCH`: prioriza liderazgo segun rol y skills.
- `DOCUMENT_ANALYSIS`: responde con detalle usando el contexto disponible.
- `GENERAL_RAG`: fallback.

En comparaciones se priorizan documentos por `PERFIL_TECNICO_SCORE`, `ANOS_EXPERIENCIA` y `SCORE_DOCUMENTO`, y se limita el contexto a resumen/tags/metadata.

## Metadata Semantica

Se utiliza metadata estructurada de `CG_DOCUMENTO` (area profesional, rol principal, seniority, tecnologias, skills, experiencia y score tecnico) para enriquecer el contexto y mejorar el razonamiento.

- La busqueda actual es textual (LIKE/INSTR) y esta preparada para evolucionar a Oracle Text.
- La IA solo recibe fragmentos relevantes, no el PDF completo.
