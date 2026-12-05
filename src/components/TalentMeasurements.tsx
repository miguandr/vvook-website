"use client";

import { useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";

export default function TalentMeasurements({
	height, chest, waist, hips, shoes, extraLabel, extraValue,
}: {
	height?: string | number | null;
	chest?: string | number | null;
	waist?: string | number | null;
	hips?: string | number | null;
	shoes?: string | number | null;
	extraLabel: string;
	extraValue?: string | number | null;
}) {
	const rootRef = useRef<HTMLDivElement>(null);

	useGSAP(() => {
		const items = gsap.utils.toArray<HTMLElement>(".measurement-item");
		gsap.from(items, { y: 12, opacity: 0, duration: 1, ease: "power3.out", stagger: { each: 0.04, from: "edges" }, delay: 1. });

	}, { scope: rootRef });

	return (
		<div ref={rootRef} className={`grid ${extraValue != null ? "grid-cols-6" : "grid-cols-5"} justify-items-center max-w-md mx-auto mt-8 mb-4 font-menu text-[12px] text-center justify-center text-vvook-grey
			md:max-w-2xl md:gap-x-[clamp(92px,44.5px+4.64vw,128px)] md:mt-[clamp(32.00px,-27.29px+3.922vw,48.00px)] md:text-[clamp(12.00px,9.71px+0.223vw,14.00px)]
			lg:max-w-md lg:mb-2`}>
			<div className="measurement-item"><p>Height</p><p>{height}</p></div>
			<div className="measurement-item"><p>Chest</p><p>{chest}</p></div>
			<div className="measurement-item"><p>Waist</p><p>{waist}</p></div>
			<div className="measurement-item"><p>Hips</p><p>{hips}</p></div>
			<div className="measurement-item"><p>Shoes</p><p>{shoes}</p></div>
			{extraValue != null && (
				<div className="measurement-item"><p>{extraLabel}</p><p>{extraValue}</p></div>
			)}
		</div>
	);
}
