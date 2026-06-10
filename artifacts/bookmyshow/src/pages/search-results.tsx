import { useSearch } from "@workspace/api-client-react";
import { Navbar } from "@/components/layout/Navbar";
import { useLocation } from "wouter";
import { useEffect, useState } from "react";
import { Input } from "@/components/ui/input";
import { Search, Film, MapPin, User, Building } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Link } from "wouter";
import { Card } from "@/components/ui/card";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";

export default function SearchResults() {
  const [location] = useLocation();
  const searchParams = new URLSearchParams(window.location.search);
  const q = searchParams.get('q') || '';
  
  const [query, setQuery] = useState(q);
  const [debouncedQuery, setDebouncedQuery] = useState(q);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query), 500);
    return () => clearTimeout(timer);
  }, [query]);

  const { data: searchResults, isLoading } = useSearch({
    q: debouncedQuery,
    type: 'all'
  }, {
    query: {
      enabled: debouncedQuery.length > 2
    }
  });

  const getIcon = (type: string) => {
    switch (type) {
      case 'movie': return <Film className="h-4 w-4" />;
      case 'theatre': return <Building className="h-4 w-4" />;
      case 'actor': return <User className="h-4 w-4" />;
      case 'city': return <MapPin className="h-4 w-4" />;
      default: return null;
    }
  };

  const getLink = (type: string, id: number) => {
    switch (type) {
      case 'movie': return `/movies/${id}`;
      case 'theatre': return `/theatres/${id}`; // Not implemented, but logic is here
      case 'actor': return `#`;
      case 'city': return `/movies?cityId=${id}`;
      default: return '#';
    }
  };

  // Group results
  const groupedResults = searchResults?.results.reduce((acc, result) => {
    if (!acc[result.type]) acc[result.type] = [];
    acc[result.type].push(result);
    return acc;
  }, {} as Record<string, typeof searchResults.results>) || {};

  return (
    <div className="min-h-screen bg-background">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-5xl">
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
          <Input 
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="w-full pl-12 h-14 text-lg bg-card border-2 shadow-sm rounded-xl"
            placeholder="Search for movies, actors, theatres..."
            autoFocus
          />
        </div>

        {debouncedQuery.length < 3 ? (
          <div className="text-center py-20 text-muted-foreground">
            Type at least 3 characters to search
          </div>
        ) : isLoading ? (
          <div className="space-y-4">
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
            <Skeleton className="h-20 w-full rounded-xl" />
          </div>
        ) : searchResults?.total === 0 ? (
          <div className="text-center py-20 bg-muted/30 rounded-xl border border-dashed">
            <h2 className="text-xl font-bold mb-2">No results found</h2>
            <p className="text-muted-foreground">We couldn't find anything for "{debouncedQuery}"</p>
          </div>
        ) : (
          <Tabs defaultValue="all" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="all">All Results ({searchResults?.total})</TabsTrigger>
              {Object.entries(groupedResults).map(([type, items]) => (
                <TabsTrigger key={type} value={type} className="capitalize">
                  {type}s ({items.length})
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="all" className="space-y-8">
              {Object.entries(groupedResults).map(([type, items]) => (
                <div key={type} className="space-y-4">
                  <h3 className="text-lg font-bold capitalize flex items-center gap-2 border-b pb-2">
                    {getIcon(type)} {type}s
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {items.map(item => (
                      <Link key={`${item.type}-${item.id}`} href={getLink(item.type, item.id)}>
                        <Card className="p-4 flex items-center gap-4 hover:border-primary cursor-pointer transition-colors hover:bg-muted/50">
                          {item.imageUrl ? (
                            <img src={item.imageUrl} alt={item.title} className="w-12 h-16 object-cover rounded bg-muted" />
                          ) : (
                            <div className="w-12 h-16 rounded bg-muted flex items-center justify-center text-muted-foreground">
                              {getIcon(item.type)}
                            </div>
                          )}
                          <div>
                            <h4 className="font-bold">{item.title}</h4>
                            {item.subtitle && <p className="text-sm text-muted-foreground">{item.subtitle}</p>}
                          </div>
                        </Card>
                      </Link>
                    ))}
                  </div>
                </div>
              ))}
            </TabsContent>

            {Object.entries(groupedResults).map(([type, items]) => (
              <TabsContent key={type} value={type}>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {items.map(item => (
                    <Link key={item.id} href={getLink(item.type, item.id)}>
                      <Card className="p-4 flex items-center gap-4 hover:border-primary cursor-pointer transition-colors hover:bg-muted/50">
                        {item.imageUrl ? (
                          <img src={item.imageUrl} alt={item.title} className="w-12 h-16 object-cover rounded bg-muted" />
                        ) : (
                          <div className="w-12 h-16 rounded bg-muted flex items-center justify-center text-muted-foreground">
                            {getIcon(item.type)}
                          </div>
                        )}
                        <div>
                          <h4 className="font-bold">{item.title}</h4>
                          {item.subtitle && <p className="text-sm text-muted-foreground">{item.subtitle}</p>}
                        </div>
                      </Card>
                    </Link>
                  ))}
                </div>
              </TabsContent>
            ))}
          </Tabs>
        )}
      </main>
    </div>
  );
}
