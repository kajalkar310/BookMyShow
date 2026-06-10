import { Navbar } from "@/components/layout/Navbar";
import { MovieCard } from "@/components/movie/MovieCard";
import { useListMovies } from "@workspace/api-client-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useState } from "react";
import { Filter } from "lucide-react";

export default function Movies() {
  const [selectedLanguage, setSelectedLanguage] = useState<string | undefined>(undefined);
  const [selectedGenre, setSelectedGenre] = useState<string | undefined>(undefined);

  const { data: movies, isLoading } = useListMovies({
    language: selectedLanguage,
    genre: selectedGenre
  });

  const languages = ['Hindi', 'English', 'Tamil', 'Telugu', 'Malayalam'];
  const genres = ['Action', 'Comedy', 'Drama', 'Thriller', 'Horror', 'Romance', 'Sci-Fi'];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      <main className="flex-1 container mx-auto px-4 py-8 flex flex-col md:flex-row gap-8">
        {/* Filters Sidebar */}
        <aside className="w-full md:w-64 flex-shrink-0">
          <div className="sticky top-24 space-y-6">
            <div className="flex items-center gap-2 mb-4">
              <Filter className="h-5 w-5" />
              <h2 className="text-lg font-bold">Filters</h2>
              {(selectedLanguage || selectedGenre) && (
                <Button 
                  variant="link" 
                  size="sm" 
                  onClick={() => { setSelectedLanguage(undefined); setSelectedGenre(undefined); }}
                  className="ml-auto text-destructive"
                >
                  Clear
                </Button>
              )}
            </div>

            <div className="space-y-3 bg-card p-4 rounded-xl border">
              <h3 className="font-semibold">Languages</h3>
              <div className="flex flex-wrap gap-2">
                {languages.map(lang => (
                  <Button
                    key={lang}
                    variant={selectedLanguage === lang ? "default" : "outline"}
                    size="sm"
                    className="rounded-full text-xs h-8"
                    onClick={() => setSelectedLanguage(lang === selectedLanguage ? undefined : lang)}
                  >
                    {lang}
                  </Button>
                ))}
              </div>
            </div>

            <div className="space-y-3 bg-card p-4 rounded-xl border">
              <h3 className="font-semibold">Genres</h3>
              <div className="flex flex-wrap gap-2">
                {genres.map(genre => (
                  <Button
                    key={genre}
                    variant={selectedGenre === genre ? "default" : "outline"}
                    size="sm"
                    className="rounded-full text-xs h-8"
                    onClick={() => setSelectedGenre(genre === selectedGenre ? undefined : genre)}
                  >
                    {genre}
                  </Button>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* Movies Grid */}
        <div className="flex-1">
          <div className="mb-6">
            <h1 className="text-2xl font-bold">Movies In Theatres</h1>
            <p className="text-muted-foreground mt-1">
              {movies?.length || 0} movies available
            </p>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6">
            {isLoading ? (
              Array.from({ length: 8 }).map((_, i) => (
                <div key={i} className="space-y-3">
                  <Skeleton className="w-full aspect-[2/3] rounded-xl" />
                  <Skeleton className="h-5 w-2/3" />
                  <Skeleton className="h-4 w-1/3" />
                </div>
              ))
            ) : movies && movies.length > 0 ? (
              movies.map((movie) => (
                <MovieCard key={movie.id} movie={movie} />
              ))
            ) : (
              <div className="col-span-full py-20 text-center">
                <p className="text-muted-foreground text-lg">No movies found matching your filters.</p>
                <Button 
                  variant="outline" 
                  className="mt-4"
                  onClick={() => { setSelectedLanguage(undefined); setSelectedGenre(undefined); }}
                >
                  Clear Filters
                </Button>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
