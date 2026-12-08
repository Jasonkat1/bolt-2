import { Helmet } from "@/lib/helmet-compat";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";

export default function Wholesale() {
  return (
    <>
      <Helmet>
        <title>Wholesale Research Peptides Provider Program | Amino Fuel Labs</title>
        <meta
          name="description"
          content="Apply for Amino Fuel Labs wholesale pricing on premium research peptides. Third-party tested, COA-backed quality, fast U.S. shipping, provider support."
        />
        <link rel="canonical" href="https://www.aminofuellabs.com/wholesale" />
        <meta property="og:title" content="Wholesale Research Peptides Provider Program | Amino Fuel Labs" />
        <meta property="og:description" content="Apply for wholesale pricing on premium research peptides. COA-backed quality, fast U.S. shipping." />
        <meta property="og:url" content="https://www.aminofuellabs.com/wholesale" />
      </Helmet>

      <Header />

      <main className="pt-24 pb-20 min-h-screen bg-background">
        <div className="container mx-auto px-4 max-w-3xl">
          <div className="text-center mb-10">
            <h1 className="font-display text-4xl md:text-5xl text-foreground mb-4">
              Wholesale Provider Program
            </h1>
            <p className="text-white text-lg max-w-2xl mx-auto">
              Partner with Amino Fuel Labs for premium research peptides, verified purity,
              COA-backed quality, and fast U.S. fulfillment.
            </p>
          </div>

          <div className="bg-gray-100 text-black shadow-xl rounded-2xl border border-gray-300 p-8 md:p-12 text-center">
            <h2 className="font-display text-2xl md:text-3xl mb-4 text-black">
              Apply for Wholesale Provider Pricing
            </h2>
            <p className="text-gray-700 mb-2">
              For wholesale inquiries and provider pricing, email our team directly.
            </p>
            <a
              href="mailto:info@aminofuellabs.com?subject=Wholesale%20Inquiry"
              className="text-primary font-semibold hover:underline"
            >
              info@aminofuellabs.com
            </a>
            <p className="text-sm text-gray-600 mt-4">
              Include your business name, business type, and estimated monthly order volume.
            </p>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
