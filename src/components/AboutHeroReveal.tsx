"use client";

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

const REFERENCE_WIDTH = 1352;
const MIN_WIDTH = 1024;
const MAX_WIDTH = 1920;

export default function AboutHeroReveal() {
	useGSAP(() => {
		const mm = gsap.matchMedia();

		mm.add(
			{ isMobile: "(max-width: 1023px)", isDesktop: "(min-width: 1024px)" },
			(context) => {
				const { isMobile } = context.conditions as { isMobile: boolean };

				const w = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, window.innerWidth));
				const BOOST_EXTRA = 0.7; // cuánto extra se suma, progresivamente, por encima de 1352
				const scale = w / REFERENCE_WIDTH + (Math.max(0, w - REFERENCE_WIDTH) / REFERENCE_WIDTH) * BOOST_EXTRA;
				const px = (value: number) => value * scale;

				const modelEl = document.querySelector(".hero-model");
				const agencyEl = document.querySelector(".hero-agency");
				const photoEl = document.querySelector(".hero-photo");
				const textEl = document.querySelector(".hero-text");
				const berlinEl = document.querySelector(".hero-berlin");
				const basedEl = document.querySelector(".hero-based");
				if (!modelEl) return;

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
					const driftScale = isMobile ? window.innerWidth / REFERENCE_WIDTH : scale;
					const mobileTextDrift = { start: -80, end: 70 }; // números de mobile, ajustables a mano
					gsap.fromTo(textEl,
						{ y: isMobile ? mobileTextDrift.start : driftScale * -95 },
						{
							y: isMobile ? mobileTextDrift.end : driftScale * 116,
							ease: "none",
							scrollTrigger: {
								trigger: textEl,
								start: "top 85%",
								end: "bottom top",
								scrub: 0.6,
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
			const photoEl = document.querySelector(".hero-photo");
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
	});

	return null;
}
