"use client";

import { createElement, useEffect, useRef, type ElementType, type ReactNode } from "react";
import { registerGlass, type GlassOptions } from "@/lib/liquid/glass";

type GlassProps = GlassOptions & {
  as?: ElementType;
  className?: string;
  children?: ReactNode;
} & Record<string, unknown>;

/**
 * An element drawn as liquid glass. The DOM element itself stays transparent (with a hairline
 * highlight from CSS); the shared glass layer paints the refraction underneath it.
 */
export default function Glass({ as = "div", radius, tint, warp, strength, blur, className, children, ...rest }: GlassProps) {
  const ref = useRef<HTMLElement>(null);
  useGlass(ref, { radius, tint, warp, strength, blur });
  return createElement(as, { ref, className: className ? `glass ${className}` : "glass", ...rest }, children);
}

export function useGlass(ref: React.RefObject<HTMLElement | null>, opts: GlassOptions) {
  const { radius, tint, warp, strength, blur } = opts;
  useEffect(() => {
    if (!ref.current) return;
    return registerGlass(ref.current, { radius, tint, warp, strength, blur });
  }, [ref, radius, tint, warp, strength, blur]);
}
