"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

function revealChars(
	timeline: gsap.core.Timeline,
	chars: Element[],
	opts: { distance: number; stagger: number; duration: number; ease?: string },
	position: string | number
) {
	gsap.set(chars, { opacity: 0, x: opts.distance });
	timeline.to(chars, {
		opacity: 1,
		x: 0,
		stagger: opts.stagger,
		duration: opts.duration,
		ease: opts.ease ?? "power4.out",
	}, position);
}

function revealClip(
	timeline: gsap.core.Timeline,
	el: Element,
	opts: { y: number; duration: number; ease?: string },
	position: string | number
) {
	gsap.set(el, { clipPath: "inset(0% 0% 100% 0%)", y: opts.y });
	timeline.to(el, {
		clipPath: "inset(0% 0% 0% 0%)",
		y: 0,
		duration: opts.duration,
		ease: opts.ease ?? "power4.out",
	}, position);
}

// Reads --hero-scale (globals.css), a plain CSS custom property, not a Tailwind token — browsers
// don't resolve calc()/clamp() on a custom property directly via getComputedStyle, so we apply it
// to a real property on a throwaway element and read that back (same trick as GalleryCoverFlow's
// resolvePx). This keeps the fluid-scale formula defined once, in CSS, instead of reimplemented in JS.
function resolveHeroScale() {
	const el = document.createElement("div");
	el.style.position = "absolute";
	el.style.visibility = "hidden";
	el.style.width = "calc(var(--hero-scale) * 1000px)";
	document.body.appendChild(el);
	const n = parseFloat(getComputedStyle(el).width) / 1000;
	document.body.removeChild(el);
	return n;
}

