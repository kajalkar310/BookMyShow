import { Link } from "wouter";
import { Star, Heart } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { AspectRatio } from "@/components/ui/aspect-ratio";
import type { Movie } from "@workspace/api-client-react/src/generated/api.schemas";

export function MovieCard({ movie }: { movie: Movie }) {
  return (
    <Link href={`/movies/${movie.id}`}>
      <Card className="overflow-hidden border-0 bg-transparent cursor-pointer group hover-elevate no-default-hover-elevate transition-all duration-300">
        <div className="relative overflow-hidden rounded-xl bg-muted">
          <AspectRatio ratio={2/3}>
            {movie.posterUrl ? (
              <img 
                src={movie.posterUrl} 
                alt={movie.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="w-full h-full flex items-center justify-center bg-muted">
                <span className="text-muted-foreground font-medium">No Poster</span>
              </div>
            )}
          </AspectRatio>
          
          <div className="absolute top-2 right-2 flex gap-1">
            {movie.status === 'UPCOMING' && (
              <Badge variant="secondary" className="bg-background/80 backdrop-blur-sm text-xs font-semibold">
                PREMIERE
              </Badge>
            )}
          </div>
          
          <div className="absolute bottom-0 inset-x-0 h-1/2 bg-gradient-to-t from-black/80 to-transparent flex items-end p-3 opacity-90 group-hover:opacity-100 transition-opacity">
            <div className="flex items-center gap-1.5 bg-background/20 backdrop-blur-md px-2 py-1 rounded-md text-white">
              <Star className="h-3 w-3 fill-primary text-primary" />
              <span className="text-xs font-bold">{movie.rating.toFixed(1)}/10</span>
            </div>
          </div>
        </div>
        
        <CardContent className="p-2 pt-3">
          <h3 className="font-semibold text-lg leading-tight truncate group-hover:text-primary transition-colors">
            {movie.title}
          </h3>
          <p className="text-sm text-muted-foreground truncate mt-1">
            {movie.genre}
          </p>
        </CardContent>
      </Card>
    </Link>
  );
}
