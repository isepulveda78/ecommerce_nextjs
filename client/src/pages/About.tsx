import { useQuery } from "@tanstack/react-query";
import { Gem, Heart, Award, Users } from "lucide-react";
import type { SiteSettings } from "@shared/schema";

const defaultHeroTitle = "Our Story";
const defaultHeroSubtitle = "Crafting timeless elegance since our founding, each piece tells a story of artistry and dedication";
const defaultStoryContent = `
  <p>Elegance Jewelry was born from a passion for creating pieces that transcend trends and celebrate the beauty of fine craftsmanship. Our journey began with a simple belief: jewelry should be more than an accessory—it should be a treasured heirloom.</p>
  <p>Every piece in our collection is meticulously handcrafted by skilled artisans who pour their expertise and heart into their work. We source only the finest materials, from ethically sourced gemstones to premium precious metals, ensuring that each creation meets our exacting standards.</p>
  <p>Today, we continue to honor traditional jewelry-making techniques while embracing innovative designs that speak to modern sensibilities. Our commitment to quality, authenticity, and personalized service has made us a trusted name for those seeking exceptional jewelry.</p>
`;
const defaultCraftsmanshipContent = `
  <p>Our artisans bring decades of experience to every piece they create. Using time-honored techniques passed down through generations, combined with modern precision tools, we achieve a perfect balance of tradition and innovation.</p>
  <p>From the initial sketch to the final polish, each step is executed with meticulous attention to detail. We hand-select every gemstone for its brilliance, clarity, and unique character, ensuring that no two pieces are exactly alike.</p>
  <p>Our workshop is where magic happens—where raw materials are transformed into wearable art that will be cherished for generations to come.</p>
`;
const defaultEthicalContent = `
  <p>We are committed to responsible and ethical practices in every aspect of our business. Our gemstones and precious metals are sourced from certified suppliers who share our values of environmental stewardship and fair labor practices.</p>
  <p>When you purchase from Elegance Jewelry, you can feel confident that your beautiful piece was created with respect for both people and the planet.</p>
`;

