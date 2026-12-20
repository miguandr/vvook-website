"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SPEEDS = [0.5, 1, 0.4, 0.6];

export default function CardReveal() {
	useGSAP(() => {
		const mm = gsap.matchMedia();

		mm.add(
			{
				isMobile: "(max-width: 767px)",
				isTablet: "(min-width: 768px) and (max-width: 1023px)",
				isDesktop: "(min-width: 1024px)",
				isReducedMotion: "(prefers-reduced-motion: reduce)",
			},
			(context) => {
				const { isReducedMotion } = context.conditions as { isReducedMotion: boolean };

				const cards = gsap.utils.toArray<HTMLElement>(".card-reveal").filter((card) => card.offsetParent !== null);

				if (isReducedMotion) {
					gsap.set(cards, { opacity: 1, y: 0 });
					return;
				}

				const columns = new Map<number, HTMLElement[]>();
				cards.forEach((card) => {
					const x = Math.round(card.getBoundingClientRect().left);
					if (!columns.has(x)) columns.set(x, []);
					columns.get(x)!.push(card);
				});

				[...columns.values()].forEach((columnCards, i) => {
					ScrollTrigger.batch(columnCards, {
						start: "top bottom",
						once: true,
						onEnter: (batch) =>
							gsap.to(batch, {
								opacity: 1,
								y: 0,
								duration: SPEEDS[i % SPEEDS.length],
								ease: "power2.out",
								stagger: 0.08,
							}),
					});
				});
			}
		);
	});

	return null;
}
