"use client";

import { useEffect, useRef } from "react";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import LogoMark from "./LogoMark";
import Link from "next/link";


export default function ContactReveal({ className = "" }: { className?: string }) {
	const rootRef = useRef<HTMLAnchorElement>(null);
	const circleRef = useRef<HTMLDivElement>(null);
	const logoRef = useRef<HTMLDivElement>(null);
	const canvasRef = useRef<HTMLCanvasElement>(null);

	// Film grain: redraw random pixels a few times a second; mix-blend-mode makes it
	// read as flicker rather than a flat static texture.
	useEffect(() => {
		const canvas = canvasRef.current;
		const ctx = canvas?.getContext("2d");
		if (!canvas || !ctx) return;
		canvas.width = 256;
		canvas.height = 256;
		const interval = setInterval(() => {
			const image = ctx.createImageData(256, 256);
			for (let i = 0; i < image.data.length; i += 4) {
				const v = Math.random() * 255;
				image.data[i] = image.data[i + 1] = image.data[i + 2] = v;
				image.data[i + 3] = 255;
			}
			ctx.putImageData(image, 0, 0);
		}, 1000 / 12);
		return () => clearInterval(interval);
	}, []);

	useGSAP(() => {
		const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
		const finalRadius = rootRef.current!.clientWidth / 2;

		circleRef.current!.style.setProperty("--soft", "22px");
		canvasRef.current!.style.setProperty("--soft", "22px");
		const setRadius = (r: number) => {
			circleRef.current!.style.setProperty("--r", `${r}px`);
			canvasRef.current!.style.setProperty("--r", `${r}px`);
		};

		if (reduced) {
			setRadius(finalRadius);
			gsap.set(logoRef.current, { filter: "blur(0px)", scale: 1, opacity: 1 });
			gsap.set(canvasRef.current, { opacity: 0.07 });
			return;
		}

		setRadius(0);
		gsap.set(logoRef.current, { filter: "blur(28px)", scale: 1.25, opacity: 0 });
		gsap.set(canvasRef.current, { opacity: 0 });

		const s = { r: 0 };
		gsap.timeline()
			.to(s, {
				r: finalRadius,
				duration: 0.5,
				ease: "circ.Out",
				onUpdate: () => setRadius(s.r),
			}, 0)
			.to(logoRef.current, { opacity: 1, filter: "blur(0px)", scale: 1, duration: 1.2, ease: "power3.out" }, 0.25)
			.to(canvasRef.current, { opacity: 0.17, duration: 1 }, 0.3);
	}, []);

	return (
		<Link
			href="/"
			ref={rootRef}
			aria-label="Vvook Management home"
			className={`relative block aspect-square w-[min(59.2vw,238px)] md:w-[min(38vw,460px)] active:animate-focus-pull ${className}`}
		>
			<div ref={circleRef} className="contact-circle absolute inset-0 bg-vvook-yellow" />
			<canvas ref={canvasRef} className="contact-circle absolute inset-0 w-full h-full mix-blend-overlay pointer-events-none" />
			<div ref={logoRef} className="absolute inset-0 flex items-center justify-center">
				<div className="w-[86.4%]"><LogoMark color="text-vvook-black" /></div>
			</div>
		</Link>
	);
}
