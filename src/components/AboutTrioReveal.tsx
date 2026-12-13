"use client";

import { useRef } from "react";
import Image from "next/image";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

const REFERENCE_WIDTH = 1352;
const MIN_WIDTH = 1024;
const MAX_WIDTH = 1920;
const MAX_BLUR = 10;

function blurForRatio(ratio: number) {
	if (ratio < 0.25) return Math.min(MAX_BLUR, MAX_BLUR * (1 - ratio / 0.25));
	if (ratio > 0.75) return Math.min(MAX_BLUR, MAX_BLUR * ((ratio - 0.75) / 0.25));
	return 0;
}

function applyFocusBlur(scope: HTMLElement) {
	const lines = gsap.utils.toArray<HTMLElement>(".trio-pair p", scope);
	lines.forEach((el) => {
		const rect = el.getBoundingClientRect();
		const ratio = (rect.top + rect.height / 2) / window.innerHeight;
		gsap.set(el, { filter: `blur(${blurForRatio(ratio)}px)` });
	});
}

// Same lerp technique as the desktop ticker below (current chases target each frame),
// applied per element so the blur eases toward its target instead of snapping to it
// on every scroll update.
function createSmoothFocusBlur(scope: HTMLElement, lerpFactor = 0.12) {
	const current = new Map<Element, number>();
	return function tick() {
		const lines = gsap.utils.toArray<HTMLElement>(".trio-pair p", scope);
		lines.forEach((el) => {
			const rect = el.getBoundingClientRect();
			const ratio = (rect.top + rect.height / 2) / window.innerHeight;
			const target = blurForRatio(ratio);
			const prev = current.get(el) ?? target;
			let next = prev + (target - prev) * lerpFactor;
			if (Math.abs(target - next) < 0.15) next = target; // snap once close enough — a pure lerp never fully reaches 0
			current.set(el, next);
			gsap.set(el, { filter: `blur(${next}px)` });
		});
	};
}

