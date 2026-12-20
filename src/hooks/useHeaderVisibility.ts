"use client";

import { useEffect, useRef, useState } from "react";

const HIDE_THRESHOLD = 80; // px scrolled before hiding kicks in — avoids flicker right at the top

// Scroll-position-based: any component calling this reacts to the same signal
// independently, so the header and other scroll-synced UI (e.g. a language switch)
// stay in lockstep without needing to share state directly.
export function useHeaderVisibility() {
	const [hidden, setHidden] = useState(false);
	const lastY = useRef(0);

	useEffect(() => {
		const onScroll = () => {
			const y = window.scrollY;
			if (y < HIDE_THRESHOLD) setHidden(false);
			else if (y > lastY.current) setHidden(true); // scrolling down
			else if (y < lastY.current) setHidden(false); // scrolling up
			lastY.current = y;
		};
		window.addEventListener("scroll", onScroll, { passive: true });
		return () => window.removeEventListener("scroll", onScroll);
	}, []);

	return hidden;
}
