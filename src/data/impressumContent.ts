import type { LegalMeta, LegalSection } from "./legalTypes";

export const impressumMeta: LegalMeta = {
	title: {
		en: ["Legal Notice"],
		de: ["Impressum"],
	},
	version: {
		en: "",
		de: "",
	},
};

export const impressumSections: LegalSection[] = [
	{
		id: "info",
		number: 1,
		plain: true,
		title: {
			en: ["Information pursuant to Section 5", "of the German Digital Services Act (DDG)"],
			de: ["Angaben gemäß § 5 DDG"],
		},
		clauses: [
			{
				en: "Vvook Management\nOwner: Boris Kralj\nGoltzstr. 25\n10781 Berlin\nGermany",
				de: "Vvook Management\nInhaber: Boris Kralj\nGoltzstr. 25\n10781 Berlin\nDeutschland",
			},
		],
	},
	{
		id: "contact",
		number: 2,
		plain: true,
		title: { en: ["Contact"], de: ["Kontakt"] },
		clauses: [
			{
				en: "E-Mail: info@boriskralj.de",
				de: "E-Mail: info@boriskralj.de",
			},
		],
	},
	{
		id: "vat",
		number: 3,
		plain: true,
		title: {
			en: ["VAT Identification Number"],
			de: ["Umsatzsteuer-Identifikationsnummer"],
		},
		clauses: [
			{
				en: "Pursuant to Section 27a of the German VAT Act:\nDE247743833",
				de: "Gemäß § 27a Umsatzsteuergesetz:\nDE247743833",
			},
		],
	},
];
