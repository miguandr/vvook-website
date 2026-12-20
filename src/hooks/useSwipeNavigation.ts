"use client";

import { RefObject } from "react";
import { useGSAP } from "@gsap/react";

export function useSwipeNavigation(
	stageRef: RefObject<HTMLDivElement | null>,
	move: (dir: 1 | -1) => void,
	total: number,
	threshold = 40
) {
	useGSAP(() => {
		const el = stageRef.current;
		if (!el) return;
		let startX = 0;
		let locked = false;
		const onDown = (e: PointerEvent) => { startX = e.clientX; };
		const onUp = (e: PointerEvent) => {
			if (locked) return;
			const delta = e.clientX - startX;
			if (Math.abs(delta) < threshold) return;
			locked = true;
			move(delta < 0 ? 1 : -1);
			setTimeout(() => { locked = false; }, 500);
		};
		const onCancel = () => { startX = 0; }; // gesture interrupted by the browser — drop it, don't navigate
		const onKeyDown = (e: KeyboardEvent) => {
			if (e.key === "ArrowRight") move(1);
			else if (e.key === "ArrowLeft") move(-1);
		};
		el.addEventListener("pointerdown", onDown);
		el.addEventListener("pointerup", onUp);
		el.addEventListener("pointercancel", onCancel);
		el.addEventListener("keydown", onKeyDown);
		return () => {
			el.removeEventListener("pointerdown", onDown);
			el.removeEventListener("pointerup", onUp);
			el.removeEventListener("pointercancel", onCancel);
			el.removeEventListener("keydown", onKeyDown);
		};
	}, [total]);
}
