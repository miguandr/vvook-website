import type { LegalMeta, LegalSection } from "./legalTypes";

export const privacyMeta: LegalMeta = {
	title: {
		en: ["Privacy Policy"],
		de: ["Datenschutzerklärung"],
	},
	version: {
		en: "Last updated: December 2026",
		de: "Stand: Dezember 2026",
	},
};

export const privacySections: LegalSection[] = [
	{
		id: "controller",
		number: 1,
		title: { en: ["Data Controller"], de: ["Verantwortlicher"] },
		clauses: [
			{
				en: "The data controller within the meaning of the General Data Protection Regulation (GDPR) is:\nVvook Management\nBoris Kralj\nGoltzstr. 25, 10781 Berlin\ninfo@boriskralj.de",
				de: "Verantwortlich für die Datenverarbeitung im Sinne der Datenschutz-Grundverordnung (DSGVO) ist:\nVvook Management\nBoris Kralj\nGoltzstr. 25, 10781 Berlin\ninfo@boriskralj.de",
			},
		],
	},
	{
		id: "general",
		number: 2,
		title: { en: ["General Information"], de: ["Allgemeine Hinweise"] },
		clauses: [
			{
				en: "This website serves to showcase Vvook Management, the models we represent and our professional services.",
				de: "Diese Website dient der Präsentation von Vvook Management, der von uns vertretenen Models sowie unserer Dienstleistungen.",
			},
			{
				en: "We do not collect personal data from website visitors for analytics, marketing or advertising purposes, nor do we create user profiles.",
				de: "Wir erheben keine personenbezogenen Daten unserer Website-Besucher zu Analyse-, Marketing- oder Werbezwecken und erstellen keine Nutzerprofile.",
			},
		],
	},
	{
		id: "hosting",
		number: 3,
		title: { en: ["Hosting and Technical Data"], de: ["Hosting und technische Daten"] },
		clauses: [
			{
				en: "When you visit our website, technically necessary data is processed by our hosting provider. This may include your IP address, browser information, operating system, and the date and time of access.",
				de: "Beim Besuch unserer Website werden technisch erforderliche Daten durch unseren Hosting-Anbieter verarbeitet. Hierzu können insbesondere die IP-Adresse, Browserinformationen, das verwendete Betriebssystem sowie Datum und Uhrzeit des Zugriffs gehören.",
			},
			{
				en: "This processing is necessary to ensure the functionality, stability and security of our website and is based on Article 6(1)(f) of the GDPR.",
				de: "Die Verarbeitung dient der technischen Bereitstellung, Stabilität und Sicherheit der Website und erfolgt auf Grundlage von Art. 6 Abs. 1 lit. f DSGVO.",
			},
			{
				en: "Our website is hosted by the following provider:\nHost Europe GmbH, c/o Spaces, Gertrudenstraße 30–36, 50667 Cologne, Germany.",
				de: "Unsere Website wird bei folgendem Anbieter gehostet:\nHost Europe GmbH, c/o Spaces, Gertrudenstraße 30–36, 50667 Köln, Deutschland.",
			},
			{
				en: "Further information on data protection can be found at:\nhttps://www.hosteurope.de/en/terms-and-conditions/privacy/",
				de: "Weitere Informationen zum Datenschutz finden Sie unter:\nhttps://www.hosteurope.de/AGB/Datenschutzerklaerung/",
			},
		],
	},
	{
		id: "cookies",
		number: 4,
		title: { en: ["Cookies and Tracking"], de: ["Cookies und Tracking"] },
		clauses: [
			{
				en: "This website does not use analytics, marketing or tracking cookies. Where strictly necessary cookies are used, they serve exclusively to ensure the proper functioning of the website.",
				de: "Diese Website verwendet keine Analyse-, Marketing- oder Tracking-Cookies. Soweit technisch notwendige Cookies eingesetzt werden, dienen diese ausschließlich der Funktionsfähigkeit der Website.",
			},
		],
	},
	{
		id: "contact",
		number: 5,
		title: { en: ["Contacting Us"], de: ["Kontaktaufnahme"] },
		clauses: [
			{
				en: "If you contact us by email, any personal data you provide will be processed solely for the purpose of responding to your enquiry and, where applicable, taking pre-contractual steps or fulfilling contractual obligations.",
				de: "Wenn Sie uns per E-Mail kontaktieren, werden die von Ihnen übermittelten personenbezogenen Daten ausschließlich zur Bearbeitung Ihrer Anfrage und gegebenenfalls zur Durchführung vorvertraglicher oder vertraglicher Maßnahmen verarbeitet.",
			},
			{
				en: "The legal basis for this processing is Article 6(1)(b) or Article 6(1)(f) of the GDPR.",
				de: "Rechtsgrundlage ist Art. 6 Abs. 1 lit. b oder lit. f DSGVO.",
			},
			{
				en: "Providing this information is voluntary but may be necessary for us to respond to your enquiry.",
				de: "Die Bereitstellung dieser Daten ist freiwillig, kann jedoch für die Bearbeitung Ihrer Anfrage erforderlich sein.",
			},
			{
				en: "Personal data will be deleted once it is no longer required for its intended purpose, unless statutory retention obligations apply.",
				de: "Die Daten werden gelöscht, sobald sie für den jeweiligen Zweck nicht mehr erforderlich sind und keine gesetzlichen Aufbewahrungspflichten bestehen.",
			},
		],
	},
	{
		id: "links",
		number: 6,
		title: { en: ["External Links"], de: ["Externe Links"] },
		clauses: [
			{
				en: "Our website may contain links to external websites and social media platforms. The respective operators are responsible for the processing of personal data on their websites.",
				de: "Unsere Website kann Links zu externen Websites und sozialen Netzwerken enthalten. Für die Datenverarbeitung auf diesen Websites sind die jeweiligen Betreiber verantwortlich.",
			},
		],
	},
	{
		id: "rights",
		number: 7,
		title: { en: ["Your Rights"], de: ["Ihre Rechte"] },
		clauses: [
			{
				en: "Under applicable data protection legislation, you have the right to:",
				de: "Sie haben im Rahmen der gesetzlichen Bestimmungen das Recht auf:",
			},
			{ en: "Access your personal data", de: "Auskunft über Ihre personenbezogenen Daten" },
			{ en: "Request the correction of inaccurate data", de: "Berichtigung unrichtiger Daten" },
			{ en: "Request the deletion of your data", de: "Löschung Ihrer Daten" },
			{ en: "Restrict the processing of your data", de: "Einschränkung der Verarbeitung" },
			{ en: "Data portability", de: "Datenübertragbarkeit" },
			{ en: "Object to the processing of your data", de: "Widerspruch gegen die Verarbeitung" },
			{
				en: "Withdraw any consent previously given, with effect for the future",
				de: "Widerruf einer gegebenenfalls erteilten Einwilligung mit Wirkung für die Zukunft",
			},
			{
				en: "You also have the right to lodge a complaint with a data protection supervisory authority.",
				de: "Darüber hinaus haben Sie das Recht, sich bei einer Datenschutzaufsichtsbehörde zu beschweren.",
			},
		],
	},
	{
		id: "automated",
		number: 8,
		title: { en: ["Automated Decision-Making"], de: ["Automatisierte Entscheidungsfindung"] },
		clauses: [
			{
				en: "We do not use automated decision-making or profiling.",
				de: "Eine automatisierte Entscheidungsfindung einschließlich Profiling findet nicht statt.",
			},
		],
	},
];
