import { site, socials } from "./site";

export const SITE_URL = "https://oxsnow.vercel.app";

export function absoluteUrl(path = "/") {
  return new URL(path, SITE_URL).toString();
}

export const organizationJsonLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": `${SITE_URL}/#organization`,
  name: site.name,
  url: SITE_URL,
  logo: absoluteUrl(site.logo),
  email: site.email,
  telephone: site.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: "Maseru",
    addressCountry: "LS",
  },
  sameAs: socials.map((social) => social.href),
};
