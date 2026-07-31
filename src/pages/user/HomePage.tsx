import HeroBanner from '@/components/home/HeroBanner';
import CategoryRow from '@/components/home/CategoryRow';
import RecommendationSection from '@/components/home/RecommendationSection';
import PopularAuthors from '@/components/home/PopularAuthors';

export default function HomePage() {
  return (
    <div className="flex flex-col w-full pb-10">
      <HeroBanner />
      <CategoryRow />
      <RecommendationSection />
      <PopularAuthors />
    </div>
  );
}
