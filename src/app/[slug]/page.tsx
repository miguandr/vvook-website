import { getTalentBySlug } from "@/sanity/lib/getTalentBySlug";
import { notFound } from "next/navigation";
import InstagramIcon from "@/components/InstagramIcon";
import { urlFor } from "@/sanity/lib/image";
import Image from "next/image";
import GalleryFanReveal from "@/components/GalleryFanReveal";
import GalleryCoverflow from "@/components/GalleryCoverFlow";
import ScrollToBottom from "@/components/ScrollToBottom";
import MobileGalleryFan from "@/components/MobileGalleryFan";



type Params = Promise<{ slug: string }>;

export default async function Page({ params }: {params: Params}) {
	const { slug } = await params;
	const talent = await getTalentBySlug(slug);

	if (!talent) {
		notFound();
	}

	const extraLabel = talent.dress != null ? "Dress" : "Suit";
	const extraValue = talent.dress ?? talent.suit;
	const thumbWidths = ["w-14", "w-11", "w-9", "w-7", "w-5.5", "w-4"];
	const thumbBase = "clamp(60px, 40px + 7.5vw, 162px)";
	const extraPhotos = talent.gallery?.slice(1) ?? [];
	const halfCount = Math.min(5, Math.ceil(extraPhotos.length / 2));
	const rightPhotos = extraPhotos.slice(0, halfCount);
	const leftPhotos = extraPhotos.slice(halfCount, halfCount * 2);
	const currentPosition = leftPhotos.length + 1;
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
			<div className={`grid ${extraValue != null ? "grid-cols-6" : "grid-cols-5"} justify-items-center max-w-md mx-auto mt-8 mb-4 font-menu text-[12px] text-center justify-center text-vvook-grey
				md:max-w-2xl md:gap-x-[clamp(92px,44.5px+4.64vw,128px)] md:mt-[clamp(32.00px,-27.29px+3.922vw,48.00px)] md:text-[clamp(12.00px,9.71px+0.223vw,14.00px)]
				lg:max-w-md lg:mb-2`}>
				<div><p>Height</p><p>{talent.height}</p></div>
				<div><p>Chest</p><p>{talent.chest}</p></div>
				<div><p>Waist</p><p>{talent.waist}</p></div>
				<div><p>Hips</p><p>{talent.hips}</p></div>
				<div><p>Shoes</p><p>{talent.shoes}</p></div>
				{extraValue != null && (
					<div><p>{extraLabel}</p><p>{extraValue}</p></div>
				)}
			</div>
		</main>
	)
}
