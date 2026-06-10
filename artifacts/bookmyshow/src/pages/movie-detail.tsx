import { useParams, useLocation } from "wouter";
import { useState } from "react";
import { useGetMovie, useGetShowsByMovie, getGetMovieQueryKey, getGetShowsByMovieQueryKey } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { format, addDays } from "date-fns";
import { Star, Clock, Calendar as CalendarIcon, Ticket, ArrowLeft, MapPin } from "lucide-react";
import { Card } from "@/components/ui/card";

export default function MovieDetail() {
  const params = useParams();
  const movieId = parseInt(params.movieId || "0");
  const [, setLocation] = useLocation();

  const { data: movie, isLoading: isMovieLoading } = useGetMovie(movieId, {
    query: {
      enabled: !!movieId,
      queryKey: getGetMovieQueryKey(movieId)
    }
  });

  const [selectedDate, setSelectedDate] = useState<Date>(new Date());
  
  const { data: showsData, isLoading: isShowsLoading } = useGetShowsByMovie({
    movieId,
    date: format(selectedDate, 'yyyy-MM-dd')
  }, {
    query: {
      enabled: !!movieId,
      queryKey: getGetShowsByMovieQueryKey({ movieId, date: format(selectedDate, 'yyyy-MM-dd') })
    }
  });

  // Generate next 7 days for tabs
  const dates = Array.from({ length: 7 }).map((_, i) => addDays(new Date(), i));

  if (isMovieLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col">
        <Navbar />
        <div className="w-full aspect-[21/9] md:aspect-[21/7]">
          <Skeleton className="w-full h-full rounded-none" />
        </div>
        <div className="container mx-auto px-4 -mt-32 relative z-10 flex gap-8">
          <Skeleton className="w-64 aspect-[2/3] rounded-xl flex-shrink-0" />
          <div className="flex-1 space-y-4 pt-32">
            <Skeleton className="h-10 w-1/2" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-3/4" />
          </div>
        </div>
      </div>
    );
  }

  if (!movie) return <div>Movie not found</div>;

  return (
    <div className="min-h-screen bg-background flex flex-col">
      <Navbar />
      
      {/* Movie Banner */}
      <div className="relative w-full aspect-[21/9] md:aspect-[21/6] bg-muted overflow-hidden">
        {movie.posterUrl ? (
           <img 
             src={movie.posterUrl} 
             alt={movie.title}
             className="w-full h-full object-cover object-top blur-xl opacity-30 scale-110"
           />
        ) : (
          <div className="w-full h-full bg-primary/10" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-background via-background/80 to-background/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-background via-background/60 to-transparent" />
        
        <div className="absolute top-4 left-4 z-20">
          <Button variant="ghost" size="icon" onClick={() => window.history.back()} className="rounded-full bg-background/20 backdrop-blur-sm hover:bg-background/40">
            <ArrowLeft className="h-5 w-5" />
          </Button>
        </div>
      </div>

      <div className="container mx-auto px-4 -mt-32 md:-mt-48 relative z-10 flex flex-col md:flex-row gap-8 pb-12">
        {/* Poster */}
        <div className="w-48 md:w-72 flex-shrink-0 mx-auto md:mx-0">
          <div className="rounded-xl overflow-hidden shadow-2xl border-4 border-background aspect-[2/3] bg-muted relative">
            {movie.posterUrl ? (
              <img src={movie.posterUrl} alt={movie.title} className="w-full h-full object-cover" />
            ) : (
              <div className="w-full h-full flex items-center justify-center">No Poster</div>
            )}
          </div>
        </div>

        {/* Movie Info */}
        <div className="flex-1 flex flex-col justify-end pt-4 md:pt-16">
          <div className="flex flex-wrap items-center gap-3 mb-4">
            <Badge variant="secondary" className="bg-primary/20 text-primary hover:bg-primary/30 text-sm font-medium">
              {movie.status === 'UPCOMING' ? 'PREMIERE' : 'NOW SHOWING'}
            </Badge>
            <Badge variant="outline" className="text-sm border-primary/20 text-foreground/80">
              <Star className="h-3 w-3 mr-1 fill-primary text-primary" />
              {movie.rating.toFixed(1)}/10
            </Badge>
          </div>
          
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">{movie.title}</h1>
          
          <div className="flex flex-wrap items-center gap-4 text-sm md:text-base text-muted-foreground mb-6">
            <div className="flex items-center bg-card px-3 py-1.5 rounded-full border shadow-sm">
              <span className="font-medium text-foreground">{movie.language}</span>
            </div>
            <div className="flex items-center gap-1.5">
              <Clock className="h-4 w-4" />
              {Math.floor(movie.duration / 60)}h {movie.duration % 60}m
            </div>
            <div className="flex items-center gap-1.5">
              <Ticket className="h-4 w-4" />
              {movie.genre}
            </div>
            <div className="flex items-center gap-1.5">
              <CalendarIcon className="h-4 w-4" />
              {format(new Date(movie.releaseDate), 'dd MMM yyyy')}
            </div>
          </div>

          <div className="max-w-3xl">
            <h3 className="text-lg font-semibold mb-2">About the movie</h3>
            <p className="text-muted-foreground leading-relaxed">
              {movie.description || "No description available."}
            </p>
          </div>

          {movie.actors && movie.actors.length > 0 && (
            <div className="mt-8">
              <h3 className="text-lg font-semibold mb-4">Cast</h3>
              <div className="flex flex-wrap gap-6">
                {movie.actors.map(actor => (
                  <div key={actor.id} className="text-center w-20">
                    <div className="w-20 h-20 rounded-full overflow-hidden bg-muted mb-2 border shadow-sm">
                      {actor.imageUrl ? (
                        <img src={actor.imageUrl} alt={actor.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-xl font-bold text-muted-foreground bg-secondary">
                          {actor.name.charAt(0)}
                        </div>
                      )}
                    </div>
                    <p className="text-sm font-medium leading-tight">{actor.name}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <div className="bg-muted/30 border-t flex-1">
        <div className="container mx-auto px-4 py-8">
          <h2 className="text-2xl font-bold mb-6">Book Tickets</h2>
          
          <Tabs defaultValue={dates[0].toISOString()} className="w-full">
            <TabsList className="w-full justify-start overflow-auto h-auto p-1 bg-transparent gap-2 pb-4 no-scrollbar border-b rounded-none mb-6">
              {dates.map(date => {
                const dateStr = date.toISOString();
                const isSelected = format(selectedDate, 'yyyy-MM-dd') === format(date, 'yyyy-MM-dd');
                return (
                  <TabsTrigger 
                    key={dateStr} 
                    value={dateStr}
                    onClick={() => setSelectedDate(date)}
                    className={`flex flex-col items-center py-2 px-4 rounded-xl min-w-[80px] transition-all data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md ${isSelected ? '' : 'bg-card border hover:border-primary/50'}`}
                  >
                    <span className="text-xs font-medium uppercase tracking-wider opacity-80 mb-1">{format(date, 'EEE')}</span>
                    <span className="text-xl font-bold">{format(date, 'dd')}</span>
                    <span className="text-xs opacity-80 mt-0.5">{format(date, 'MMM')}</span>
                  </TabsTrigger>
                );
              })}
            </TabsList>

            <div className="space-y-6">
              {isShowsLoading ? (
                Array.from({ length: 3 }).map((_, i) => (
                  <Card key={i} className="p-4">
                    <Skeleton className="h-6 w-48 mb-4" />
                    <div className="flex gap-4">
                      <Skeleton className="h-10 w-24" />
                      <Skeleton className="h-10 w-24" />
                    </div>
                  </Card>
                ))
              ) : showsData && showsData.length > 0 ? (
                showsData.map((theatreShow) => (
                  <Card key={theatreShow.theatre.id} className="overflow-hidden border-border/50">
                    <div className="p-4 md:p-6 flex flex-col md:flex-row gap-6 items-start md:items-center">
                      <div className="w-full md:w-1/3">
                        <h3 className="text-lg font-bold">{theatreShow.theatre.name}</h3>
                        <p className="text-sm text-muted-foreground mt-1 flex items-center gap-1">
                          <MapPin className="h-3 w-3" />
                          {theatreShow.theatre.address}, {theatreShow.theatre.city.name}
                        </p>
                      </div>
                      <div className="flex-1 w-full">
                        <div className="flex flex-wrap gap-3">
                          {theatreShow.shows.map(show => {
                            const showDate = new Date(show.startTime);
                            const isPast = showDate < new Date();
                            
                            return (
                              <Button
                                key={show.id}
                                variant={isPast ? "outline" : "default"}
                                className={`flex flex-col h-auto py-2 px-4 items-center ${isPast ? 'opacity-50 pointer-events-none' : 'hover-elevate bg-card text-foreground border shadow-sm hover:border-primary'}`}
                                onClick={() => !isPast && setLocation(`/shows/${show.id}`)}
                                disabled={isPast}
                              >
                                <span className={isPast ? "" : "text-primary font-bold"}>
                                  {format(showDate, 'hh:mm a')}
                                </span>
                                <span className="text-[10px] text-muted-foreground font-medium mt-0.5 uppercase">
                                  {show.format}
                                </span>
                              </Button>
                            )
                          })}
                        </div>
                      </div>
                    </div>
                  </Card>
                ))
              ) : (
                <div className="text-center py-12 bg-card rounded-xl border border-dashed">
                  <Ticket className="h-12 w-12 mx-auto text-muted-foreground opacity-50 mb-4" />
                  <h3 className="text-lg font-medium">No shows available</h3>
                  <p className="text-muted-foreground mt-1">There are no shows scheduled for this date.</p>
                </div>
              )}
            </div>
          </Tabs>
        </div>
      </div>
    </div>
  );
}
