import { getTalentBySlug } from "@/sanity/lib/getTalentBySlug";
import { notFound } from "next/navigation";
import GalleryCoverflow from "@/components/GalleryCoverFlow";
import ScrollToBottom from "@/components/ScrollToBottom";
import MobileGalleryFan from "@/components/MobileGalleryFan";
import TalentMeasurements from "@/components/TalentMeasurements";


type Params = Promise<{ slug: string }>;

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

			{/* Measuraments */}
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
