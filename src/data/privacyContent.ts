import type { LegalMeta, LegalSection } from "./legalTypes";

// Pending content (adapting a general privacy policy to what the site actually does —
// see the audit earlier: no cookies, no analytics, no tracking, contact is mailto/tel only).
export const privacyMeta: LegalMeta = {
	title: {
		en: ["Privacy Policy"],
		de: ["Datenschutzerklärung"],
	},
	version: {
		en: "",
		de: "",
	},
};

export const privacySections: LegalSection[] = [];
