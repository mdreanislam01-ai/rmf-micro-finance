import Hero from "@/components/Hero";
import CategoryGrid from "@/components/CategoryGrid";
import FeaturedProducts from "@/components/FeaturedProducts";
import Perks from "@/components/Perks";
import HowItWorks from "@/components/HowItWorks";
import WholesaleCta from "@/components/WholesaleCta";
import Testimonials from "@/components/Testimonials";

export default function HomePage() {
  return (
    <>
      <Hero />
      <CategoryGrid />
      <FeaturedProducts />
      <Perks />
      <HowItWorks />
      <Testimonials />
      <WholesaleCta />
    </>
  );
}
