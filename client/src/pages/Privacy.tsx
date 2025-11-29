import { useQuery } from "@tanstack/react-query";
import { Shield } from "lucide-react";
import type { SiteSettings } from "@shared/schema";
import SEO from "@/components/SEO";

const defaultPrivacyStatement = `
  <h2>Information We Collect</h2>
  <p>We collect information you provide directly to us, such as when you create an account, make a purchase, or contact us for support. This may include your name, email address, shipping address, and payment information.</p>
  
  <h2>How We Use Your Information</h2>
  <p>We use the information we collect to process transactions, communicate with you about your orders, and improve our services. We do not sell your personal information to third parties.</p>
  
  <h2>Data Security</h2>
  <p>We implement appropriate security measures to protect your personal information. Payment information is processed securely through our payment provider and is not stored on our servers.</p>
  
  <h2>Contact Us</h2>
  <p>If you have any questions about this Privacy Policy, please contact us through our Contact page.</p>
`;

export default function Privacy() {
  const { data: settings, isLoading } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
  });

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-12 h-12 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  const privacyContent = settings?.privacyStatement || defaultPrivacyStatement;
  const siteTitle = settings?.siteTitle || "Ringler Designs";

  return (
    <>
      <SEO title="Privacy Policy" description={`Privacy Policy for ${siteTitle}`} />
      <div className="min-h-screen">
        <section className="py-16 md:py-24 px-6 bg-muted/30">
          <div className="max-w-[960px] mx-auto text-center">
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-primary/10 flex items-center justify-center">
              <Shield className="h-8 w-8 text-primary" />
            </div>
            <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4" data-testid="text-privacy-title">
              Privacy Policy
            </h1>
            <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
              Your privacy is important to us. This policy explains how we collect, use, and protect your information.
            </p>
          </div>
        </section>

        <section className="py-16 md:py-24 px-6">
          <div className="max-w-[800px] mx-auto">
            <div 
              className="prose prose-lg max-w-none dark:prose-invert"
              dangerouslySetInnerHTML={{ __html: privacyContent }}
              data-testid="text-privacy-content"
            />
          </div>
        </section>
      </div>
    </>
  );
}
