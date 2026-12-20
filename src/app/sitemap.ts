import type { MetadataRoute } from "next";
import { getHomepageTalents } from "@/sanity/lib/getHomepageTalents";
import { SITE_URL } from "@/lib/site";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
	const talents = await getHomepageTalents();

	const staticRoutes: MetadataRoute.Sitemap = [
		{ url: SITE_URL, changeFrequency: "monthly", priority: 1 },
		{ url: `${SITE_URL}/about`, changeFrequency: "yearly", priority: 0.6 },
		{ url: `${SITE_URL}/contact`, changeFrequency: "yearly", priority: 0.5 },
	];

	const talentRoutes: MetadataRoute.Sitemap = talents.flatMap((t) =>
		t.slug?.current
			? [{ url: `${SITE_URL}/${t.slug.current}`, changeFrequency: "monthly" as const, priority: 0.8 }]
			: []
	);

	return [...staticRoutes, ...talentRoutes];
}
