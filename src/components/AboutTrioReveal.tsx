"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export default function AboutTrioReveal() {
	useGSAP(() => {
		// la foto: entra sola, una vez, al asomar en pantalla
		const photoEls = gsap.utils.toArray<HTMLElement>(".trio-rise").filter((el) => el.offsetParent !== null);
		if (photoEls.length > 0) {
			gsap.set(photoEls, { y: 150, opacity: 0 });
			gsap.to(photoEls, {
				y: 0,
				opacity: 1,
				duration: 2,
				ease: "power2.out",
				scrollTrigger: {
					trigger: photoEls[0],
					start: "top 100%",
					once: true },
			});
		}

		// el panel blanco: sube de a poco, siguiendo el scroll
		const panelEls = gsap.utils.toArray<HTMLElement>(".trio-panel").filter((el) => el.offsetParent !== null);
		if (panelEls.length > 0) {
			gsap.set(panelEls, { y: 300, opacity: 0 });
			gsap.to(panelEls, {
				y: 0,
				opacity: 1,
				scrollTrigger: {
					trigger: panelEls[0],
					start: "top bottom",
					end: "top top",
					scrub: true },
			});
		}

		const sectionEls = gsap.utils.toArray<HTMLElement>(".trio-section").filter((el) => el.offsetParent !== null);
		if (sectionEls.length > 0) {
			ScrollTrigger.create({
				trigger: sectionEls[0],
				start: "top top",
				end: "+=800",
				pin: true,
				pinSpacing: true });
		}

		const textOutEls = gsap.utils.toArray<HTMLElement>(".trio-text-1").filter((el) => el.offsetParent !== null);
		const textInEls = gsap.utils.toArray<HTMLElement>(".trio-text-2").filter((el) => el.offsetParent !== null);

		if (textOutEls.length > 0) {
			gsap.set(textInEls, { y: 300 });

			gsap.to(textOutEls, {
				y: -400,
				ease: "none",
				scrollTrigger: {
					trigger: sectionEls[0],
					start: "top top",
					end: "+=800",
					scrub: true },
			});

			gsap.to(textInEls, {
				y: 0,
				ease: "none",
				scrollTrigger: {
					trigger: sectionEls[0],
					start: "top top",
					end: "+=800",
					scrub: true },
			});
		}
	});

	return null;
}
