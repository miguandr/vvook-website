import gsap from "gsap";
import type { urlFor } from "@/sanity/lib/image";

export type SanityImage = Parameters<typeof urlFor>[0] & { _key?: string };

export const GALLERY_MAX_SIDE = 5;

// Intro "fan reveal": the thumbnails come out from behind the main photo, nearest first.
// Shared by GalleryCoverFlow (desktop) and MobileGalleryFan (mobile/tablet) — their position/size
// math is genuinely different, but this entrance animation is identical in both.
export function revealFanIntro(innerRefs: Record<number, HTMLDivElement>, idx: number, delay = 0) {
	const left: HTMLDivElement[] = [];  // far → near
	const right: HTMLDivElement[] = []; // near → far
	for (let a = GALLERY_MAX_SIDE; a >= 1; a--) { const el = innerRefs[idx - a]; if (el) left.push(el); }
	for (let a = 1; a <= GALLERY_MAX_SIDE; a++) { const el = innerRefs[idx + a]; if (el) right.push(el); }

	const common = { rotationY: 0, scale: 0.1, opacity: 0, duration: 0.7, ease: "circ.in", delay };
	gsap.from(left, { ...common, x: (i: number) => (left.length - i) * 10, stagger: { each: 0.08, from: "end" } });
	gsap.from(right, { ...common, x: (i: number) => -(i + 1) * 10, stagger: 0.08 });
}
