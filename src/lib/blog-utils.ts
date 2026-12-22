export interface TocHeading {
  id: string;
  text: string;
  level: 2 | 3;
}

/**
 * Elimina etiquetas HTML y decodifica entidades comunes para obtener texto limpio.
 */
export function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/&quot;/gi, '"')
    .replace(/&#39;/gi, "'")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * Genera un extracto de texto plano sin etiquetas HTML cortadas.
 */
export function createPlainExcerpt(
  excerpt: string | null | undefined,
  content: string,
  maxLength = 165
): string {
  const source = stripHtml(excerpt && excerpt.trim() ? excerpt : content);
  if (source.length <= maxLength) return source;
  const sliced = source.slice(0, maxLength);
  const lastSpace = sliced.lastIndexOf(" ");
  return `${(lastSpace > 80 ? sliced.slice(0, lastSpace) : sliced).trim()}...`;
}

/**
 * Calcula tiempo estimado de lectura en minutos a partir del texto limpio.
 */
export function calculateReadingTime(htmlOrText: string): number {
  const plain = stripHtml(htmlOrText);
  if (!plain) return 1;
  const words = plain.split(/\s+/).filter(Boolean).length;
  return Math.max(1, Math.ceil(words / 200));
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-")
    .slice(0, 64);
}

/**
 * Inyecta IDs estables en <h2> y <h3> del HTML del artículo y devuelve la tabla de contenidos.
 */
export function processArticleHtml(html: string): {
  html: string;
  headings: TocHeading[];
} {
  if (!html) return { html: "", headings: [] };

  const headings: TocHeading[] = [];
  const usedIds = new Map<string, number>();

  const processedHtml = html.replace(
    /<h([23])([^>]*)>([\s\S]*?)<\/h\1>/gi,
    (match, levelStr: string, rawAttrs: string, innerHtml: string) => {
      const text = stripHtml(innerHtml);
      if (!text) return match;

      const level = Number(levelStr) as 2 | 3;
      const existingIdMatch = rawAttrs.match(/\sid=["']([^"']+)["']/i);
      let id = existingIdMatch?.[1] || slugifyHeading(text) || `seccion-${headings.length + 1}`;

      const count = usedIds.get(id) ?? 0;
      usedIds.set(id, count + 1);
      if (count > 0) {
        id = `${id}-${count + 1}`;
      }

      headings.push({ id, text, level });

      if (existingIdMatch) {
        return `<h${level}${rawAttrs}>${innerHtml}</h${level}>`;
      }
      return `<h${level}${rawAttrs} id="${id}">${innerHtml}</h${level}>`;
    }
  );

  return { html: processedHtml, headings };
}
