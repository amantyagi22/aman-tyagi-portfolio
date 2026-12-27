import { BRAND, STROKE } from "@/lib/icons";

export function Icon({ name, className = "size-4" }: { name: string; className?: string }) {
  const brand = BRAND[name];
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={`shrink-0 ${className}`}
      {...(brand
        ? { fill: "currentColor" }
        : { fill: "none", stroke: "currentColor", strokeWidth: 1.6, strokeLinecap: "round", strokeLinejoin: "round" })}
    >
      <path d={brand ?? STROKE[name as keyof typeof STROKE]} />
    </svg>
  );
}
