"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";
import InstagramIcon from "@/components/InstagramIcon";
import { VVOOK_INSTAGRAM_URL } from "@/lib/site";
import ChevronIcon from "@/components/ChevronIcon";
import { useSwipeNavigation } from "@/hooks/useSwipeNavigation";
import { type SanityImage, GALLERY_MAX_SIDE, revealFanIntro } from "@/lib/gallery";

const THUMB_WIDTHS = [56, 44, 36, 28, 22, 16]; // px — matches w-14..w-4
const THUMB_ASPECT = 150 / 250; // matches old thumbnail crop
const MAX_THUMB_H = THUMB_WIDTHS[0] / THUMB_ASPECT;
const FAN_TOP_GAP = 32;
const CENTER_GAP = 24;
const THUMB_OVERLAP = 4; // px — matches -ml-1
const FAN_PERSPECTIVE = 40;
const MAIN_ASPECT = 402 / 679; // matches old mobile main photo crop
const TABLET_BREAKPOINT = 768;
const TABLET_MAIN_ASPECT = 900 / 1222; // the old tablet crop (more square)
const TABLET_MAX_HEIGHT = 700; // tablet height ceiling, equivalent to desktop's clamp
const TABLET_THUMB_WIDTHS = [78, 62, 50, 39, 31, 22]; // ~1.4x bigger
const TABLET_CENTER_GAP = 50; // wider than mobile's CENTER_GAP (24)
const TABLET_FAN_TOP_GAP = 56; // main photo → fan, on tablet
const STAGE_BOTTOM_PAD = 8;
const TABLET_STAGE_BOTTOM_PAD = 40; // fan → measurements, on tablet

function mainPhotoUrl(photo: SanityImage, tablet: boolean) {
	return tablet
		? urlFor(photo).width(900).height(1222).url()
		: urlFor(photo).width(900).height(1522).url();
}

function fanOffset(distance: number, tablet: boolean) {
	const widths = tablet ? TABLET_THUMB_WIDTHS : THUMB_WIDTHS;
	const gap = tablet ? TABLET_CENTER_GAP : CENTER_GAP;
	let x = gap;
	for (let d = 0; d < distance; d++) x += widths[d] - THUMB_OVERLAP;
	return x + widths[distance] / 2;
}

