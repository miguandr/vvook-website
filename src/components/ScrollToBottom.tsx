"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

export default function ScrollToBottom() {
	useEffect(() => {
		window.scrollTo(0, 0);
		const id = setTimeout(() => {
			gsap.to(window, {
				scrollTo: { y: document.body.scrollHeight },
				duration: 0.8,
				ease: "power1.in",
			});
		}, 300);
		return () => clearTimeout(id);
	}, []);

	return null;
}
