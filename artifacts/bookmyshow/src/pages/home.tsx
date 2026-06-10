import { Navbar } from "@/components/layout/Navbar";
import { MovieCard } from "@/components/movie/MovieCard";
import { useGetFeaturedMovies, useListMovies } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { Link } from "wouter";
import { ChevronRight } from "lucide-react";
import {
  Carousel,
  CarouselContent,
  CarouselItem,
  CarouselNext,
  CarouselPrevious,
} from "@/components/ui/carousel";

export default function Home() {
  const { data: featuredMovies, isLoading: isFeaturedLoading } = useGetFeaturedMovies();
  const { data: allMovies, isLoading: isAllMoviesLoading } = useListMovies();

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 pb-20">
        {/* Hero Carousel */}
        <section className="w-full bg-muted/30 py-6 md:py-8 border-b border-border/50">
          <div className="container mx-auto px-4">
            {isFeaturedLoading ? (
              <Skeleton className="w-full aspect-[21/9] md:aspect-[21/7] rounded-xl" />
            ) : featuredMovies && featuredMovies.length > 0 ? (
              <Carousel className="w-full" opts={{ loop: true }}>
                <CarouselContent>
                  {featuredMovies.map((movie) => (
                    <CarouselItem key={movie.id}>
                      <Link href={`/movies/${movie.id}`}>
                        <div className="relative w-full aspect-[21/9] md:aspect-[21/7] rounded-xl overflow-hidden cursor-pointer group">
                          {movie.posterUrl ? (
                            <img 
                              src={movie.posterUrl} 
                              alt={movie.title}
                              className="absolute inset-0 w-full h-full object-cover object-center"
                            />
                          ) : (
                            <div className="absolute inset-0 bg-primary/20" />
                          )}
                          <div className="absolute inset-0 bg-gradient-to-t from-background via-background/20 to-transparent opacity-80" />
                          <div className="absolute inset-0 bg-gradient-to-r from-background via-background/40 to-transparent" />
                          
                          <div className="absolute bottom-0 left-0 p-6 md:p-12 md:w-2/3">
                            <h2 className="text-2xl md:text-5xl font-bold text-white mb-2 md:mb-4 drop-shadow-md group-hover:text-primary transition-colors">
                              {movie.title}
                            </h2>
                            <p className="text-white/80 text-sm md:text-lg mb-4 line-clamp-2 drop-shadow">
                              {movie.description}
                            </p>
                            <div className="flex gap-2 text-xs md:text-sm text-white/90">
                              <span className="bg-primary/80 backdrop-blur-sm px-2 py-1 rounded">{movie.genre}</span>
                              <span className="bg-white/20 backdrop-blur-sm px-2 py-1 rounded">{movie.language}</span>
                            </div>
                          </div>
                        </div>
                      </Link>
                    </CarouselItem>
                  ))}
                </CarouselContent>
                <CarouselPrevious className="left-4 hidden md:flex" />
                <CarouselNext className="right-4 hidden md:flex" />
              </Carousel>
            ) : null}
          </div>
        </section>

        {/* Recommended Movies */}
        <section className="container mx-auto px-4 py-12">
          <div className="flex items-center justify-between mb-8">
            <h2 className="text-2xl font-bold tracking-tight">Recommended Movies</h2>
            <Link href="/movies">
              <Button variant="link" className="text-primary hover:text-primary/80 font-medium">
                See All <ChevronRight className="ml-1 h-4 w-4" />
              </Button>
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 md:gap-6">
            {isAllMoviesLoading ? (
              Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="w-full aspect-[2/3] rounded-xl" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))
            ) : (
              allMovies?.slice(0, 5).map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))
            )}
          </div>
        </section>

        {/* Entertainment Categories */}
        <section className="container mx-auto px-4 py-12">
          <h2 className="text-2xl font-bold tracking-tight mb-8">The Best of Live Events</h2>
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {['Workshops', 'Comedy Shows', 'Music Shows', 'Kids', 'Meetups'].map((cat, i) => (
              <div key={cat} className="aspect-square rounded-xl bg-card border flex items-center justify-center cursor-pointer hover:border-primary/50 hover:bg-muted/50 transition-all">
                <span className="font-semibold text-lg">{cat}</span>
              </div>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
