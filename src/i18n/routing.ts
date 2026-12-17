import { defineRouting } from "next-intl/routing";

export const routing = defineRouting({
  locales: ["en", "de", "ru"],
  defaultLocale: "en",
  // No `Link: rel="alternate"` response header. Its x-default points at the
  // unprefixed URL (e.g. /about), which 307-redirects by Accept-Language, so it
  // contradicted the <link hreflang> tags and sitemap (x-default = /en/...) and
  // handed Google a redirecting URL for every page. hreflang comes from
  // buildAlternates() in page metadata and the sitemap instead.
  alternateLinks: false,
});
