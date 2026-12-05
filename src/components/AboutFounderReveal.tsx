"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Image from "next/image";

gsap.registerPlugin(ScrollTrigger);

export default function AboutFounderReveal({ src, className = "", meet = 10 }: { src: string; className?: string; meet?: number }) {
	const rootRef = useRef<HTMLDivElement>(null);
	const zoomRef = useRef<HTMLDivElement>(null);
	const blackRef = useRef<HTMLDivElement>(null);
	const centerRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		// Below 1024px the matchMedia branch below never runs, so these two overlay
		// layers need a default collapsed state here — otherwise blackRef (a solid
		// bg-vvook-black div) has no clip-path at all and just covers the photo.
		gsap.set([blackRef.current, centerRef.current], { clipPath: "inset(50%)" });

		const mm = gsap.matchMedia();

		mm.add("(min-width: 1024px)", () => {
			const s = { edge: -2, inner: 50 };
			const render = () => {
				blackRef.current!.style.clipPath = `inset(${s.edge}%)`;
				centerRef.current!.style.clipPath = `inset(${s.inner}%)`;
			};
			render();

			const section = rootRef.current!.closest("section")!;
			const text = section.querySelector<HTMLElement>("[data-founder-text]");

			// 1. PIN only
			const pin = ScrollTrigger.create({
				trigger: section,
				start: "center center",
				end: "+=120%",
				pin: true,
			});

			// 2. ANIMATION: from when the section peeks in until the pin ends
			const tl = gsap.timeline({
				scrollTrigger: {
					trigger: section,
					start: "top 85%",
					end: () => pin.end,
					scrub: 1,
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
						ease: "power3.in",
						scrollTrigger: {
							trigger: text,
							start: "top 85%", // when the section is 30% inside the screen
							once: true,
						},
					}
				);
			}

			tl.to(s, { inner: meet, duration: 1.6, ease: "power4.inOut" }, 0)
			.to(s, { edge: meet + 1, duration: 1.7, ease: "power3.inOut" }, 0.40)
			.to(zoomRef.current, { scale: 1.16, duration: 1, ease: "power2.out" }, 1.1);
		});

		return () => mm.revert();
	}, [src]);
	return (
		<div ref={rootRef} className={`relative aspect-582/850 lg:aspect-682/850 overflow-hidden bg-vvook-black ${className}`}>
			<div ref={zoomRef} className="absolute inset-0 origin-center">
				<Image src={src} alt="" fill sizes="40vw" className="object-cover object-bottom" />
				<div ref={blackRef} className="absolute inset-0 bg-vvook-black" />
				<div ref={centerRef} className="absolute inset-0">
					<Image src={src} alt="" fill sizes="40vw" className="object-cover object-bottom" />
				</div>
			</div>
		</div>
	);
}

