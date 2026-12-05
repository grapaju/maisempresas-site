/**
 * Variáveis de ambiente que diferenciam homologação e produção, sem editar páginas.
 *
 * - SITE_ENV=staging: `noindex` em todas as páginas, `X-Robots-Tag` e `Disallow: /` no robots.txt.
 * - CANONICAL_ORIGIN=https://dominio-final: força o domínio em canonical, og:url, sitemap.xml e robots.txt
 *   (e liga o 301 de LEGACY_HOSTS). Vazio = usa o domínio da requisição.
 */
export const isStaging = (): boolean => (process.env.SITE_ENV ?? '').trim().toLowerCase() === 'staging';

export const canonicalOrigin = (): string => (process.env.CANONICAL_ORIGIN ?? '').trim().replace(/\/$/, '');
