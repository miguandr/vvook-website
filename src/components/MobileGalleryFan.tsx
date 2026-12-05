"use client";

import { useState, useEffect, useRef, useLayoutEffect } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Image from "next/image";
import { urlFor } from "@/sanity/lib/image";
import InstagramIcon from "@/components/InstagramIcon";
import { useSwipeNavigation } from "@/hooks/useSwipeNavigation";

type SanityImage = Parameters<typeof urlFor>[0] & { _key?: string };

const THUMB_WIDTHS = [56, 44, 36, 28, 22, 16]; // px — matches w-14..w-4
const THUMB_ASPECT = 150 / 250; // matches old thumbnail crop
const MAX_THUMB_H = THUMB_WIDTHS[0] / THUMB_ASPECT;
const FAN_TOP_GAP = 32;
const CENTER_GAP = 24;
const THUMB_OVERLAP = 4; // px — matches -ml-1
const FAN_PERSPECTIVE = 40;
const MAIN_ASPECT = 402 / 679; // matches old mobile main photo crop
const MAX_SIDE = 5;
const TABLET_BREAKPOINT = 768;
const TABLET_MAIN_ASPECT = 900 / 1222; // el crop viejo de tablet (más cuadrado)
const TABLET_MAX_HEIGHT = 700; // tope de alto en tablet, equivalente al clamp de desktop
const TABLET_THUMB_WIDTHS = [78, 62, 50, 39, 31, 22]; // ~1.4x más grande
const TABLET_CENTER_GAP = 50; // más ancho que el CENTER_GAP de mobile (24)
const TABLET_FAN_TOP_GAP = 56; // foto principal → abanico, en tablet
const STAGE_BOTTOM_PAD = 8;
const TABLET_STAGE_BOTTOM_PAD = 40; // abanico → measurements, en tablet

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
	const stageRef = useRef<HTMLDivElement>(null);
	const outerRefs = useRef<Record<number, HTMLDivElement>>({});
	const innerRefs = useRef<Record<number, HTMLDivElement>>({});
	const geometry = useRef({ stageW: 0, mainW: 0, mainH: 0, fanY: 0 });
	const nameRef = useRef<HTMLHeadingElement>(null);
	const instaRef = useRef<HTMLAnchorElement>(null);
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
			mainH = Math.min(window.innerHeight * 0.7, TABLET_MAX_HEIGHT); // el alto manda, como en desktop
			mainW = mainH * TABLET_MAIN_ASPECT;
		} else {
			mainW = stageW; // mobile sigue igual, el ancho manda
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
			} else if (a <= MAX_SIDE) {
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
				gsap.set(outer, { width, height }); // tamaño de golpe
				gsap.to(outer, { ...positionVars, xPercent: -50, ...t }); // solo la posición anima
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

		// reveal de entrada: el abanico "aparece" desde atrás de la principal, la más cercana primero
	useGSAP(() => {
		const idx = current;
		const left: HTMLDivElement[] = [];
		const right: HTMLDivElement[] = [];
		for (let a = MAX_SIDE; a >= 1; a--) { const el = innerRefs.current[idx - a]; if (el) left.push(el); }
		for (let a = 1; a <= MAX_SIDE; a++) { const el = innerRefs.current[idx + a]; if (el) right.push(el); }

		const common = { rotationY: 0, scale: 0.1, opacity: 0, duration: 0.7, ease: "circ.in", delay: 0.2 };
		gsap.from(left, { ...common, x: (i) => (left.length - i) * 10, stagger: { each: 0.08, from: "end" } });
		gsap.from(right, { ...common, x: (i) => -(i + 1) * 10, stagger: 0.08 });

		const credits = [nameRef.current, instaRef.current].filter(Boolean) as HTMLElement[];
		gsap.from(credits, { y: 12, opacity: 0, duration: 1, ease: "power3.out", delay: 0.6 });

		gsap.from(counterRef.current, { opacity: 0, duration: 1.4, ease: "sine.out", delay: 1.4 });
	}, [total]);


	const move = (dir: 1 | -1) => {
		setCurrent((c) => {
			const next = Math.max(0, Math.min(total - 1, c + dir));
			if (next !== c) applyFor(next, true);
			currentRef.current = next;
			return next;
		});
	};

	useSwipeNavigation(stageRef, move, total, isTablet ? 70 : 40);

	return (
		<div ref={stageRef} className="relative w-full" style={{ height: stageH }}>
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
								src={src}
								alt=""
								fill
								sizes={isMain ? "100vw" : "60px"}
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
				{instagram && (
					<a
						ref={instaRef}
						href={instagram}
						target="_blank"
						rel="noopener noreferrer"
						className="pointer-events-auto">
						<InstagramIcon color="text-white" />
					</a>
				)}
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
		</div>
	);
}
