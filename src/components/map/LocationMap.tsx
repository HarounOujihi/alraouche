"use client";

import dynamic from "next/dynamic";
import { useEffect, useRef, useState } from "react";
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
 * Restaurant map (Leaflet + OpenStreetMap tiles), rendered on the client only.
 * Leaflet and its tiles load when the map nears the viewport, keeping them off
 * the critical path. Size it through `className` (e.g. `h-80 lg:h-full`).
 * The map itself stays LTR in RTL pages.
 */
export function LocationMap({ className = "", ...props }: LocationMapProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: "300px 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div
      ref={ref}
      role="region"
      aria-label={props.label}
      dir="ltr"
      className={`relative isolate overflow-hidden rounded-3xl bg-sand ${className}`}
    >
      {visible ? <LeafletMap {...props} /> : <MapSkeleton />}
    </div>
  );
}
