import LegalDocument from "./LegalDocument";
import { termsMeta, termsSections } from "@/data/termsContent";

export default function TermsContent() {
	return <LegalDocument meta={termsMeta} sections={termsSections} />;
}
