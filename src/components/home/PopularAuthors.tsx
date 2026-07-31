import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';

export default function PopularAuthors() {
  const { data: authors, isLoading } = useQuery({
    queryKey: ['authors', 'popular'],
    queryFn: async () => {
      const res = await api.get('/api/authors/popular', {
        params: { limit: 4 },
      });
      return res.data?.data?.authors || [];
    },
  });

  if (isLoading) {
    return (
      <section className="w-full py-12 border-t border-b border-neutral-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-neutral-900 mb-8 font-serif">Popular Authors</h2>
          <div className="flex justify-center py-8">
            <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin"></div>
          </div>
        </div>
      </section>
    );
  }

  if (!authors || authors.length === 0) return null;

  return (
    <section className="w-full py-12 border-t border-b border-neutral-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between mb-8">
          <h2 className="text-2xl font-bold text-neutral-900 font-serif">Popular Authors</h2>
        </div>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
          {authors.map((author: any) => (
            <div 
              key={author.id} 
              className="flex items-center gap-4 p-4 bg-white rounded-2xl shadow-sm border border-neutral-100 hover:border-primary-light hover:shadow-md transition-all cursor-pointer group"
            >
              <div className="relative w-16 h-16 flex-shrink-0 rounded-full overflow-hidden border-2 border-transparent group-hover:border-primary transition-colors">
                <img
                  src={`https://ui-avatars.com/api/?name=${encodeURIComponent(author.name)}&background=1C65DA&color=fff&size=200`}
                  alt={author.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex flex-col">
                <h3 className="font-bold text-neutral-900 text-sm md:text-base group-hover:text-primary transition-colors line-clamp-1">{author.name}</h3>
                <div className="flex items-center gap-1.5 mt-1 text-primary">
                  <BookIcon className="w-3.5 h-3.5" />
                  <span className="text-xs font-semibold">{author.bookCount} books</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

function BookIcon(props: any) {
  return (
    <svg {...props} xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="currentColor">
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20"></path>
    </svg>
  );
}
