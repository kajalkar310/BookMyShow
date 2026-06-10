import { Link, useLocation } from "wouter";
import { Search, User as UserIcon, LogOut, Ticket, Settings, MapPin } from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { useState } from "react";
import { useListCities } from "@workspace/api-client-react";

export function Navbar() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const [searchQuery, setSearchQuery] = useState("");
  const { data: cities } = useListCities();
  const [selectedCity, setSelectedCity] = useState("Mumbai");

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      setLocation(`/search?q=${encodeURIComponent(searchQuery)}`);
    }
  };

  return (
    <nav className="sticky top-0 z-50 w-full border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
      <div className="container mx-auto px-4 h-16 flex items-center justify-between gap-4">
        <div className="flex items-center gap-6 md:gap-10">
          <Link href="/" className="flex items-center gap-2">
            <span className="text-2xl font-bold text-primary tracking-tight">ShowTime</span>
          </Link>
          
          <div className="hidden md:flex items-center gap-2 text-sm">
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="flex items-center gap-2 font-medium">
                  <MapPin className="h-4 w-4 text-muted-foreground" />
                  {selectedCity}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start" className="w-48">
                <DropdownMenuLabel>Select City</DropdownMenuLabel>
                <DropdownMenuSeparator />
                {cities?.map(city => (
                  <DropdownMenuItem 
                    key={city.id} 
                    onClick={() => setSelectedCity(city.name)}
                    className="cursor-pointer"
                  >
                    {city.name}
                  </DropdownMenuItem>
                ))}
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>

        <div className="flex-1 max-w-xl hidden md:block">
          <form onSubmit={handleSearch} className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              type="search" 
              placeholder="Search for Movies, Events, Plays, Sports and Activities" 
              className="w-full pl-10 bg-muted/50 border-transparent focus-visible:ring-primary focus-visible:bg-background"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </form>
        </div>

        <div className="flex items-center gap-4">
          {user ? (
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button variant="ghost" className="relative h-9 w-9 rounded-full bg-muted flex items-center justify-center">
                  <span className="text-sm font-medium uppercase">{user.name[0]}</span>
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-56">
                <DropdownMenuLabel className="font-normal">
                  <div className="flex flex-col space-y-1">
                    <p className="text-sm font-medium leading-none">{user.name}</p>
                    <p className="text-xs leading-none text-muted-foreground">{user.email}</p>
                  </div>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => setLocation("/bookings")} className="cursor-pointer">
                  <Ticket className="mr-2 h-4 w-4" />
                  <span>My Bookings</span>
                </DropdownMenuItem>
                {user.role === 'ADMIN' && (
                  <DropdownMenuItem onClick={() => setLocation("/admin")} className="cursor-pointer">
                    <Settings className="mr-2 h-4 w-4" />
                    <span>Admin Dashboard</span>
                  </DropdownMenuItem>
                )}
                <DropdownMenuSeparator />
                <DropdownMenuItem onClick={() => {
                  logout();
                  setLocation("/");
                }} className="cursor-pointer text-destructive focus:text-destructive">
                  <LogOut className="mr-2 h-4 w-4" />
                  <span>Log out</span>
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          ) : (
            <Button onClick={() => setLocation("/login")} variant="default" size="sm" className="font-medium">
              Sign In
            </Button>
          )}
        </div>
      </div>
      
      <div className="bg-muted/30 border-b border-border/40 hidden md:block">
        <div className="container mx-auto px-4 h-10 flex items-center gap-6 text-sm text-muted-foreground">
          <Link href="/movies" className="hover:text-foreground transition-colors">Movies</Link>
          <Link href="#" className="hover:text-foreground transition-colors">Events</Link>
          <Link href="#" className="hover:text-foreground transition-colors">Plays</Link>
          <Link href="#" className="hover:text-foreground transition-colors">Sports</Link>
          <Link href="#" className="hover:text-foreground transition-colors">Activities</Link>
        </div>
      </div>
    </nav>
  );
}
