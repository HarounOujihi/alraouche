/**
 * Stylized eastern-Mediterranean map (equirectangular, 5°E–38°E × 30°N–40°N)
 * with a dashed route between Sousse and Beirut. Coastlines are deliberately simplified.
 */
type LonLat = [number, number];

const W = 1000;
const H = 440;
const x = (lon: number) => ((lon - 5) / 33) * W;
const y = (lat: number) => ((40 - lat) / 10) * H;
const toPath = (points: LonLat[]) =>
  `M${points.map(([lon, lat]) => `${x(lon).toFixed(1)},${y(lat).toFixed(1)}`).join("L")}Z`;

/** Anatolia, the Levant and North Africa as one landmass wrapping the sea. */
const SOUTH_AND_EAST: LonLat[] = [
  [38, 40], [26.2, 40], [26.1, 39.5], [26.8, 38.9], [26.4, 38.4], [27.2, 37.9], [27.3, 37], [28, 36.7],
  [29.1, 36.6], [30.5, 36.3], [30.7, 36.88], [31.5, 36.75], [32.6, 36.1], [33.6, 36.2], [34.64, 36.8],
  [35.5, 36.6], [36.2, 36.6], [35.9, 35.9], [35.78, 35.52], [35.95, 34.9], [35.84, 34.43], [35.48, 33.9],
  [35.2, 33.27], [34.99, 32.8], [34.77, 32.08], [34.4, 31.5], [32.3, 31.26], [31.5, 31.55], [29.9, 31.2],
  [25.2, 31.6], [23.97, 32.08], [23, 32.7], [21.6, 32.9], [20.07, 32.1], [19.6, 30.4], [18, 30.6],
  [15.6, 31.5], [15.1, 32.4], [13.18, 32.9], [11.5, 33.1], [10.1, 33.9], [10.76, 34.74], [11.06, 35.5],
  [10.64, 35.83], [10.5, 36.4], [11.05, 37.08], [9.87, 37.27], [8.6, 36.9], [5, 36.8], [5, 30], [38, 30],
];

const ISLANDS_AND_EUROPE: LonLat[][] = [
  // Sardinia
  [[8.4, 39], [9, 39], [9.6, 39.2], [9.8, 40], [8.2, 40], [8.5, 39.6]],
  // Sicily
  [[12.4, 38.1], [13.3, 38.2], [15.1, 38.27], [15.65, 38.25], [15.1, 37.3], [15.3, 37], [15.1, 36.66], [14.3, 36.8], [12.9, 37.6], [12.4, 37.8]],
  // Southern Italy
  [[15, 40], [15.7, 39.85], [16.05, 39.1], [15.65, 38.25], [15.9, 37.95], [16.6, 38.4], [17.15, 39], [17.1, 39.4], [16.55, 39.7], [16.7, 40], [17.8, 40], [18.35, 39.85], [18.5, 40]],
  // Greece
  [[19.4, 40], [20, 39.7], [20.7, 39], [21.1, 38.4], [21.6, 38.15], [21.1, 37.8], [21.7, 36.8], [22.4, 36.4], [22.8, 36.7], [23.2, 36.45], [22.8, 37.4], [23.2, 37.6], [23.5, 38], [24, 38.2], [23, 38.9], [22.9, 39.4], [23.3, 39.9], [23.6, 40]],
  // Crete
  [[23.5, 35.5], [24.3, 35.35], [25.4, 35.3], [26.3, 35.25], [26.1, 35], [24.7, 34.95], [23.5, 35.25]],
  // Cyprus
  [[32.3, 34.9], [32.9, 34.6], [33.7, 34.95], [34.1, 34.95], [34.6, 35.7], [33.9, 35.25], [33, 35.35], [32.3, 35.1]],
];

const SOUSSE = { x: x(10.6046), y: y(35.8304) };
const BEIRUT = { x: x(35.4708), y: y(33.8938) };
const CTRL = { x: (SOUSSE.x + BEIRUT.x) / 2, y: Math.min(SOUSSE.y, BEIRUT.y) - 70 };
/** Point at t = 0.5 on the quadratic route, for the distance pill. */
const MID = { x: (SOUSSE.x + 2 * CTRL.x + BEIRUT.x) / 4, y: (SOUSSE.y + 2 * CTRL.y + BEIRUT.y) / 4 };

export function MediterraneanRoute({
  labels,
}: {
  labels: { title: string; beirut: string; sousse: string; sea: string; distance: string };
}) {
  return (
    <svg
      viewBox={`0 0 ${W} ${H}`}
      role="img"
      aria-label={labels.title}
      className="h-auto w-full"
      direction="ltr"
    >
      <defs>
        <pattern id="med-waves" width="44" height="22" patternUnits="userSpaceOnUse">
          <path d="M0 11q11-7 22 0t22 0" fill="none" className="stroke-gold/20" strokeWidth="1.5" />
        </pattern>
      </defs>
      <style>{`@keyframes med-route{to{stroke-dashoffset:-36}}.med-route{animation:med-route 1.8s linear infinite}`}</style>

      <rect width={W} height={H} className="fill-cream" />
      <rect width={W} height={H} fill="url(#med-waves)" />
      <g className="fill-sand-deep stroke-gold/40" strokeWidth="1.5" strokeLinejoin="round">
        <path d={toPath(SOUTH_AND_EAST)} />
        {ISLANDS_AND_EUROPE.map((shape, i) => (
          <path key={i} d={toPath(shape)} />
        ))}
      </g>

      <text
        x={W * 0.47}
        y={y(34.2)}
        textAnchor="middle"
        className="fill-ink-muted font-display tracking-wider italic rtl:tracking-normal rtl:not-italic"
        fontSize="30"
      >
        {labels.sea}
      </text>

      <path
        d={`M${SOUSSE.x},${SOUSSE.y} Q${CTRL.x},${CTRL.y} ${BEIRUT.x},${BEIRUT.y}`}
        fill="none"
        className="med-route stroke-ink"
        strokeWidth="3.5"
        strokeLinecap="round"
        strokeDasharray="0.1 12"
      />

      <g transform={`translate(${MID.x} ${MID.y})`}>
        <rect x="-82" y="-22" width="164" height="44" rx="22" className="fill-ink" />
        <text textAnchor="middle" dominantBaseline="central" className="fill-cream font-sans font-bold" fontSize="22">
          {labels.distance}
        </text>
      </g>

      {[
        { ...SOUSSE, label: labels.sousse, anchor: "start" as const, dx: 22, dy: 52 },
        { ...BEIRUT, label: labels.beirut, anchor: "end" as const, dx: -24, dy: 10 },
      ].map((p) => (
        <g key={p.label}>
          <circle cx={p.x} cy={p.y} r="20" className="fill-gold/25" />
          <circle cx={p.x} cy={p.y} r="9" className="fill-ink stroke-white" strokeWidth="3.5" />
          <text
            x={p.x + p.dx}
            y={p.y + p.dy}
            textAnchor={p.anchor}
            className="fill-ink font-display font-semibold"
            fontSize="34"
          >
            {p.label}
          </text>
        </g>
      ))}
    </svg>
  );
}