export default function AboutHeroReveal() {
	const modelRef = useRef<HTMLSpanElement>(null);
	const agencyRef = useRef<HTMLSpanElement>(null);
	const photoRef = useRef<HTMLImageElement>(null);
	const textRef = useRef<HTMLParagraphElement>(null);
	const berlinRef = useRef<HTMLSpanElement>(null);
	const basedRef = useRef<HTMLSpanElement>(null);

	useGSAP(() => {
		const mm = gsap.matchMedia();

		mm.add(
			{ isMobile: "(max-width: 1023px)", isDesktop: "(min-width: 1024px)" },
			(context) => {
				const { isMobile } = context.conditions as { isMobile: boolean };

				const scale = resolveHeroScale();
				const px = (value: number) => value * scale;

				const modelEl = modelRef.current;
				const agencyEl = agencyRef.current;
				const photoEl = photoRef.current;
				const textEl = textRef.current;
				const berlinEl = berlinRef.current;
				const basedEl = basedRef.current;
				if (!modelEl) return;

				// CSS (`invisible` in the JSX below) hides these until here — SSR paints them with
				// no hidden state at all, so without this the full text flashes before JS ever hides it.
				gsap.set([modelEl, agencyEl, photoEl, textEl, berlinEl, basedEl].filter(Boolean), { visibility: "visible" });

				const modelSplit = new SplitText(modelEl, { type: "chars" });
				const agencySplit = agencyEl ? new SplitText(agencyEl, { type: "chars" }) : null;
				const berlinSplit = berlinEl ? new SplitText(berlinEl, { type: "chars" }) : null;
				const basedSplit = basedEl ? new SplitText(basedEl, { type: "chars" }) : null;

				const heroTimeline = gsap.timeline();

				revealChars(heroTimeline, modelSplit.chars,
					{ distance: isMobile ? 100 : px(250), stagger: isMobile ? 0.03 : 0.02, duration: isMobile ? 1.0 : 1.5 },
					0);

				if (agencySplit) {
					revealChars(heroTimeline, agencySplit.chars,
						{ distance: isMobile ? 100 : px(400), stagger: 0.05, duration: isMobile ? 1.5 : 2.1 },
						isMobile ? "0.15" : "0.2");
				}

				if (photoEl) {
					revealClip(heroTimeline, photoEl,
						{ y: px(-165), duration: isMobile ? 2.5 : 3.8 },
						isMobile ? "0.3" : "0.5");
				}

				if (textEl) {
					gsap.set(textEl, { opacity: 0, y: isMobile ? px(-100) : px(-90) });

					if (isMobile) {
						heroTimeline.to(textEl, { opacity: 1, duration: 3.0, ease: "power4.out" }, "0.6");
					} else {
						gsap.to(textEl, {
							opacity: 1,
							duration: 1.5,
							ease: "power3.in",
							scrollTrigger: {
								trigger: document.body,
								start: "+=150",
								once: true },
						});

						if (berlinSplit) {
							const berlinBasedTl = gsap.timeline({
								scrollTrigger: {
									trigger: berlinEl,
									start: "top 80%",
									once: true },
							});

							gsap.set(berlinSplit.chars, { opacity: 0, x: px(-350) });
							berlinBasedTl.to(berlinSplit.chars, {
								opacity: 1,
								x: 0,
								stagger: { each: 0.05, from: "end" },
								duration: 1.3,
								ease: "power4.out",
							}, 0);

							if (basedSplit) {
								gsap.set(basedSplit.chars, { opacity: 0, x: px(-500) });
								berlinBasedTl.to(basedSplit.chars, {
									opacity: 1,
									x: 0,
									stagger: { each: 0.08, from: "end" },
									duration: 2,
									ease: "power4.out",
								}, 0.3);
							}
						}
					}
				}

				if (isMobile) {
					if (berlinSplit) {
						gsap.set(berlinSplit.chars, { opacity: 0, x: -100 });
						gsap.to(berlinSplit.chars, {
							opacity: 1,
							x: 0,
							stagger: { each: 0.03, from: "end" },
							duration: 1.0,
							ease: "power4.out",
							scrollTrigger: {
								trigger: berlinEl,
								start: "top 85%",
								once: true },
						});
					}

					if (basedSplit) {
						gsap.set(basedSplit.chars, { opacity: 0, x: -100 });
						gsap.to(basedSplit.chars, {
							opacity: 1,
							x: 0,
							stagger: { each: 0.05, from: "end" },
							duration: 1.5,
							ease: "power2.out",
							scrollTrigger: {
								trigger: basedEl,
								start: "top 87%",
								once: true },
						});
					}
				}

				if (textEl) {
					const mobileTextDrift = { start: -80, end: 70 }; // mobile-specific values, tuned by eye
					gsap.fromTo(textEl,
						{ y: isMobile ? mobileTextDrift.start : scale * -95 },
						{
							y: isMobile ? mobileTextDrift.end : scale * 116,
							ease: "none",
							scrollTrigger: {
								trigger: textEl,
								start: "top 85%",
								end: "bottom top",
								scrub: 0.9,
							},
						}
					);
				}

				return () => {
					modelSplit.revert();
					agencySplit?.revert();
					berlinSplit?.revert();
					basedSplit?.revert();
				};
			}
		);

		mm.add("(min-width: 768px)", () => {
			const photoEl = photoRef.current;
			if (!photoEl) return;

			gsap.to(photoEl, {
				scale: 1.06,
				transformOrigin: "0% 0%",
				ease: "none",
				scrollTrigger: {
					trigger: photoEl,
					start: "top 60%",
					end: "bottom top",
					scrub: 0.8,
				},
			});
		});
	}, []);

	return (
		<section className="relative">
			<h1 className="relative px-gutter hero-title mt-39.5 md:text-[16.4vw]">
				<Image
					ref={photoRef}
					src="/Moses.jpg"
					width={226}
					height={302}
					alt="Moses, Vvook Management model"
					preload
					className="hero-photo invisible absolute w-[min(54.22vw,264px)] h-[min(74.12vw,360px)] top-[1.48em] right-gutter
						md:right-auto md:w-[1.81em] md:h-[2.42em] md:left-[calc(var(--spacing-gutter)+3.49em)] md:top-[0.81em]"
				/>
				<span ref={modelRef} className="relative invisible hero-model">MODEL</span><br/>
				<span ref={agencyRef} className="relative invisible mix-blend-difference hero-agency">AGENCY</span>
			</h1>
			<p ref={textRef} className="hero-text invisible font-body text-vvook-grey
				ml-[calc(var(--spacing-gutter)+11.09vw)] mt-hero-gap-mobile
				md:mt-hero-gap-tablet md:ml-[calc(var(--spacing-gutter)+36.2vw)]
				lg:mt-hero-gap-desktop">
				we celebrate
				<br/>
				diversity and
				<br/>
				emphasize
				<br/>
				authenticity.
			</p>
			<h2 className="px-gutter text-right hero-title mt-hero-gap-mobile
				md:mt-hero-gap-tablet md:text-[16.4vw]
				lg:mt-hero-gap-desktop">
				<span ref={berlinRef} className="relative invisible hero-berlin">BERLIN</span>
				<br/>
				<span ref={basedRef} className="relative invisible hero-based">BASED</span>
			</h2>
		</section>
	);
}
