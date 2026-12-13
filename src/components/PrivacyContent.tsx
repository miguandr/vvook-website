import LegalDocument from "./LegalDocument";
import { privacyMeta, privacySections } from "@/data/privacyContent";

export default function PrivacyContent() {
	return <LegalDocument meta={privacyMeta} sections={privacySections} />;
}