export default function About() {
  const { data: settings, isLoading, isError, error } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isError) {
    console.error("Error loading about page settings:", error);
  }

  const heroTitle = settings?.aboutHeroTitle || defaultHeroTitle;
  const heroSubtitle = settings?.aboutHeroSubtitle || defaultHeroSubtitle;
  const storyContent = settings?.aboutStoryContent || defaultStoryContent;
  const storyImageUrl = settings?.aboutStoryImageUrl;
  const craftsmanshipContent = settings?.aboutCraftsmanshipContent || defaultCraftsmanshipContent;
  const craftsmanshipImageUrl = settings?.aboutCraftsmanshipImageUrl;
  const ethicalContent = settings?.aboutEthicalContent || defaultEthicalContent;

  return (
    <div className="min-h-screen">
      {/* Hero Section */}
      <section 
        className="py-16 md:py-24 px-6 relative overflow-hidden"
        style={{
          background: `
            linear-gradient(135deg, rgba(255,255,255,0.9) 0%, rgba(233,225,245,0.7) 25%, rgba(255,255,255,0.85) 50%, rgba(225,215,240,0.6) 75%, rgba(255,255,255,0.9) 100%),
            radial-gradient(ellipse at 20% 30%, rgba(200,180,230,0.4) 0%, transparent 50%),
            radial-gradient(ellipse at 80% 70%, rgba(220,200,245,0.35) 0%, transparent 45%),
            radial-gradient(ellipse at 60% 20%, rgba(245,240,255,0.5) 0%, transparent 40%),
            radial-gradient(ellipse at 30% 80%, rgba(235,225,250,0.4) 0%, transparent 50%),
            linear-gradient(180deg, #ffffff 0%, #f5f0ff 100%)
          `
        }}
      >
        <div className="max-w-[960px] mx-auto text-center relative z-10">
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4">
            {heroTitle}
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            {heroSubtitle}
          </p>
        </div>
      </section>

      {/* Brand Story Section */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-[960px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6">
                A Legacy of Excellence
              </h2>
              <div 
                className="space-y-4 text-muted-foreground prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: storyContent }}
              />
            </div>
            <div className="flex justify-center lg:justify-end">
              <div className="bg-muted/50 rounded-lg aspect-square flex items-center justify-center overflow-hidden w-full max-w-[320px] lg:max-w-[380px]">
                {storyImageUrl ? (
                  <img
                    src={storyImageUrl}
                    alt="Our brand story"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Gem className="h-32 w-32 text-primary/20" />
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Values Section */}
      <section className="py-16 md:py-24 px-6 bg-muted/30">
        <div className="max-w-[960px] mx-auto">
          <h2 className="font-serif text-3xl md:text-4xl font-medium text-center mb-12">
            Our Values
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            <div className="text-center" data-testid="value-craftsmanship">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Gem className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Craftsmanship</h3>
              <p className="text-muted-foreground">
                Every piece is handcrafted with precision and care by master artisans
              </p>
            </div>
            <div className="text-center" data-testid="value-quality">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Award className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Quality</h3>
              <p className="text-muted-foreground">
                We use only the finest materials and maintain the highest standards
              </p>
            </div>
            <div className="text-center" data-testid="value-authenticity">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Heart className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Authenticity</h3>
              <p className="text-muted-foreground">
                Each piece is genuine, ethically sourced, and comes with certification
              </p>
            </div>
            <div className="text-center" data-testid="value-service">
              <div className="w-16 h-16 mx-auto mb-4 rounded-full bg-primary/10 flex items-center justify-center">
                <Users className="h-8 w-8 text-primary" />
              </div>
              <h3 className="font-semibold text-lg mb-2">Service</h3>
              <p className="text-muted-foreground">
                Personalized attention and expert guidance for every customer
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Craftsmanship Section */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-[960px] mx-auto">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div className="order-2 lg:order-1 flex justify-center lg:justify-start">
              <div className="bg-muted/50 rounded-lg aspect-square flex items-center justify-center overflow-hidden w-full max-w-[320px] lg:max-w-[380px]">
                {craftsmanshipImageUrl ? (
                  <img
                    src={craftsmanshipImageUrl}
                    alt="Our craftsmanship"
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Heart className="h-32 w-32 text-primary/20" />
                )}
              </div>
            </div>
            <div className="order-1 lg:order-2">
              <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6">
                The Art of Jewelry Making
              </h2>
              <div 
                className="space-y-4 text-muted-foreground prose prose-sm max-w-none"
                dangerouslySetInnerHTML={{ __html: craftsmanshipContent }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* Commitment Section */}
      <section className="py-16 md:py-24 px-6 bg-muted/30">
        <div className="max-w-[960px] mx-auto text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6">
            Our Commitment to You
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mt-12">
            <div>
              <h3 className="font-semibold text-lg mb-3">Lifetime Warranty</h3>
              <p className="text-muted-foreground">
                Every piece comes with a lifetime warranty on craftsmanship, ensuring your investment is protected
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-3">Free Resizing</h3>
              <p className="text-muted-foreground">
                We offer complimentary resizing services to ensure the perfect fit for your jewelry
              </p>
            </div>
            <div>
              <h3 className="font-semibold text-lg mb-3">Expert Consultation</h3>
              <p className="text-muted-foreground">
                Our jewelry experts are available to guide you in selecting or customizing the perfect piece
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Sustainability Section */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-[960px] mx-auto text-center">
          <h2 className="font-serif text-3xl md:text-4xl font-medium mb-6">
            Ethical Sourcing
          </h2>
          <div 
            className="text-muted-foreground max-w-2xl mx-auto prose prose-sm"
            dangerouslySetInnerHTML={{ __html: ethicalContent }}
          />
        </div>
      </section>
    </div>
  );
}
