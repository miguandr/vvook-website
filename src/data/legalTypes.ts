export type Locale = "en" | "de";

export type LegalSection = {
	id: string;
	number: number;
	// Array of forced lines, same convention as LegalMeta.title — most sections are
	// a single-element array, a few (like a long translated section label) need more.
	title: Record<Locale, string[]>;
	clauses: Record<Locale, string>[];
	// Impressum-style sections (a label + an address/contact block) aren't numbered
	// legal clauses — skip the "§N" and "(n)" numbering Terms/Privacy use.
	plain?: boolean;
};

export type LegalMeta = {
	title: Record<Locale, string[]>;
	version: Record<Locale, string>;
};
