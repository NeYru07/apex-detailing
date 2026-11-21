import { Navigation } from "lucide-react";
import { SITE } from "@/lib/site";

export function MapEmbed() {
  const { lat, lon } = SITE.geo;
  const d = 0.004;
  const query = new URLSearchParams({
    bbox: [lon - d * 1.6, lat - d, lon + d * 1.6, lat + d].join(","),
    layer: "mapnik",
    marker: `${lat},${lon}`,
  });
  const routeHref = `https://yandex.ru/maps/?pt=${lon},${lat}&z=16&l=map`;

  return (
    <div className="glass relative h-full min-h-[360px] overflow-hidden rounded-3xl">
      <iframe
        title={`Карта проезда: ${SITE.address.city}, ${SITE.address.street}`}
        src={`https://www.openstreetmap.org/export/embed.html?${query}`}
        loading="lazy"
        referrerPolicy="no-referrer"
        className="absolute inset-0 size-full border-0 [filter:invert(92%)_hue-rotate(180deg)_brightness(0.9)_contrast(0.95)]"
      />
      <a
        href={routeHref}
        target="_blank"
        rel="noopener noreferrer"
        className="glass absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm transition hover:bg-white/10"
      >
        <Navigation className="size-4 text-accent" />
        Построить маршрут
      </a>
    </div>
  );
}
