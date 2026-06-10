import { Switch, Route, Router as WouterRouter } from "wouter";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/contexts/AuthContext";
import NotFound from "@/pages/not-found";

import Home from "@/pages/home";
import Movies from "@/pages/movies";
import MovieDetail from "@/pages/movie-detail";
import SeatSelector from "@/pages/seat-selector";
import BookingSummary from "@/pages/booking-summary";
import MyBookings from "@/pages/my-bookings";
import SearchResults from "@/pages/search-results";
import AdminDashboard from "@/pages/admin-dashboard";
import Login from "@/pages/login";
import Register from "@/pages/register";

const queryClient = new QueryClient();

function Router() {
  return (
    <Switch>
      <Route path="/" component={Home} />
      <Route path="/movies" component={Movies} />
      <Route path="/movies/:movieId" component={MovieDetail} />
      <Route path="/shows/:showId" component={SeatSelector} />
      <Route path="/booking/:bookingId" component={BookingSummary} />
      <Route path="/bookings" component={MyBookings} />
      <Route path="/search" component={SearchResults} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/login" component={Login} />
      <Route path="/register" component={Register} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, "")}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;
