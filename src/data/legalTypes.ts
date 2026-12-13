export type Locale = "en" | "de";

export type LegalSection = {
	id: string;
	number: number;
	title: Record<Locale, string>;
	clauses: Record<Locale, string>[];
};

export type LegalMeta = {
	title: Record<Locale, string[]>;
	version: Record<Locale, string>;
};
