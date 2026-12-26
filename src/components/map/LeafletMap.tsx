"use client";

import "leaflet/dist/leaflet.css";
import { divIcon } from "leaflet";
import { useEffect, useMemo } from "react";
import { MapContainer, Marker, TileLayer, Tooltip, useMap } from "react-leaflet";
import type { LocationMapProps } from "./LocationMap";
import { PIN_ANCHOR, PIN_HTML, PIN_SIZE } from "./pin";

// CARTO's keyless raster basemaps (rastertiles/voyager) now answer every tile with an
// "API KEY REQUIRED" placeholder, so the map uses the OpenStreetMap standard tiles, warmed to the palette.
const TILES = "https://tile.openstreetmap.org/{z}/{x}/{y}.png";
const ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors';

/** Keep Leaflet's size in sync with its (responsive) container. */
function AutoResize() {
  const map = useMap();
  useEffect(() => {
    const observer = new ResizeObserver(() => map.invalidateSize());
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map]);
  return null;
}

/** Client-only Leaflet map (loaded through `next/dynamic` with `ssr: false`). */
export default function LeafletMap({ lat, lng, label, zoom = 16 }: Omit<LocationMapProps, "className">) {
  const icon = useMemo(
    () => divIcon({ html: PIN_HTML, className: "", iconSize: PIN_SIZE, iconAnchor: PIN_ANCHOR, tooltipAnchor: [0, -62] }),
    [],
  );
  // Touch screens: one finger keeps scrolling the page, two fingers pinch and pan the map.
  const touch = useMemo(() => window.matchMedia("(pointer: coarse)").matches, []);

  return (
    <MapContainer
      center={[lat, lng]}
      zoom={zoom}
      scrollWheelZoom={false}
      dragging={!touch}
      className="absolute inset-0 size-full"
    >
      <TileLayer
        url={TILES}
        attribution={ATTRIBUTION}
        maxZoom={19}
        className="contrast-[.96] saturate-[.7] sepia-[.18]"
      />
      <Marker position={[lat, lng]} icon={icon} title={label} alt={label} keyboard={false}>
        <Tooltip
          permanent
          direction="top"
          className="rounded-full! border-0! bg-ink! px-3! py-1.5! text-xs! font-bold! text-cream! shadow-soft! before:border-t-ink!"
        >
          <span dir="auto">{label}</span>
        </Tooltip>
      </Marker>
      <AutoResize />
    </MapContainer>
  );
}