function revealPhoto(photoEls: HTMLElement[]) {
	if (photoEls.length === 0) return;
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

export default function AboutTrioReveal() {
	const containerRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		const container = containerRef.current;
		if (!container) return;

		const mm = gsap.matchMedia();

		mm.add(
			{
				isMobile: "(max-width: 1023px)",
				isDesktop: "(min-width: 1024px)",
				isReducedMotion: "(prefers-reduced-motion: reduce)",
			},
			(context) => {
				const { isMobile, isReducedMotion } = context.conditions as { isMobile: boolean; isReducedMotion: boolean };

				const panelEls = gsap.utils.toArray<HTMLElement>(".trio-panel", container).filter((el) => el.offsetParent !== null);

				if (isMobile) {
					// Mobile/tablet: panel and photo are static — no reveal, no parallax, no zoom.
					// All the motion lives in the text: per-paragraph blur (focus) plus a subtle
					// vertical drift per pair, driven by normal page scroll.
					const pairEls = gsap.utils.toArray<HTMLElement>(".trio-pair", container).filter((el) => el.offsetParent !== null);
					pairEls.forEach((el) => {
						gsap.fromTo(el,
							{ y: 20 }, // mobile números, ajustables a mano
							{
								y: -60,
								ease: "none",
								scrollTrigger: {
									trigger: el,
									start: "top bottom",
									end: "bottom top",
									scrub: true },
							}
						);
					});

					if (isReducedMotion) return; // scroll-scrubbed drift stays (user-driven); the free-running blur ticker doesn't

					// Forces each blurred line onto its own stable compositing layer — a hypothesis for
					// the vertical seam artifact on white backgrounds (Chromium sometimes clips the
					// blur's feathered edge at the layer boundary instead of letting it fall off naturally).
					// Needs visual confirmation on a real phone before we can call this fixed.
					const lines = gsap.utils.toArray<HTMLElement>(".trio-pair p", container).filter((el) => el.offsetParent !== null);
					gsap.set(lines, { willChange: "filter" });

					const smoothBlurTick = createSmoothFocusBlur(container);
					let blurActive = false;
					const visibility = ScrollTrigger.create({
						trigger: container,
						start: "top bottom",
						end: "bottom top",
						onToggle: (self) => {
							if (self.isActive && !blurActive) {
								gsap.ticker.add(smoothBlurTick);
								blurActive = true;
							} else if (!self.isActive && blurActive) {
								gsap.ticker.remove(smoothBlurTick);
								blurActive = false;
							}
						},
					});

					return () => {
						if (blurActive) gsap.ticker.remove(smoothBlurTick);
						visibility.kill();
					};
				} else {
					// Desktop: unchanged — photo reveal + zoom, opacity/parallax on the panel, then the infinite cycling ticker
					const photoEls = gsap.utils.toArray<HTMLElement>(".trio-rise", container).filter((el) => el.offsetParent !== null);
					revealPhoto(photoEls);

					if (panelEls.length > 0) {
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

					const windowEls = gsap.utils.toArray<HTMLElement>(".trio-credits-window", container).filter((el) => el.offsetParent !== null);
					const panelEl = windowEls[0];
					const trackEls = gsap.utils.toArray<HTMLElement>(".trio-text-track", container).filter((el) => el.offsetParent !== null);
					const trackEl = trackEls[0];
					let cleanupWheel = () => {};

					const w = Math.min(MAX_WIDTH, Math.max(MIN_WIDTH, window.innerWidth));
					const scale = w / REFERENCE_WIDTH;

					if (panelEl && trackEl) {
						const wrapLength = trackEl.scrollHeight;
						let target = window.innerHeight * 0.2;
						let current = target;
						const LERP_FACTOR = 0.08;
						const IDLE_SPEED = isReducedMotion ? 0 : 0.5 * scale; // reduced motion: no autoplay, wheel/drag still work
						const WHEEL_SENSITIVITY = 0.1;
						const DRAG_SENSITIVITY = 1.5;

						let speed = IDLE_SPEED;
						let hovering = false;
						let dragging = false;
						let lastPointerY = 0;
						const HOVER_SPEED = IDLE_SPEED * 0.25;

						const onWheel = (e: WheelEvent) => {
							e.preventDefault();
							target += e.deltaY * WHEEL_SENSITIVITY;
						};
						const onEnter = () => { hovering = true; };
						const onLeave = () => { hovering = false; };

						const onPointerDown = (e: PointerEvent) => {
							if (e.pointerType === "mouse") return; // mouse already has wheel
							dragging = true;
							lastPointerY = e.clientY;
							try {
								panelEl.setPointerCapture(e.pointerId);
							} catch {
								// pointer already released — drag still works, just won't follow the finger past the panel's edge
							}
						};
						const onPointerMove = (e: PointerEvent) => {
							if (!dragging) return;
							e.preventDefault();
							target += (lastPointerY - e.clientY) * DRAG_SENSITIVITY;
							lastPointerY = e.clientY;
						};
						const onPointerUp = () => { dragging = false; };

						panelEl.addEventListener("wheel", onWheel, { passive: false });
						panelEl.addEventListener("pointerenter", onEnter);
						panelEl.addEventListener("pointerleave", onLeave);
						panelEl.addEventListener("pointerdown", onPointerDown);
						panelEl.addEventListener("pointermove", onPointerMove, { passive: false });
						panelEl.addEventListener("pointerup", onPointerUp);
						panelEl.addEventListener("pointercancel", onPointerUp);

						const tick = () => {
							const idle = dragging ? 0 : (hovering ? HOVER_SPEED : IDLE_SPEED);
							speed += (idle - speed) * 0.04;
							target += speed;
							current += (target - current) * LERP_FACTOR;
							const wrapped = ((current % wrapLength) + wrapLength) % wrapLength;
							gsap.set(trackEl, { y: -wrapped });
							applyFocusBlur(container);
						};
						let tickActive = false;
						const visibility = ScrollTrigger.create({
							trigger: container,
							start: "top bottom",
							end: "bottom top",
							onToggle: (self) => {
								if (self.isActive && !tickActive) {
									gsap.ticker.add(tick);
									tickActive = true;
								} else if (!self.isActive && tickActive) {
									gsap.ticker.remove(tick);
									tickActive = false;
								}
							},
						});

						cleanupWheel = () => {
							panelEl.removeEventListener("wheel", onWheel);
							panelEl.removeEventListener("pointerenter", onEnter);
							panelEl.removeEventListener("pointerleave", onLeave);
							panelEl.removeEventListener("pointerdown", onPointerDown);
							panelEl.removeEventListener("pointermove", onPointerMove);
							panelEl.removeEventListener("pointerup", onPointerUp);
							panelEl.removeEventListener("pointercancel", onPointerUp);
							if (tickActive) gsap.ticker.remove(tick);
							visibility.kill();
						};
					}

					return () => cleanupWheel();
				}
			}
		);
	}, { scope: containerRef });

	return (
		<div ref={containerRef}>
			{/* Mobile/Tablet */}
			<section className="trio-panel bg-vvook-white mt-22 md:mt-45 pt-16 pl-16 md:pl-36 lg:hidden">
				<div className="trio-pair flex flex-col gap-[clamp(5.625rem,4.27rem+6.024vw,8.125rem)] md:gap-20">
					<p className="font-title text-black">
						FOR US,
						<br/>
						SUCCESSFUL
						<br/>
						REPRESENTATION
						<br/>
						IS MORE THAN
						<br/>
						BOOKINGS.
					</p>
					<p className="max-w-[clamp(8.125rem,-8.48rem+73.81vw,10.0625rem)] ml-[clamp(9.13rem,-11.72rem+82.967vw,28.00rem)] mb-[clamp(3.375rem,2.562rem+3.614vw,4.875rem)] font-body text-black
						md:max-w-50 md:ml-88">
						RATHER THAN CHASING
						QUICK SUCCESS, WE TAKE
						THE TIME TO UNDERSTAND
						EACH TALENT AND DEVELOP
						THEIR POTENTIAL,
						BUILDING A CLEAR AND
						SUSTAINABLE PATH WITHIN
						THE INDUSTRY.
					</p>
				</div>
			</section>

			<div className="md:grid md:grid-cols-2 md:items-center lg:hidden">
				<div className="trio-rise md:order-2">
					<Image
						src="/vvook-trio-mobile.jpg"
						width={362}
						height={530}
						alt="Three Vvook models"
						className="block ml-auto w-[min(90.05vw,691px)] h-[min(131.84vw,1011px)]
							md:ml-0 md:h-auto md:aspect-362/530"
					/>
				</div>
				<section className="px-gutter mt-12 md:translate-y-12 md:order-1">
					<div className="trio-pair flex flex-col gap-16 md:gap-38">
						<p className="font-title text-white">
							OUR APPROACH
							<br/>
							IS PERSONAL,
							<br/>
							<span>STRATEGIC</span>{" "}
							<span className="text-[12px]">
								AND
							</span>
							<br/>
							SELECTIVE.
						</p>
						<p className="ml-[clamp(14.00rem,-4.95rem+75.410vw,31.25rem)] max-w-32.5 md:ml-46 mb-13.5 font-body text-white">
							WE SUPPORT OUR
							MODELS FROM THEIR
							FIRST STEPS,
							POSITION THEM
							THOUGHTFULLY IN THE
							GERMAN AND
							INTERNATIONAL
							MARKET, AND STAY
							CLOSE AND HONEST
							WITH THE PEOPLE
							<br/>
							WE REPRESENT
						</p>
					</div>
				</section>
			</div>

			{/* Desktop/Tablet */}
			<section className="trio-section hidden lg:grid mt-34 lg:grid-cols-2">
				<div className="trio-rise overflow-hidden mask-[linear-gradient(to_bottom,transparent,black_12%,black_65%,transparent)] relative w-[40vw] h-[55.6vw]">
					<Image
						src="/vvook-trio-desktop.jpg"
						priority
						alt="Three Vvook models"
						fill
						sizes="40vw"
						className="object-cover object-top"
					/>
				</div>
				<div className="trio-panel relative bg-vvook-white h-[55.6vw]">
					<div className="trio-credits-window absolute left-0 inset-0 overflow-hidden touch-none">

						<div className="trio-text-track flex flex-col gap-[20vh]">
							<div className="h-[55.6vw] shrink-0" aria-hidden="true" />
							{/* par 1 */}
							<div className="trio-pair relative h-[clamp(175.4px,19.13vw,339px)]">
								<p className="absolute left-[clamp(92.7px,9.06vw,174px)] top-0 font-title text-black max-w-[min(36.2vw,695px)]">
									FOR US, SUCCESSFUL<br/>REPRESENTATION IS<br/>MORE THAN BOOKINGS
								</p>
								<p className="absolute left-[clamp(251.1px,24.54vw,471px)] top-[clamp(128.6px,12.57vw,241.2px)] font-body text-[14px] text-black max-w-[clamp(189.6px,18.52vw,280px)]">
									RATHER THAN CHASING QUICK SUCCESS, WE TAKE THE TIME TO UNDERSTAND EACH TALENT AND DEVELOP THEIR POTENTIAL, BUILDING A CLEAR AND SUSTAINABLE PATH WITHIN THE INDUSTRY.
								</p>
							</div>

							{/* par 2 */}
							<div className="trio-pair relative h-[clamp(175.4px,19.13vw,339px)]">
								<p className="absolute left-[clamp(92.7px,9.06vw,174px)] top-0 font-title text-black max-w-[min(36.2vw,695px)]">
									OUR APPROACH
									<br/>
									IS PERSONAL,
									<br/>
									<span>STRATEGIC</span>{" "}
									<span className="text-[14px]">
										AND
									</span>
									<br/>
									SELECTIVE.
								</p>
								{/* este título tiene una línea más que el del par 1 (4 vs 3) — se compensa sumando
									una line-height de font-title (0.85 × --text-step-2) al offset compartido,
									para que el hueco título→párrafo quede igual en los dos pares a cualquier ancho */}
								<p className="absolute left-[clamp(251.1px,24.54vw,471px)] top-[calc(clamp(128.6px,12.57vw,241.2px)+(var(--text-step-2)*0.85))] font-body text-[14px] text-black max-w-[clamp(203.2px,19.84vw,300px)]">
									WE SUPPORT OUR MODELS FROM THEIR FIRST STEPS, POSITION THEM THOUGHTFULLY IN THE GERMAN AND INTERNATIONAL MARKET, AND STAY CLOSE AND HONEST WITH THE PEOPLE WE REPRESENT
								</p>
							</div>
							<div aria-hidden="true" />  {/* el gap de ARRIBA de este genera el "silencio" antes de que vuelva el par 1 */}

						</div>
					</div>
				</div>
			</section>
		</div>
	);
}
