import ContactContent from "@/components/ContactContent";
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "Contact — Vvook Management",
	description: "Get in touch with Vvook Management, a Berlin-based model agency.",
};

export default function Contact() {
	return (
		<main className="bg-vvook-black min-h-dvh flex flex-col px-gutter">
			<ContactContent />
		</main>
	)
}
