export const SITE_URL = "https://reptilhabitat.net";
export const SITE_NAME = "ReptilHabitat";
export const SITE_TAGLINE = "Guías técnicas de terrarios, equipamiento UVB, clima y cuidados por especie";
export const SITE_LOCALE = "es_ES";
export const SITE_LANG = "es";

export const ADSENSE_CLIENT = "ca-pub-1070738569472471";
export const ADSENSE_IN_ARTICLE_SLOT = "5970091293";

export const LEGAL_OWNER = "CARLOS EDEN LINGAN BORJA";
export const LEGAL_LOCATION = "Lima, Perú";
export const LEGAL_EMAIL = "info@charlielingan.com";
export const AUTHOR_NAME = "Carlos Eden Lingan Borja";
export const AUTHOR_ROLE = "Director Editorial · Especialista en Hábitats y Terrariofilia";

export const PER_PAGE = 30;
export const ISR_REVALIDATE_SECONDS = 86400;

export function absoluteUrl(pathname: string): string {
  if (!pathname) return `${SITE_URL}/`;
  if (/^https?:\/\//i.test(pathname)) return pathname;
  const clean = pathname.startsWith("/") ? pathname : `/${pathname}`;
  return `${SITE_URL}${clean}`;
}
