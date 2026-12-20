import AboutHeroReveal from "@/components/AboutHeroReveal"
import AboutTrioReveal from "@/components/AboutTrioReveal"
import AboutFounderReveal from "@/components/AboutFounderReveal"
import type { Metadata } from "next";

export const metadata: Metadata = {
	title: "About — Vvook Management",
	description: "Vvook Management is a Berlin-based model agency representing a diverse range of talents.",
};

export default function About() {
	return (
		<main className="overflow-x-hidden -mt-10 md:mt-0 lg:mt-[clamp(96px,-91.424px+18.304vw,260px)]">
			<AboutHeroReveal />

			<AboutTrioReveal />

			{/* Founder: Boris */}
			<section className="mt-0 md:mt-28 md:mb-36 md:px-gutter md:grid md:grid-cols-2 lg:mt-32 lg:mb-18">
				<AboutFounderReveal
					src="/Boris_desktop.jpg"
					mobileSrc="/Boris_mobile.jpg"
					className="w-full lg:w-[70%] mx-auto self-center lg:order-2"
				/>
				<div className="py-8 ml-[clamp(10.75rem,-11.89rem+90.110vw,31.25rem)] mb-8
					md:py-0 md:ml-0 md:mb-0 md:flex md:justify-center md:items-center lg:pl-[15%]">
					<div data-founder-text className="md:flex md:flex-col md:items-start md:gap-4">
						<p className="font-body text-vvook-grey">
							&ldquo;STRONG CAREERS
							<br/>
							ARE NOT BUILT OVERNIGHT&rdquo;
						</p>
						<div className="flex gap-3 items-end md:items-baseline md:gap-2">
							<p className="font-serif text-step-boris-name mt-1 md:mt-0 text-white leading-[0.98] md:leading-[0.1]">
								BORIS KRALJ
							</p>
							<p className="font-body text-vvook-grey">
								FOUNDER
							</p>
						</div>
					</div>
				</div>
			</section>
		</main>
	)
}
