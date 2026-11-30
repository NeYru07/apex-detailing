import { SITE } from "@/lib/site";

export function JsonLd() {
  if (SITE.demo.enabled) return null; // у демо вымышленные данные: не отдаём их поисковикам

  const data = {
    "@context": "https://schema.org",
    "@type": "AutomotiveBusiness",
    name: SITE.name,
    url: SITE.url,
    telephone: SITE.phone.display,
    email: SITE.email,
    address: {
      "@type": "PostalAddress",
      streetAddress: SITE.address.street,
      addressLocality: SITE.address.city,
      addressCountry: "RU",
    },
    geo: {
      "@type": "GeoCoordinates",
      latitude: SITE.geo.lat,
      longitude: SITE.geo.lon,
    },
  };

  return (
    <script
      type="application/ld+json"
      // экранируем "<": данные не смогут закрыть тег <script>
      dangerouslySetInnerHTML={{
        __html: JSON.stringify(data).replace(/</g, "\\u003c"),
      }}
    />
  );
}
