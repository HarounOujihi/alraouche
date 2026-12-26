import { PIN_HTML } from "./pin";

/** Placeholder painted while Leaflet and the tiles load: sand ground, faint street grid, the pin. */
export function MapSkeleton() {
  return (
    <div className="absolute inset-0 flex items-center justify-center bg-sand" aria-hidden>
      <div className="absolute inset-0 bg-[linear-gradient(rgb(58_36_38/0.05)_1px,transparent_1px),linear-gradient(90deg,rgb(58_36_38/0.05)_1px,transparent_1px)] bg-[size:36px_36px]" />
      <div className="absolute inset-0 animate-pulse bg-gradient-to-br from-transparent via-paper/40 to-transparent" />
      <div className="relative -translate-y-[29px]" dangerouslySetInnerHTML={{ __html: PIN_HTML }} />
    </div>
  );
}
