import type { ReactNode } from "react";

export function SectionHeading({
  eyebrow,
  title,
  text,
  action,
  align = "start",
  className = "",
}: {
  eyebrow?: string;
  title: ReactNode;
  text?: string;
  action?: ReactNode;
  align?: "start" | "center";
  className?: string;
}) {
  const center = align === "center";
  return (
    <div
      className={`flex flex-col gap-4 ${center ? "items-center text-center" : "sm:flex-row sm:items-end sm:justify-between"} ${className}`}
    >
      <div className={center ? "max-w-2xl" : "max-w-2xl"}>
        {eyebrow && <p className="eyebrow mb-3">{eyebrow}</p>}
        <h2 className="heading-lg text-balance">{title}</h2>
        {text && <p className="mt-3 text-pretty text-ink-soft sm:text-lg">{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}
