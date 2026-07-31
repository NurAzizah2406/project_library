export default function HeroBanner() {
  return (
    <section className="w-full pt-8 pb-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="relative w-full aspect-[2.5/1] sm:aspect-[3/1] md:aspect-[3.5/1] lg:aspect-[4/1] rounded-3xl overflow-hidden bg-gradient-to-r from-primary-light via-primary to-primary-dark shadow-lg flex items-center justify-center">
          {/* Decorative background elements can go here */}
          
          <div className="z-10 text-center">
            {/* Outline text effect using text-shadow */}
            <h1 
              className="text-5xl sm:text-6xl md:text-7xl lg:text-8xl font-black text-white tracking-tight font-sans"
              style={{
                WebkitTextStroke: "2px white",
                textShadow: "0px 4px 10px rgba(0,0,0,0.15)"
              }}
            >
              Welcome to<br />Booky
            </h1>
          </div>
        </div>
        
        {/* Pagination dots */}
        <div className="flex justify-center items-center gap-2 mt-6">
          <div className="w-2.5 h-2.5 rounded-full bg-primary"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-neutral-300"></div>
          <div className="w-2.5 h-2.5 rounded-full bg-neutral-300"></div>
        </div>
      </div>
    </section>
  );
}
