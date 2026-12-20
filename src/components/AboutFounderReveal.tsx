"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

export default function AboutFounderReveal({ src, mobileSrc, className = "", meet = 10 }: { src: string; mobileSrc?: string; className?: string; meet?: number }) {
	const rootRef = useRef<HTMLDivElement>(null);
	const zoomRef = useRef<HTMLDivElement>(null);
	const blackRef = useRef<HTMLDivElement>(null);
	const centerRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		// Default collapsed state for both overlay layers — whichever matchMedia branch below
		// matches will immediately call its own render() and override this with real values.
		gsap.set([blackRef.current, centerRef.current], { clipPath: "inset(50%)" });

		const mm = gsap.matchMedia();

		mm.add("(max-width: 767px)", () => {
			const s = { edge: -2, inner: 50 };
			const render = () => {
				blackRef.current!.style.clipPath = `inset(${s.edge}%)`;
				centerRef.current!.style.clipPath = `inset(${s.inner}%)`;
			};
			render();

			const section = rootRef.current!.closest("section")!;
			const text = section.querySelector<HTMLElement>("[data-founder-text]");

			// TEXT: same pattern as desktop's — plays once automatically, not tied to scroll,
			// so it doesn't compete with the photo for the section's limited scroll distance.
			if (text) {
				const textRect = text.getBoundingClientRect();
				const photoRect = rootRef.current!.getBoundingClientRect();
				// Lifts the text up so it starts near the photo's top instead of its own natural position below it.

				gsap.fromTo(text,
					{ opacity: 0, y: -20 },
					{
						opacity: 1,
						y: 0,
						duration: 1.2,
						ease: "power1.in",
						scrollTrigger: {
							trigger: text,
							start: "top bottom",
							once: true,
						},
					}
				);
			}

			// PHOTO: its own independent scroll-scrubbed reveal, self-contained to its own
			// travel through the viewport — not chained to the text, so it has its full
			// scroll range to play out regardless of how short the section is.
			const tl = gsap.timeline({
				scrollTrigger: {
					trigger: rootRef.current,
					start: "top 90%",
					end: "bottom 25%",
					scrub: 1,
				},
				onUpdate: render,
			});
			tl.to(s, { inner: meet, duration: 1, ease: "power4.inOut" }, 0)
			.to(s, { edge: meet + 1, duration: 1.2, ease: "power3.inOut" }, 0.3)
			.to(zoomRef.current, { scale: 1.3, duration: 1, ease: "power2.out" }, 0.9);
		});

		mm.add(
			{ isTablet: "(min-width: 768px) and (max-width: 1023px)", isDesktop: "(min-width: 1024px)" },
			(context) => {
			const { isTablet } = context.conditions as { isTablet: boolean };
			const s = { edge: -2, inner: 50 };
			const render = () => {
				blackRef.current!.style.clipPath = `inset(${s.edge}%)`;
				centerRef.current!.style.clipPath = `inset(${s.inner}%)`;
			};
			render();

			const section = rootRef.current!.closest("section")!;
			const text = section.querySelector<HTMLElement>("[data-founder-text]");

			// 1. PIN only — desktop only. Pinning reserves extra space in the document equal
			// to its own duration (a GSAP-managed spacer, not something margin/padding can touch),
			// which on tablet — where the photo is smaller relative to the viewport — left a
			// large dead gap below the photo. Tablet skips the pin entirely instead of just
			// shortening it, so there's no reserved space at all.
			const pin = isTablet ? null : ScrollTrigger.create({
				trigger: section,
				start: "center center",
				end: "+=55%",
				pin: true,
			});

			// 2. ANIMATION: from when the section peeks in until the pin ends (desktop),
			// or just over its own natural scroll-through (tablet, no pin to tie to).
			const tl = gsap.timeline({
				scrollTrigger: {
					trigger: section,
					start: isTablet ? "top 75%" : "top 95%",
					end: isTablet ? "bottom 85%" : () => pin!.end,
					scrub: isTablet ? 3.5 : 1,
					invalidateOnRefresh: true,
				},
				onUpdate: render,
			});

			// TEXT: appears once, by time (not tied to scroll)
			if (text) {
				gsap.fromTo(text,
					{ opacity: 0, y: -250},
					{
						opacity: 1,
						y: 0,
						duration: 2.2,
						ease: "power1.in",
						scrollTrigger: {
							trigger: text,
							start: "top 85%", // when the section is 30% inside the screen
							once: true,
						},
					}
				);
			}

			tl.to(s, { inner: meet, duration: 1.6, ease: "power4.inOut" }, 0)
			.to(s, { edge: meet + 1, duration: 1.7, ease: "power3.inOut" }, 0.4)
			.to(zoomRef.current, { scale: 1.16, duration: 1, ease: "power2.out" }, 1.1);
			}
		);

		return () => mm.revert();
	}, [src]);

	// Mobile and tablet/desktop use different source crops. When mobileSrc is given, render
	// both, each visible only at its own breakpoint; otherwise fall back to one responsive image.
	function renderPhoto() {
		if (!mobileSrc) {
			return <Image src={src} alt="" fill sizes="(max-width: 767px) 100vw, 40vw" className="object-cover object-[center_100%] scale-120 md:object-bottom md:scale-100" />;
		}
		return (
			<>
				<Image
					src={mobileSrc}
					alt=""
					fill
					sizes="100vw"
					className="object-cover origin-[50%_85%] scale-120 md:hidden"
				/>
				<Image
					src={src}
					alt=""
					fill
					sizes="40vw"
					className="object-cover object-[center_70%] hidden md:block lg:object-bottom"
				/>
			</>
		);
	}

	return (
		<div ref={rootRef} className={`relative h-[150vw] md:h-auto md:aspect-582/850 lg:aspect-682/850 overflow-hidden bg-vvook-black ${className}`}>
			<div ref={zoomRef} className="absolute inset-0 origin-center">
				{renderPhoto()}
				<div ref={blackRef} className="absolute inset-0 bg-vvook-black" />
				<div ref={centerRef} className="absolute inset-0">
					{renderPhoto()}
				</div>
			</div>
		</div>
	);
}

