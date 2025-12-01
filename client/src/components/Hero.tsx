import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { useQuery } from "@tanstack/react-query";
import heroImage from "@assets/generated_images/Hero_banner_jewelry_lifestyle_9591186e.png";
import type { SiteSettings } from "@shared/schema";

const defaultTitle = "Timeless Elegance";
const defaultSubtitle = "Discover our collection of handcrafted jewelry, designed to celebrate life's special moments";

export default function Hero() {
  const { data: settings } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
  });

  const displayImage = settings?.heroImageUrl || heroImage;
  const displayTitle = settings?.heroTitle || defaultTitle;
  const displaySubtitle = settings?.heroSubtitle || defaultSubtitle;

  return (
    <section className="py-12 px-6">
      <div className="max-w-[960px] mx-auto">
        <div className="relative h-[40vh] flex items-center justify-center overflow-hidden rounded-lg">
          {/* Background Image with Dark Overlay */}
          <div className="absolute inset-0">
            <img
              src={displayImage}
              alt="Elegant jewelry lifestyle"
              className="w-full h-full object-cover"
            />
            {/* Dark gradient overlay for text readability */}
            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/60" />
          </div>

          {/* Content */}
          <div className="relative z-10 text-center px-6 max-w-4xl">
            <h1 className="font-serif text-4xl md:text-6xl lg:text-7xl font-medium text-white mb-6 tracking-wide">
              {displayTitle}
            </h1>
            <p className="text-lg md:text-xl text-white/90 mb-8 font-light max-w-2xl mx-auto">
              {displaySubtitle}
            </p>
            <Link href="/shop">
              <Button
                size="lg"
                className="text-base backdrop-blur-sm bg-white/20 hover:bg-white/30 text-white border border-white/40"
                data-testid="button-shop-collection"
              >
                Shop Collection
              </Button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
