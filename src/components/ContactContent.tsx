"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import Link from "next/link";
import ContactReveal from "@/components/ContactReveal";

export default function ContactContent() {
	const rootRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const titles = gsap.utils.toArray<HTMLElement>(".reveal-title");
		const details = gsap.utils.toArray<HTMLElement>(".reveal-detail");

		if (reduced) {
			gsap.set([...titles, ...details], { opacity: 1, y: 0 });
			return;
		}

		gsap.set([...titles, ...details], { opacity: 0, y: 12 });

		// Wave 1: header + titles, all together. Wave 2: the actual content, a beat later.
		gsap.timeline({ delay: 0.8 })
			.to(titles, { opacity: 1, y: 0, duration: 1, ease: "power3.out" }, 0)
			.to(details, { opacity: 1, y: 0, duration: 1, ease: "power4.out", stagger: 0.05 }, 0);
	}, { scope: rootRef });

	return (
		<div ref={rootRef} className="contents">

			{/* Circle + logo */}
			<div className="lg:hidden flex items-center justify-center mt-20 md:mt-46 mb-10 md:mb-20">
				<ContactReveal />
			</div>

			{/* Mobile Contact + Address + Legals */}
			<div className="flex flex-col items-center text-center gap-8 md:gap-10 font-menu text-[14px] lg:hidden">
				<div className="flex flex-col gap-1 items-center">
					<h1 className="reveal-title text-white">Contact</h1>
					<a href="tel:+491799921446" className="reveal-detail text-vvook-grey lg:pointer-events-none">
						+49 179 9921446
					</a>
					<a href="mailto:info@vvookmanagement.com" className="reveal-detail text-vvook-grey">
						info@vvookmanagement.com
					</a>
				</div>
				<div className="flex flex-col gap-2 items-center">
					<p className="reveal-title text-white">Address</p>
					<p className="reveal-detail text-vvook-grey text-center lg:text-right">Goltzstr. 25, 10781 Berlin</p>
				</div>
				<div className="flex flex-col gap-2 items-center">
					<p className="reveal-title text-white">Legals</p>
					<div className="reveal-detail">
						<Link href="/legal/impressum" className="font-menu text-[14px] text-vvook-grey">IMPRESSUM</Link>
						<span className="text-vvook-grey"> · </span>
						<Link href="/legal/privacy" className="font-menu text-[14px] text-vvook-grey">PRIVACY</Link>
						<span className="text-vvook-grey"> · </span>
						<Link href="/legal/terms" className="font-menu text-[14px] text-vvook-grey">TERMS</Link>
					</div>
				</div>
			</div>

			{/* Mobile  copyright + site credit  */}
			<div className="flex flex-col items-center text-center gap-6 font-menu text-[14px] mt-14 md:mt-auto md:pb-6 lg:hidden">
				<div className="flex items-end justify-between w-full text-step--1">
					<p className="reveal-detail text-vvook-grey">© Vvook Management 2026</p>
					<div className="flex items-baseline gap-1.5">
						<p className="reveal-title text-white">site by</p>
						<a
							href="https://www.linkedin.com/in/miguandr/"
							target="_blank"
							rel="noopener noreferrer"
							className="reveal-detail font-menu text-step--1 text-vvook-grey"
						>
							Miguel Andrade
						</a>
					</div>
				</div>
			</div>

			{/* Desktop: Logo / Contact + Address*/}
			<div className="hidden flex-1 mt-20 mb-8 lg:pb-[clamp(3.00rem,-2.71rem+8.929vw,8.00rem)] lg:grid lg:grid-cols-3 lg:items-center">
				<div className="hidden lg:flex lg:flex-col font-menu text-step-0">
					<h1 className="reveal-title text-white">Contact</h1>
					<a href="tel:+491799921446" className="reveal-detail text-vvook-grey lg:pointer-events-none">+49 179 9921446</a>
					<a href="mailto:info@vvookmanagement.com" className="reveal-detail text-vvook-grey">info@vvookmanagement.com</a>
				</div>

				<ContactReveal className="lg:justify-self-center" />

				<div className="hidden lg:flex flex-col items-end text-right font-menu text-step-0 uppercase">
					<p className="reveal-title text-white">Address</p>
					<p className="reveal-detail text-vvook-grey">Goltzstr. 25<br/> 10781 Berlin</p>
				</div>
			</div>

			{/* Desktop: Legals + copyright + site credit */}
			<div className="hidden lg:grid grid-cols-[1fr_auto_1fr] items-end font-menu text-step-0 uppercase mb-4">
				<div className="flex flex-col">
					<p className="reveal-title text-white">Legals</p>
					<div className="reveal-detail">
						<Link href="/legal/impressum" className="text-vvook-grey">Impressum</Link>
						<span className="text-vvook-grey"> · </span>
						<Link href="/legal/privacy" className="text-vvook-grey">Privacy</Link>
						<span className="text-vvook-grey"> · </span>
						<Link href="/legal/terms" className="text-vvook-grey">Terms</Link>
					</div>
				</div>
				<p className="reveal-detail text-vvook-grey">© Vvook Management 2026</p>
				<div className="flex flex-col items-end text-right">
					<p className="reveal-title text-white">Site by</p>
					<a
						href="https://www.linkedin.com/in/miguandr/"
						target="_blank"
						rel="noopener noreferrer"
						className="reveal-detail text-vvook-grey"
					>
						Miguel Andrade
					</a>
				</div>
			</div>
		</div>
	);
}
