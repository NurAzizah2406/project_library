import { Star } from "lucide-react";
import { Link } from "react-router-dom";

export default function BookCard({ book }: { book: any }) {
  return (
    <Link to={`/books/${book.id}`} className="flex flex-col gap-3 group cursor-pointer">
      <div className="relative w-full aspect-[2/3] rounded-xl overflow-hidden shadow-sm border border-neutral-200 group-hover:shadow-md transition-shadow bg-neutral-100">
        <img
          src={book.coverImage || "https://placehold.co/400x600/e9eaeb/717680?text=No+Cover"}
          alt={book.title}
          className="w-full h-full object-cover transition-transform group-hover:scale-105 duration-300"
        />
      </div>
      <div className="flex flex-col">
        <h3 className="font-bold text-neutral-900 line-clamp-2 text-base leading-tight group-hover:text-primary transition-colors">
          {book.title}
        </h3>
        <p className="text-sm text-neutral-600 mt-1">{book.author?.name || "Unknown Author"}</p>
        
        <div className="flex items-center gap-1 mt-2">
          {Array.from({ length: 5 }).map((_, i) => (
            <Star 
              key={i}
              size={14} 
              className={i < Math.round(book.rating || 0) ? "fill-accent-yellow text-accent-yellow" : "fill-neutral-300 text-neutral-300"} 
            />
          ))}
          <span className="text-xs font-semibold text-neutral-600 ml-1">
            {book.rating ? Number(book.rating).toFixed(1) : "0.0"}
          </span>
        </div>
      </div>
    </Link>
  );
}
