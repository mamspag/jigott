import { Hero } from "../components/home/Hero";
import { CategoryGrid } from "../components/home/CategoryGrid";
import { BrandPhilosophy } from "../components/home/BrandPhilosophy";
import { DiscountedProducts } from "../components/home/DiscountedProducts";
import { SkinQuiz } from "../components/quiz/SkinQuiz";

export default function Home() {
  return (
    <div style={{ paddingBottom: '0' }}>
      <Hero />
      <BrandPhilosophy />
      <DiscountedProducts />
      <CategoryGrid />
      <SkinQuiz />
    </div>
  );
}
