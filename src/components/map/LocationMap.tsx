"use client";

import dynamic from "next/dynamic";
import { MapSkeleton } from "./MapSkeleton";

export interface LocationMapProps {
  lat: number;
  lng: number;
  label: string;
  className?: string;
  zoom?: number;
}

const LeafletMap = dynamic(() => import("./LeafletMap"), { ssr: false, loading: () => <MapSkeleton /> });

/**
 * Restaurant map (Leaflet + CARTO Voyager tiles), rendered on the client only.
 * Size it through `className` (e.g. `h-80 lg:h-full`). The map itself stays LTR in RTL pages.
 */
export function LocationMap({ className = "", ...props }: LocationMapProps) {
  return (
    <div
      role="region"
      aria-label={props.label}
      dir="ltr"
      className={`relative isolate overflow-hidden rounded-3xl bg-sand ${className}`}
    >
      <LeafletMap {...props} />
    </div>
  );
}