export default function MobileGalleryFan({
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
	const stageRef = useRef<HTMLDivElement>(null);
	const outerRefs = useRef<Record<number, HTMLDivElement>>({});
	const innerRefs = useRef<Record<number, HTMLDivElement>>({});
	const geometry = useRef({ stageW: 0, mainW: 0, mainH: 0, fanY: 0 });
	const nameRef = useRef<HTMLHeadingElement>(null);
	const instaRef = useRef<HTMLAnchorElement>(null);
	const mainImgRef = useRef<HTMLImageElement>(null);
	const counterRef = useRef<HTMLParagraphElement>(null);
	const total = photos.length;
	const [stageH, setStageH] = useState(0);
	const [mainH, setMainH] = useState(0);
	const [isTablet, setIsTablet] = useState(false);

	const computeGeometry = () => {
		const stageW = stageRef.current?.clientWidth ?? 0;
		const tablet = stageW >= TABLET_BREAKPOINT;
		setIsTablet(tablet);

		let mainW: number, mainH: number;
		if (tablet) {
			mainH = Math.min(window.innerHeight * 0.7, TABLET_MAX_HEIGHT); // height drives it, like on desktop
			mainW = mainH * TABLET_MAIN_ASPECT;
		} else {
			mainW = stageW; // mobile stays the same, width drives it
			mainH = mainW / MAIN_ASPECT;
		}

		const fanTopGap = tablet ? TABLET_FAN_TOP_GAP : FAN_TOP_GAP;
		const fanY = mainH + fanTopGap;
		setMainH(mainH);
		geometry.current = { stageW, mainW, mainH, fanY };

		const thumbH = tablet ? TABLET_THUMB_WIDTHS[0] / THUMB_ASPECT : THUMB_WIDTHS[0] / THUMB_ASPECT;
		const bottomPad = tablet ? TABLET_STAGE_BOTTOM_PAD : STAGE_BOTTOM_PAD;
		setStageH(fanY + thumbH + bottomPad);
	};

	const applyFor = (idx: number, animate: boolean) => {
		const { stageW, mainW, mainH, fanY } = geometry.current;
		const tablet = stageW >= TABLET_BREAKPOINT;

		photos.forEach((_, i) => {
			const outer = outerRefs.current[i];
			const inner = innerRefs.current[i];
			if (!outer || !inner) return;

			const d = i - idx;
			const a = Math.abs(d);
			const sign = Math.sign(d) || 0;

			let outerVars: gsap.TweenVars;
			let rot = 0;

			if (a === 0) {
				outerVars = { width: mainW, height: mainH, x: 0, y: 0, zIndex: 20, filter: "brightness(100%)", opacity: 1 };
			} else if (a <= GALLERY_MAX_SIDE) {
				const widths = tablet ? TABLET_THUMB_WIDTHS : THUMB_WIDTHS;
				const tw = widths[a - 1];
				const th = tw / THUMB_ASPECT;
				const edgeX = fanOffset(a - 1, tablet);
				outerVars = {
					width: tw,
					height: th,
					x: sign * edgeX,
					y: fanY + (tablet ? TABLET_THUMB_WIDTHS[0] / THUMB_ASPECT : MAX_THUMB_H) - th,
					zIndex: 10 - (a - 1),
					filter: `brightness(${85 - (a - 1) * 15}%)`,
					opacity: 1,
				};
				rot = -sign * (a === 1 ? 25 : 30);
			} else {
				outerVars = { width: 0, height: 0, x: sign * stageW, y: fanY, opacity: 0 };
			}

			const innerVars: gsap.TweenVars = { rotationY: rot, transformPerspective: FAN_PERSPECTIVE };

			if (a === 0) {
				gsap.set(outer, { ...outerVars, xPercent: -50 });
				gsap.set(inner, innerVars);
			} else if (animate) {
				const t = { duration: 0.2, ease: "power2.out", overwrite: "auto" as const };
				const { width, height, ...positionVars } = outerVars;
				gsap.set(outer, { width, height }); // size snaps instantly
				gsap.to(outer, { ...positionVars, xPercent: -50, ...t }); // only position animates
				gsap.to(inner, { ...innerVars, ...t });
			} else {
				gsap.set(outer, { ...outerVars, xPercent: -50 });
				gsap.set(inner, innerVars);
			}
			});
	};

	useLayoutEffect(() => {
		computeGeometry();
		applyFor(currentRef.current, false);
		const onResize = () => { computeGeometry(); applyFor(currentRef.current, false); };
		window.addEventListener("resize", onResize);
		return () => window.removeEventListener("resize", onResize);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [total]);

		// intro reveal: the fan "appears" from behind the main photo, nearest first
	useGSAP(() => {
		const reveal = () => {
			revealFanIntro(innerRefs.current, current, 0.2);

			const credits = [nameRef.current, instaRef.current].filter(Boolean) as HTMLElement[];
			gsap.from(credits, { y: 12, opacity: 0, duration: 1, ease: "power3.out", delay: 0.6 });

			gsap.from(counterRef.current, { opacity: 0, duration: 1.4, ease: "sine.out", delay: 1.4 });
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
		setTimeout(() => { movingRef.current = false; }, 220);
	};

	useSwipeNavigation(stageRef, move, total, isTablet ? 70 : 40);

	return (
		<div
			ref={stageRef}
			tabIndex={0}
			role="group"
			aria-label={`${name}'s photos — use the arrow keys to browse`}
			className="relative w-full touch-pan-y active:cursor-grabbing focus:outline-none focus-visible:outline-2 focus-visible:outline-white focus-visible:-outline-offset-2"
			style={{ height: stageH }}
		>
			<div className="absolute inset-0 overflow-hidden opacity-0 pointer-events-none" aria-hidden>
				{photos.map((photo, i) => {
					if (i === current) return null;
					return (
						<div key={`preload-${photo._key ?? i}`} className="relative w-px h-px">
							<Image
								src={mainPhotoUrl(photo, isTablet)}
								alt=""
								fill
								sizes="100vw"
								priority={Math.abs(i - current) === 1}
							/>
						</div>
					);
				})}
			</div>

			{photos.map((photo, i) => {
				const isMain = i === current;
				const src = isMain
					? mainPhotoUrl(photo, isTablet)
					: urlFor(photo).width(300).height(500).url();
				return (
					<div key={photo._key ?? i} ref={(el) => { if (el) outerRefs.current[i] = el; }} className="absolute left-1/2 top-0">
						<div ref={(el) => { if (el) innerRefs.current[i] = el; }} className="relative w-full h-full">
							<Image
								ref={isMain ? mainImgRef : undefined}
								src={src}
								alt={`${name} — photo ${i + 1} of ${total}`}
								fill
								sizes={isMain ? "100vw" : "60px"}
								draggable={false}
								className="object-contain"
							/>
						</div>
					</div>
				);
			})}
			<div
				className="absolute inset-x-0 bottom-0 h-1/4 bg-linear-to-t via-vvook-black/65 from-vvook-black to-transparent pointer-events-none z-25"
				style={{ top: mainH * 0.75, height: mainH * 0.25 }}
			/>
			<div
				className="absolute inset-x-0 flex items-center justify-center gap-2 pointer-events-none z-30"
				style={{ top: mainH - 36 }}
			>
				<h1 ref={nameRef} className="font-menu text-[20px] text-white uppercase">{name}</h1>
				<a
					ref={instaRef}
					href={instagram || VVOOK_INSTAGRAM_URL}
					target="_blank"
					rel="noopener noreferrer"
					aria-label={instagram ? `${name}'s Instagram` : "Vvook Management's Instagram"}
					className="pointer-events-auto">
					<InstagramIcon color="text-white" />
				</a>
			</div>

			<p
				ref={counterRef}
				className="absolute left-1/2 -translate-x-1/2 -translate-y-1/2 font-menu text-[12px] text-vvook-yellow"
				style={{
					top: mainH
						+ (isTablet ? TABLET_FAN_TOP_GAP : FAN_TOP_GAP)
						+ (isTablet ? TABLET_THUMB_WIDTHS[0] / THUMB_ASPECT : MAX_THUMB_H) / 2
				}}
			>
				{`${String(current + 1).padStart(2, "0")}/${String(total).padStart(2, "0")}`}
			</p>

			<button
				onClick={() => move(-1)}
				disabled={current === 0}
				aria-label="Previous photo"
				className="absolute left-gutter -translate-y-1/2 z-30 pointer-events-auto disabled:opacity-20 opacity-60"
				style={{ top: mainH / 2 }}
			>
				<ChevronIcon direction="left" color="text-white" />
			</button>
			<button
				onClick={() => move(1)}
				disabled={current === total - 1}
				aria-label="Next photo"
				className="absolute right-gutter -translate-y-1/2 z-30 pointer-events-auto disabled:opacity-20 opacity-60"
				style={{ top: mainH / 2 }}
			>
				<ChevronIcon direction="right" color="text-white" />
			</button>
		</div>
	);
}
