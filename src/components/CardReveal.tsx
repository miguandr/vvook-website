"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const SPEEDS = [0.5, 1, 0.4, 0.6];

export default function CardReveal() {
	useGSAP(() => {
		const cards = gsap.utils.toArray<HTMLElement>(".card-reveal").filter((card) => card.offsetParent !== null);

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
	});

	return null;
}
