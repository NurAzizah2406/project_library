import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

const emojiMap: Record<string, string> = {
  "Fiction": "🖋️",
  "Non-Fiction": "📜",
  "Self-Improvement": "🌱",
  "Finance": "💰",
  "Science & Technology": "🔬",
  "Education": "📚",
  "Computer": "💻",
  "Lifestyle": "☕",
  "Religious": "🕌",
  "Science": "🧪",
  "Science-Fiction": "🚀",
};

export default function CategoryRow() {
  const { data: categories, isLoading } = useQuery({
    queryKey: ['categories'],
    queryFn: async () => {
      const res = await api.get('/api/categories');
      return res.data?.data?.categories || [];
    },
  });
  
  if (isLoading || !categories || categories.length === 0) return null;

  return (
    <section className="w-full py-8">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex gap-4 overflow-x-auto pb-4 hide-scrollbar snap-x snap-mandatory">
          {categories.map((cat: any) => (
            <div 
              key={cat.id} 
              className="flex-shrink-0 snap-start flex flex-col items-center cursor-pointer group"
            >
              <div className="w-32 h-20 sm:w-36 sm:h-24 bg-primary-lighter rounded-2xl flex items-center justify-center text-3xl sm:text-4xl shadow-sm border border-neutral-100 group-hover:border-primary-light group-hover:shadow-md transition-all">
                {emojiMap[cat.name] || "📖"}
              </div>
              <span className="mt-3 text-sm font-semibold text-neutral-800 text-center max-w-[120px]">
                {cat.name}
              </span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
