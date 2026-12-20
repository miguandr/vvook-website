"use client";

import { useState, useRef, useLayoutEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import InstagramIcon from "@/components/InstagramIcon";
import ChevronIcon from "@/components/ChevronIcon";
import { urlFor } from "@/sanity/lib/image";
import { useSwipeNavigation } from "@/hooks/useSwipeNavigation";
import { type SanityImage, GALLERY_MAX_SIDE, revealFanIntro } from "@/lib/gallery";
import { VVOOK_INSTAGRAM_URL } from "@/lib/site";

const THUMB_BASE_CSS = "clamp(60px, 40px + 7.5vw, 162px)";
const OVERLAP_CSS = "clamp(-36px, -63.6px + 4.8vw, -10px)";
const MAIN_HEIGHT_CSS = "clamp(480px, calc(100vh - 120px), 700px)";
const MAIN_ASPECT = 900 / 1222;
const THUMB_ASPECT = 300 / 500;

function resolvePx(prop: "width" | "marginLeft" | "height", value: string) {
	const el = document.createElement("div");
	el.style.position = "absolute";
	el.style.visibility = "hidden";
	el.style[prop] = value;
	document.body.appendChild(el);
	const n = parseFloat(getComputedStyle(el)[prop]);
	document.body.removeChild(el);
	return n;
}

export default function GalleryCoverflow({
	photos,
	name,
	instagram,
	initialIndex = 0,
}: {
	photos: SanityImage[];
	name: string;
	instagram?: string;
	initialIndex?: number;
}) {
	const [current, setCurrent] = useState(initialIndex);
	const currentRef = useRef(initialIndex);
	const movingRef = useRef(false);
	const [mainW, setMainW] = useState(0);
	const stageRef = useRef<HTMLDivElement>(null);
	const itemRefs = useRef<Record<number, HTMLDivElement>>({});   // OUTER layer: position, size, brightness
	const innerRefs = useRef<Record<number, HTMLDivElement>>({});  // INNER layer: perspective + rotation
	const geometry = useRef({ offsets: [] as number[], thumbBasePx: 0, mainW: 0, mainH: 0 });
	const nameRef = useRef<HTMLHeadingElement>(null);
	const mainImgRef = useRef<HTMLImageElement>(null);
	const total = photos.length;

	const computeGeometry = () => {
		const thumbBasePx = resolvePx("width", THUMB_BASE_CSS);
		const overlapPx = resolvePx("marginLeft", OVERLAP_CSS);
		const mainH = resolvePx("height", MAIN_HEIGHT_CSS);
		const w = mainH * MAIN_ASPECT;

		const offsets: number[] = [];
		let edge = w / 2;
		for (let d = 0; d < GALLERY_MAX_SIDE; d++) {
			const tw = thumbBasePx * (1 - d * 0.125);
			if (d > 0) edge += overlapPx;
			offsets[d] = edge + tw / 2;
			edge += tw;
		}
		geometry.current = { offsets, thumbBasePx, mainW: w, mainH };
		setMainW(w);
	};

	// Position/size live on the outer layer, rotation on the inner layer
	const applyFor = (idx: number, animate: boolean, hideThumbs = false) => {
		const { offsets, thumbBasePx, mainW: w, mainH } = geometry.current;
		const h0 = thumbBasePx / THUMB_ASPECT; // height of the biggest thumbnail (for bottom alignment)

		photos.forEach((_, i) => {
			const outer = itemRefs.current[i];
			const inner = innerRefs.current[i];
			if (!outer || !inner) return;
			const d = i - idx;
			const a = Math.abs(d);
			const sign = Math.sign(d) || 0;

			let outerVars: gsap.TweenVars;
			let rot = 0;

			if (a === 0) {
				outerVars = { width: w, height: mainH, x: 0, y: 0, zIndex: 20, filter: "brightness(100%)", opacity: 1 };
			} else if (a <= GALLERY_MAX_SIDE) {
				const tw = thumbBasePx * (1 - (a - 1) * 0.125);
				const th = tw / THUMB_ASPECT;
				outerVars = {
					width: tw,
					height: th,
					x: sign * offsets[a - 1],
					y: (h0 - th) / 2, // bottoms aligned, like "items-end" in the static version (use 0 to center them)
					zIndex: 10 - (a - 1),
					filter: `brightness(${72 - (a - 1) * 12}%)`,
					// Hidden on the very first mount so the rotation reveal below can settle
					// out of sight — otherwise it flashes fully visible, then snaps back, then replays.
					opacity: hideThumbs ? 0 : 1,
				};
				rot = -sign * (a === 1 ? 25 : 30);
			} else {
				outerVars = { width: 0, height: 0, x: sign * (offsets[GALLERY_MAX_SIDE - 1] ?? 0) * 1.4, opacity: 0 };
			}

			// perspective is LOCAL to each photo (from its own center), exactly like perspective(100px) in the static version
			const innerVars: gsap.TweenVars = { rotationY: rot, transformPerspective: 120 };

			if (animate) {
				const t = { duration: 0.6, ease: "back.out(0)", overwrite: "auto" as const };
				gsap.to(outer, { ...outerVars, xPercent: -50, yPercent: -50, ...t });
				gsap.to(inner, { ...innerVars, ...t });
			} else {
				gsap.set(outer, { ...outerVars, xPercent: -50, yPercent: -50 });
				gsap.set(inner, innerVars);
			}
		});
	};

	useLayoutEffect(() => {
		// computeGeometry measures the DOM (clamp() values via getComputedStyle) before paint,
		// then stores mainW in state for the JSX below — can't be computed during render.
		// Will be revisited when 4.4 merges this with MobileGalleryFan's geometry calc.
		// eslint-disable-next-line react-hooks/set-state-in-effect
		computeGeometry();
		applyFor(currentRef.current, false, true);
		const onResize = () => { computeGeometry(); applyFor(currentRef.current, false); };
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [total]);

	// Intro "fan reveal": the thumbnails come out from behind the main photo, nearest first.
	// Must stay BELOW the useLayoutEffect above: it needs the final positions already set.
	// It only animates the INNER layer, so it never fights the outer layer (position / size).
	useGSAP(() => {
		// Rotation settles now, while the thumbnails are still invisible (hidden by applyFor
		// above) — by the time they fade in below, there's nothing left to jump or replay.
		revealFanIntro(innerRefs.current, current);

		const thumbOuters = photos
			.map((_, i) => i)
			.filter((i) => i !== current && Math.abs(i - current) <= GALLERY_MAX_SIDE)
			.map((i) => itemRefs.current[i])
			.filter((el): el is HTMLDivElement => Boolean(el));

		const reveal = () => {
			gsap.to(thumbOuters, { opacity: 1, duration: 0.5, ease: "power2.out", stagger: 0.03 });
			gsap.from(nameRef.current, { y: 12, opacity: 0, duration: 1, ease: "power3.out", delay: 0.3 });
		};
		const img = mainImgRef.current;
		if (!img || img.complete) { reveal(); return; }
		img.addEventListener("load", reveal, { once: true });
		return () => img.removeEventListener("load", reveal);
	}, [total]);

	const move = (dir: 1 | -1) => {
		if (movingRef.current) return; // ignore taps/keys faster than the transition can settle — rapid-fire caused a visible glitch on mobile Safari
		const next = Math.max(0, Math.min(total - 1, currentRef.current + dir));
		if (next === currentRef.current) return;
		movingRef.current = true;
		applyFor(next, true);
		currentRef.current = next;
		setCurrent(next);
		setTimeout(() => { movingRef.current = false; }, 620);
	};

	useSwipeNavigation(stageRef, move, total, 70);

	useGSAP(() => {
		const el = stageRef.current;
		if (!el) return;
		let locked = false;
		const onWheel = (e: WheelEvent) => {
			if (e.clientY < 140) return; // leave the header area alone
			e.preventDefault();
			if (locked) return;
			const delta = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY;
			if (Math.abs(delta) < 10) return;
			locked = true;
			move(delta > 0 ? 1 : -1);
			setTimeout(() => { locked = false; }, 500);
		};
		el.addEventListener("wheel", onWheel, { passive: false });
		return () => el.removeEventListener("wheel", onWheel);
	}, [total]);

	return (
		<div
			ref={stageRef}
			tabIndex={0}
			role="group"
			aria-label={`${name}'s photos — use the arrow keys to browse`}
			className="relative w-full touch-pan-y active:cursor-grabbing focus:outline-none focus-visible:outline-2 focus-visible:outline-white focus-visible:-outline-offset-2"
			style={{ height: MAIN_HEIGHT_CSS }}
		>
			{photos.map((photo, i) => {
				const isMain = i === current;
				const src = isMain
					? urlFor(photo).width(900).height(1222).url()
					: urlFor(photo).width(350).height(596).url();
				return (
					<div
						key={photo._key ?? i} ref={(el) => { if (el) itemRefs.current[i] = el; }}
						className="absolute left-1/2 top-1/2">
						<div ref={(el) => { if (el) innerRefs.current[i] = el; }} className="relative w-full h-full">
							<Image ref={isMain ? mainImgRef : undefined} src={src} alt={`${name} — photo ${i + 1} of ${total}`} fill sizes="500px" draggable={false} className="object-contain" />
						</div>
					</div>
				);
			})}
			{Array.from({ length: GALLERY_MAX_SIDE }, (_, k) => k + 1).flatMap((d) =>
				[current - d, current + d]
					.filter((i) => i >= 0 && i < total)
					.map((i) => (
						<div
							key={`preload-${photos[i]._key ?? i}`}
							className="absolute w-px h-px opacity-0 pointer-events-none overflow-hidden"
							aria-hidden="true">
							<Image src={urlFor(photos[i]).width(900).height(1222).url()} alt="" fill sizes="500px" />
						</div>
					))
			)}
			<div className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t via-vvook-black/65 from-vvook-black to-transparent pointer-events-none z-25"
				style={{ bottom: "-2%" }}/>
				<div
					className="absolute left-1/2 bottom-0 pointer-events-none z-30"
					style={{ width: mainW, height: "33%", transform: "translateX(-50%)" }}
				>
					<div className="absolute bottom-4 inset-x-0 flex items-center justify-center gap-2">
						<h1 ref={nameRef} className="font-menu text-[clamp(18px,10.59px+0.490vw,21px)] text-white">{name}</h1>
						<p className="absolute top-full left-0 font-menu text-[12px] text-vvook-yellow">
							{`${String(current + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`}
						</p>
						<a
							href={instagram || VVOOK_INSTAGRAM_URL}
							target="_blank"
							rel="noopener noreferrer"
							aria-label={instagram ? `${name}'s Instagram` : "Vvook Management's Instagram"}
							className="absolute top-full right-0 pointer-events-auto">
							<InstagramIcon color="text-white" />
						</a>
					</div>
				</div>

			<button
				onClick={() => move(-1)}
				disabled={current === 0}
				aria-label="Previous photo"
				className="absolute left-gutter top-1/2 -translate-y-1/2 z-30 pointer-events-auto disabled:opacity-20 opacity-60 hover:opacity-100 transition-opacity"
			>
				<ChevronIcon direction="left" color="text-white" />
			</button>
			<button
				onClick={() => move(1)}
				disabled={current === total - 1}
				aria-label="Next photo"
				className="absolute right-gutter top-1/2 -translate-y-1/2 z-30 pointer-events-auto disabled:opacity-20 opacity-60 hover:opacity-100 transition-opacity"
			>
				<ChevronIcon direction="right" color="text-white" />
			</button>
		</div>
	);
}
