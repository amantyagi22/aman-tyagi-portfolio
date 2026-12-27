"use client";

import Image from "next/image";
import { useState } from "react";

/* The secret identity: the same portrait, with and without the mask */
export function Unmask() {
  const [off, setOff] = useState(false);
  return (
    <button
      type="button"
      onClick={() => setOff(!off)}
      aria-pressed={off}
      aria-label={off ? "Put the mask back on" : "Take off the mask"}
      className="group relative size-28 shrink-0 border-3 border-ink bg-ink sm:size-36"
    >
      <Image src="/aman.webp" alt="Pixel-art portrait of Aman Tyagi in headphones" width={432} height={432} unoptimized priority className="size-full" />
      <Image
        src="/aman-masked.webp"
        alt=""
        width={432}
        height={432}
        unoptimized
        priority
        className="absolute inset-0 size-full transition-[clip-path] duration-500 [transition-timing-function:steps(12)]"
        style={{ clipPath: off ? "inset(0 0 100% 0)" : "inset(0 0 0 0)" }}
      />
      <span className="absolute inset-x-0 bottom-0 bg-yellow py-0.5 text-sm leading-tight group-hover:bg-white">
        {off ? "Hide me!" : "Unmask"}
      </span>
    </button>
  );
}
