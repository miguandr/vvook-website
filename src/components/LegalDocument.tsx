"use client";

import { useEffect, useRef, useState } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Locale, LegalMeta, LegalSection } from "@/data/legalTypes";
import { useHeaderVisibility } from "@/hooks/useHeaderVisibility";

gsap.registerPlugin(ScrollToPlugin, ScrollTrigger);

const ACTIVATION_LINE = 160; // px from top — same reading line the sticky index bar's height implies

// Shared renderer for every legal page (Terms, Impressum, Privacy) — same title/version/§N
// section shape, language switch, and reveal. Each page just supplies its own meta + sections.
export default function LegalDocument({ meta, sections }: { meta: LegalMeta; sections: LegalSection[] }) {
	const [locale, setLocale] = useState<Locale>("en");
	const [activeId, setActiveId] = useState(sections[0]?.id);
	const sectionRefs = useRef<Record<string, HTMLDivElement>>({});
	const switchRef = useRef<HTMLDivElement>(null);
	const hidden = useHeaderVisibility();

	useGSAP(() => {
		gsap.to(switchRef.current, { y: hidden ? -150 : 0, duration: 0.5, ease: "power2.inOut" });
	}, [hidden]);

	// Scroll-spy: on every scroll, the active section is the last one whose top
	// has crossed the activation line — robust to short sections, unlike per-section
	// "is it centered" triggers, which can skip a short section entirely.
	useEffect(() => {
		if (sections.length === 0) return; // placeholder page, no content yet
		const onScroll = () => {
			let current = sections[0]?.id;
			for (const section of sections) {
				const el = sectionRefs.current[section.id];
				if (el && el.getBoundingClientRect().top <= ACTIVATION_LINE) current = section.id;
			}
			setActiveId(current);
		};
		onScroll();
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, [sections]);

	useGSAP(() => {
		if (sections.length === 0) return; // placeholder page, no content yet
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const items = gsap.utils.toArray<HTMLElement>(".legal-section");
		if (reduced) {
			gsap.set(items, { opacity: 1, y: 0 });
			return;
		}
		gsap.set(items, { opacity: 0, y: 16 });
		items.forEach((el) => {
			gsap.to(el, {
				opacity: 1,
				y: 0,
				duration: 0.8,
				ease: "power3.out",
				scrollTrigger: { trigger: el, start: "top 90%", once: true },
			});
		});
	}, [sections]);

	const scrollToSection = (id: string) => {
		const el = sectionRefs.current[id];
		if (!el) return;
		gsap.to(window, {
			scrollTo: { y: el, offsetY: ACTIVATION_LINE - 24 },
			duration: 0.8,
			ease: "power2.inOut",
		});
	};

	return (
		<main className="bg-vvook-black min-h-dvh pt-28 px-gutter">
			{/* Language switch */}
			<div ref={switchRef} className="fixed top-14 right-gutter z-20 flex flex-col items-end gap-1 font-mono text-step-menu uppercase">
				<button onClick={() => setLocale("de")} className="flex items-center gap-1.5">
					{locale === "de" && <span className="text-white">•</span>}
					<span className={locale === "de" ? "text-white" : "text-vvook-grey"}>DE</span>
				</button>
				<button onClick={() => setLocale("en")} className="flex items-center gap-1.5">
					{locale === "en" && <span className="text-white">•</span>}
					<span className={locale === "en" ? "text-white" : "text-vvook-grey"}>EN</span>
				</button>
			</div>

			{/* Title */}
			<h1 className="font-serif uppercase text-step-2 pt-terms-top leading-[1.15] px-gutter">
				{meta.title[locale].map((line, i) => (
					<span key={i} className="block text-vvook-white">{line}</span>
				))}
			</h1>
			<p className="font-mono uppercase text-step-menu text-vvook-grey mt-2 px-gutter">{meta.version[locale]}</p>

			{/* Sections */}
			<div className="flex flex-col gap-10 gap-x-gutter mt-12 pb-16">
				{sections.map((section) => (
					<div
						key={section.id}
						ref={(el) => { if (el) sectionRefs.current[section.id] = el; }}
						className="legal-section max-w-terms-content flex flex-col gap-2 px-gutter"
					>
						<h2 className="font-mono uppercase text-step-0 text-vvook-grey">
							{section.title[locale].map((line, i) => (
								<span key={i} className="block">
									{i === 0 && !section.plain ? `§${section.number} ${line}` : line}
								</span>
							))}
						</h2>
						{section.clauses.map((clause, i) => (
							<p key={i} className="font-mono normal-case text-step-0 text-white leading-normal whitespace-pre-line">
								{!section.plain && <span className="text-vvook-grey">({i + 1})</span>} {clause[locale]}
							</p>
						))}
					</div>
				))}
			</div>
		</main>
	);
}
