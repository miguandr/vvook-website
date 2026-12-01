"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

gsap.registerPlugin(ScrollTrigger, SplitText);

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

				if (isMobile) {
					gsap.set(modelSplit.chars, { opacity: 0, x: 100 });
					gsap.to(modelSplit.chars, {
						opacity: 1,
						x: 0,
						stagger: 0.03,
						duration: 1.0,
						ease: "power3.out",
						scrollTrigger: { trigger: modelEl, start: "top 85%", once: true },
					});

					if (agencySplit) {
						gsap.set(agencySplit.chars, { opacity: 0, x: 100 });
						gsap.to(agencySplit.chars, {
							opacity: 1,
							x: 0,
							stagger: 0.05,
							duration: 1.2,
							ease: "power2.out",
							scrollTrigger: { trigger: agencyEl, start: "top 85%", once: true },
						});
					}

					if (berlinSplit) {
						gsap.set(berlinSplit.chars, { opacity: 0, x: -100 });
						gsap.to(berlinSplit.chars, {
							opacity: 1,
							x: 0,
							stagger: { each: 0.03, from: "end" },
							duration: 1.0,
							ease: "power3.out",
							scrollTrigger: { trigger: berlinEl, start: "top 85%", once: true },
						});
					}

					if (basedSplit) {
						gsap.set(basedSplit.chars, { opacity: 0, x: -100 });
						gsap.to(basedSplit.chars, {
							opacity: 1,
							x: 0,
							stagger: { each: 0.05, from: "end" },
							duration: 1.2,
							ease: "power2.out",
							scrollTrigger: { trigger: basedEl, start: "top 85%", once: true },
						});
					}
				} else {
					gsap.set(modelSplit.chars, { opacity: 0, x: px(250) });
					gsap.to(modelSplit.chars, {
						opacity: 1,
						x: 0,
						stagger: 0.02,
						scrollTrigger: {
							trigger: document.body,
							start: "top top",
							end: "+=200",
							scrub: true },
					});

					if (agencySplit) {
						gsap.set(agencySplit.chars, { opacity: 0, x: px(400) });
						gsap.to(agencySplit.chars, {
							opacity: 1,
							x: 0,
							stagger: 0.04,
							scrollTrigger: {
								trigger: document.body,
								start: "+=50",
								end: "+=300",
								scrub: true },
						});
					}

					if (berlinSplit) {
						gsap.set(berlinSplit.chars, { opacity: 0, x: px(-350) });
						gsap.to(berlinSplit.chars, {
							opacity: 1,
							x: 0,
							stagger: { each: 0.03, from: "end" },
							scrollTrigger: {
								trigger: document.body,
								start: `+=${px(450)}`,
								end: "+=700",
								scrub: true },
						});
					}

					if (basedSplit) {
						gsap.set(basedSplit.chars, { opacity: 0, x: px(-500) });
						gsap.to(basedSplit.chars, {
							opacity: 1,
							x: 0,
							stagger: { each: 0.05, from: "end" },
							scrollTrigger: {
								trigger: document.body,
								start: `+=${px(550)}`,
								end: "+=800",
								scrub: true },
						});
					}
				}

				if (photoEl) {
					gsap.set(photoEl, { clipPath: "inset(0% 0% 100% 0%)", y: px(-165) });
					gsap.to(photoEl, {
						clipPath: "inset(0% 0% 0% 0%)",
						y: 0,
						scrollTrigger: {
							trigger: document.body,
							start: "+=150",
							end: "+=500",
							scrub: true },
					});
				}

				if (textEl) {
					gsap.set(textEl, { opacity: 0, y: px(-80) });
					gsap.to(textEl, {
						opacity: 1,
						duration: 3.0,
						ease: "power2.out",
						scrollTrigger: {
							trigger: document.body,
							start: "+=300",
							once: true },
					});

					gsap.to(textEl, {
						y: px(95),
						scrollTrigger: {
							trigger: document.body,
							start: "+=300",
							end: "+=600",
							scrub: true },
					});
				}

				return () => {
					modelSplit.revert();
					agencySplit?.revert();
					berlinSplit?.revert();
					basedSplit?.revert();
				};
			}
		);
	});

	return null;
}
