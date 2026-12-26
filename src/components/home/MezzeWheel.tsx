"use client";

import { Dices } from "lucide-react";
import { useRef, useState } from "react";
import { Emblem } from "@/components/brand/Emblem";
import { ProductCard } from "@/components/menu/ProductCard";
import type { HomeMessages } from "@/i18n/messages/home";
import type { MenuArticle } from "@/lib/data/types";

const COLORS = ["#3a2426", "#b08a4a", "#5e4547", "#d9bf88", "#2f5d46", "#efe4d1", "#b23a2f", "#e3d3b8"];
const LIGHT: Record<string, true> = { "#d9bf88": true, "#efe4d1": true, "#e3d3b8": true };
const R = 160;

/** Point on the wheel, 0° = top, clockwise. */
function polar(angleDeg: number, radius: number) {
  const a = ((angleDeg - 90) * Math.PI) / 180;
  return [R + radius * Math.cos(a), R + radius * Math.sin(a)] as const;
}

export function MezzeWheel({ dishes, t }: { dishes: MenuArticle[]; t: HomeMessages["wheel"] }) {
  const seg = 360 / dishes.length;
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [picked, setPicked] = useState<MenuArticle | null>(null);
  const pending = useRef<number | null>(null);

  const spin = () => {
    if (spinning) return;
    const i = Math.floor(Math.random() * dishes.length);
    const target = (360 - (i + 0.5) * seg + 360) % 360;
    const current = ((rotation % 360) + 360) % 360;
    pending.current = i;
    setPicked(null);
    setSpinning(true);
    setRotation(rotation + 360 * 5 + ((target - current + 360) % 360));
  };

  const onDone = () => {
    if (pending.current == null) return;
    setPicked(dishes[pending.current]);
    pending.current = null;
    setSpinning(false);
    navigator.vibrate?.([10, 40, 10]);
  };

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)] lg:gap-16">
      <div className="relative mx-auto w-full max-w-[22rem] sm:max-w-[26rem]">
        {/* pointer */}
        <div className="absolute inset-x-0 -top-3 z-10 mx-auto w-fit">
          <div className="size-0 border-x-[14px] border-t-[22px] border-x-transparent border-t-gold drop-shadow" />
        </div>
        <div className="rounded-full bg-white p-3 shadow-lift">
          <svg
            viewBox={`0 0 ${R * 2} ${R * 2}`}
            className="block w-full"
            style={{
              transform: `rotate(${rotation}deg)`,
              transition: spinning ? "transform 4.2s cubic-bezier(0.17, 0.67, 0.12, 1)" : "none",
            }}
            onTransitionEnd={onDone}
            role="img"
            aria-label={t.title}
          >
            {dishes.map((d, i) => {
              const [x1, y1] = polar(i * seg, R);
              const [x2, y2] = polar((i + 1) * seg, R);
              const mid = (i + 0.5) * seg;
              const [tx, ty] = polar(mid, R * 0.6);
              const color = COLORS[i % COLORS.length];
              const label = d.name.length > 16 ? `${d.name.slice(0, 15)}…` : d.name;
              return (
                <g key={d.id}>
                  <path d={`M${R},${R} L${x1},${y1} A${R},${R} 0 0 1 ${x2},${y2} Z`} fill={color} />
                  <text
                    x={tx}
                    y={ty}
                    transform={`rotate(${mid - 90} ${tx} ${ty})`}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fontSize="12.5"
                    fontWeight="700"
                    fill={LIGHT[color] ? "#3a2426" : "#f7f0e3"}
                    style={{ fontFamily: "var(--font-sans)" }}
                  >
                    {label}
                  </text>
                </g>
              );
            })}
            <circle cx={R} cy={R} r={R - 1} fill="none" stroke="#fff" strokeWidth="2" opacity="0.5" />
          </svg>
        </div>
        <button
          type="button"
          onClick={spin}
          disabled={spinning}
          aria-label={t.spin}
          className="absolute inset-0 m-auto grid size-20 place-items-center rounded-full bg-paper text-ink shadow-lift ring-4 ring-white transition-transform active:scale-95 disabled:opacity-100"
        >
          <Emblem className="h-12" />
        </button>
      </div>

      <div className="text-center lg:text-start">
        <p className="eyebrow mb-3">{t.eyebrow}</p>
        <h2 className="heading-lg text-balance">{t.title}</h2>
        <p className="mx-auto mt-3 max-w-md text-ink-soft sm:text-lg lg:mx-0">{t.text}</p>
        <button type="button" onClick={spin} disabled={spinning} className="btn btn-gold mt-6 h-13 px-7 text-base">
          <Dices className={`size-5 ${spinning ? "animate-spin" : ""}`} aria-hidden />
          {spinning ? t.spinning : picked ? t.again : t.spin}
        </button>
        <div className="mx-auto mt-6 min-h-[9.5rem] max-w-md text-start lg:mx-0" aria-live="polite">
          {picked && (
            <div className="animate-rise">
              <p className="mb-2 text-sm font-bold text-gold-deep">{t.result}</p>
              <ProductCard article={picked} />
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
