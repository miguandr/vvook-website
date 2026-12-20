import { getTalentBySlug } from "@/sanity/lib/getTalentBySlug";
import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { urlFor } from "@/sanity/lib/image";
import GalleryCoverflow from "@/components/GalleryCoverFlow";
import ScrollToBottom from "@/components/ScrollToBottom";
import MobileGalleryFan from "@/components/MobileGalleryFan";
import TalentMeasurements from "@/components/TalentMeasurements";


type Params = Promise<{ slug: string }>;

export const revalidate = 60;

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
	const { slug } = await params;
	const talent = await getTalentBySlug(slug);
	if (!talent) return {};

	const title = `${talent.name} — Vvook Management`;
	const description = `${talent.name}, talent represented by Vvook Management, a Berlin-based model agency.`;
	const image = talent.gallery?.[0]
		? urlFor(talent.gallery[0]).width(1200).height(630).url()
		: undefined;

	return {
		title,
		description,
		openGraph: {
			title,
			description,
			images: image ? [{ url: image, width: 1200, height: 630 }] : undefined,
		},
	};
}

export default async function Page({ params }: {params: Params}) {
	const { slug } = await params;
	const talent = await getTalentBySlug(slug);
	if (!talent) { notFound(); }

	const extraLabel = talent.dress != null ? "Dress" : "Suit";
	const extraValue = talent.dress ?? talent.suit;
	const extraPhotos = talent.gallery?.slice(1) ?? [];
	const halfCount = Math.min(5, Math.ceil(extraPhotos.length / 2));
	const rightPhotos = extraPhotos.slice(0, halfCount);
	const leftPhotos = extraPhotos.slice(halfCount, halfCount * 2);
	const orderedGallery = talent.gallery?.[0]
		? [...[...leftPhotos].reverse(), talent.gallery[0], ...rightPhotos]
		: talent.gallery ?? [];

	return (
		<main className="pt-8 overflow-x-hidden">
			<ScrollToBottom />
			{/* Mobile/Tablet */}
			<div className="lg:hidden">
				<MobileGalleryFan
					photos={orderedGallery}
					name={talent.name ?? "Talent"}
					instagram={talent.instagram ?? undefined}
					initialIndex={leftPhotos.length}
				/>
			</div>

			{/* Desktop */}
			<div className="hidden lg:flex">
				<GalleryCoverflow
					photos={orderedGallery}
					name={talent.name ?? "Talent"}
					instagram={talent.instagram ?? undefined}
					initialIndex={leftPhotos.length}
				/>
			</div>

			{/* Measurements */}
			<TalentMeasurements
				height={talent.height}
				chest={talent.chest}
				waist={talent.waist}
				hips={talent.hips}
				shoes={talent.shoes}
				extraLabel={extraLabel}
				extraValue={extraValue}
			/>
		</main>
	)
}
