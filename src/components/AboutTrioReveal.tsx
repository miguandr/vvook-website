"use client";

import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REFERENCE_WIDTH = 1352;
const MIN_WIDTH = 1024;
const MAX_WIDTH = 1920;
const MAX_BLUR = 10;

export default function AboutTrioReveal() {
	useGSAP(() => {
		// Trio Photo
		const photoEls = gsap.utils.toArray<HTMLElement>(".trio-rise").filter((el) => el.offsetParent !== null);
		if (photoEls.length > 0) {
			gsap.set(photoEls, { y: -200, opacity: 0 });
			gsap.to(photoEls, {
				y: 0,
				opacity: 1,
				duration: 3.5,
				ease: "power4.out",
				scrollTrigger: {
					trigger: photoEls[0],
					start: "top 85%",
					once: true },
			});
			photoEls.forEach((el) => {
				const img = el.querySelector("img"); // the <img> that Next's <Image> creates inside
				if (!img) return;
				gsap.fromTo(img,
					{ scale: 1 },
					{
						scale: 1.12,
						ease: "none",
						transformOrigin: "50% 40%", // zoom toward the faces, not toward the center of the photo
						scrollTrigger: {
							trigger: el,
							start: "top bottom",   // from the moment it enters from below…
							end: "bottom top",     // …until it leaves at the top
							scrub: 1.2,              // 1 s of delay: smooths the movement, feels "heavier"
						},
					}
				);
			});
		}

		// White Panel
		const panelEls = gsap.utils.toArray<HTMLElement>(".trio-panel").filter((el) => el.offsetParent !== null);
		if (panelEls.length > 0) {
		// opacidad: solo durante la entrada
			gsap.fromTo(panelEls,
				{ opacity: 0.5 },
				{
					opacity: 1,
					scrollTrigger: {
						trigger: panelEls[0],
						start: "top bottom",
						end: "top top",
						scrub: true },
				}
			);
			gsap.fromTo(panelEls,
				{ y: 250 },
				{
					y: -250,
					ease: "power1.in",
					scrollTrigger: {
						trigger: panelEls[0],
						start: 0,
						end: "top -70%",
						scrub: true },
				}
			);
		}


		const windowEls = gsap.utils.toArray<HTMLElement>(".trio-credits-window").filter((el) => el.offsetParent !== null);
		const panelEl = windowEls[0];
		const trackEls = gsap.utils.toArray<HTMLElement>(".trio-text-track").filter((el) => el.offsetParent !== null);
		const trackEl = trackEls[0];
		let cleanupWheel = () => {};

		function blurForRatio(ratio: number) {
			if (ratio < 0.25) return MAX_BLUR * (1 - ratio / 0.25);
			if (ratio > 0.75) return MAX_BLUR * ((ratio - 0.75) / 0.25);
			return 0;
		}

		function applyFocusBlur() {
			const lines = gsap.utils.toArray<HTMLElement>(".trio-pair p");
			lines.forEach((el) => {
				const rect = el.getBoundingClientRect();
				const ratio = (rect.top + rect.height / 2) / window.innerHeight;
				gsap.set(el, { filter: `blur(${blurForRatio(ratio)}px)` });
			});
		}

		const w = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, window.innerWidth));
		const scale = w / REFERENCE_WIDTH;

		if (panelEl && trackEl) {
			const wrapLength = trackEl.scrollHeight;
			let target = window.innerHeight * 0.2;
			let current = target;
			const LERP_FACTOR = 0.08;
			const IDLE_SPEED = 0.5 * scale;
			const WHEEL_SENSITIVITY = 0.1;


			let speed = IDLE_SPEED;
			let hovering = false;
			const HOVER_SPEED = IDLE_SPEED * 0.25;

			const onWheel = (e: WheelEvent) => {
				e.preventDefault();
				target += e.deltaY * WHEEL_SENSITIVITY;
			};
			const onEnter = () => { hovering = true; };  // NEW
			const onLeave = () => { hovering = false; }; // NEW
			panelEl.addEventListener("wheel", onWheel, { passive: false });
			panelEl.addEventListener("pointerenter", onEnter); // NEW
			panelEl.addEventListener("pointerleave", onLeave); // NEW

			const tick = () => {
				speed += ((hovering ? HOVER_SPEED : IDLE_SPEED) - speed) * 0.04;
				target += speed; // CHANGED — was "target += IDLE_SPEED"
				current += (target - current) * LERP_FACTOR;
				const wrapped = ((current % wrapLength) + wrapLength) % wrapLength;
				gsap.set(trackEl, { y: -wrapped });
				applyFocusBlur();
			};
			gsap.ticker.add(tick);

			cleanupWheel = () => {
				panelEl.removeEventListener("wheel", onWheel);
				panelEl.removeEventListener("pointerenter", onEnter); // NEW
				panelEl.removeEventListener("pointerleave", onLeave); // NEW
				gsap.ticker.remove(tick);
			};
		}

		return () => cleanupWheel();
	});

	return null;
}
