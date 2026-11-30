"use client";

import { useEffect } from "react";
import gsap from "gsap";
import { ScrollToPlugin } from "gsap/ScrollToPlugin";

gsap.registerPlugin(ScrollToPlugin);

export default function ScrollToBottom() {
	useEffect(() => {
		const id = setTimeout(() => {
			gsap.to(window, {
				scrollTo: { y: document.body.scrollHeight },
				duration: 1.2,
				ease: "power1.inOut",
			});
		}, 300);
		return () => clearTimeout(id);
	}, []);

	return null;
}
