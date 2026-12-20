import PrivacyContent from "@/components/PrivacyContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Privacy Policy — Vvook Management",
};

export default function Privacy() {
	return <PrivacyContent />;
}
