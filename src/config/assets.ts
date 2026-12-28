/**
 * Base URL for external individual Math clean A4 PDFs (e.g. Cloudflare R2).
 * Resolves to `<VITE_MATH_PDF_BASE_URL>/<year>/<filename>.pdf`.
 */
export const MATH_PDF_BASE_URL = (
  import.meta.env.VITE_MATH_PDF_BASE_URL ||
  import.meta.env.VITE_MATH_ASSET_BASE_URL ||
  ''
).replace(/\/+$/, '');

export const MATH_RELEASE_BASE_URL = (
  import.meta.env.VITE_MATH_RELEASE_BASE_URL ||
  'https://github.com/ronnyflxharoun2009-prog/Bac-Math-l-me/releases/download/math-clean-2008-2026'
).replace(/\/+$/, '');

/**
 * Resolves an individual clean A4 PDF URL against `MATH_PDF_BASE_URL`,
 * stripping any placeholder origin from manifest URLs.
 */
export function resolveCleanPdfUrl(
  manifestUrl?: string | null,
  cleanFile?: string | null,
  year?: number
): string | null {
  const file =
    cleanFile?.trim() ||
    manifestUrl?.trim().split('/').pop()?.split('?')[0] ||
    '';
  if (!file) return null;

  if (MATH_PDF_BASE_URL) {
    return year && year > 0
      ? `${MATH_PDF_BASE_URL}/${year}/${file}`
      : `${MATH_PDF_BASE_URL}/${file}`;
  }

  return `./data/math/pdfs/clean/${file}`;
}

/**
 * Resolves the yearly GitHub Release ZIP bundle URL (`math-<YYYY>-clean.zip`).
 */
export function resolveYearBundleUrl(year: number): string | null {
  if (!year || year <= 0) return null;
  return `${MATH_RELEASE_BASE_URL}/math-${year}-clean.zip`;
}
