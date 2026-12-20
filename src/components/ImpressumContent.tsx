import LegalDocument from "./LegalDocument";
import { impressumMeta, impressumSections } from "@/data/impressumContent";

export default function ImpressumContent() {
	return <LegalDocument meta={impressumMeta} sections={impressumSections} />;
}
