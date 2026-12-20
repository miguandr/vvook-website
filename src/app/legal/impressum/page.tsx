import ImpressumContent from "@/components/ImpressumContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Impressum — Vvook Management",
};

export default function Impressum() {
	return <ImpressumContent />;
}
