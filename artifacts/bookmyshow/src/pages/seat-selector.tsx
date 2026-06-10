import { useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetShow, useGetShowSeats, useCreateBooking, getGetShowQueryKey, getGetShowSeatsQueryKey } from "@workspace/api-client-react";
import { useAuth } from "@/contexts/AuthContext";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowLeft, Check, Info } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

export default function SeatSelector() {
  const params = useParams();
  const showId = parseInt(params.showId || "0");
  const [, setLocation] = useLocation();
  const { user } = useAuth();
  const { toast } = useToast();

  const [selectedSeats, setSelectedSeats] = useState<number[]>([]);

  const { data: showDetail, isLoading: isShowLoading } = useGetShow(showId, {
    query: {
      enabled: !!showId,
      queryKey: getGetShowQueryKey(showId)
    }
  });

  const { data: seatLayout, isLoading: isSeatsLoading } = useGetShowSeats(showId, {
    query: {
      enabled: !!showId,
      queryKey: getGetShowSeatsQueryKey(showId),
      refetchInterval: 10000 // refresh every 10s to get latest bookings
    }
  });

  const createBookingMutation = useCreateBooking();

  if (isShowLoading || isSeatsLoading) {
    return (
      <div className="min-h-screen bg-background flex flex-col items-center justify-center p-4">
        <Skeleton className="w-full max-w-4xl h-[60vh] rounded-xl" />
      </div>
    );
  }

  if (!showDetail || !seatLayout) return <div>Show not found</div>;

  const toggleSeat = (seatId: number, isBooked: boolean, isLocked: boolean) => {
    if (isBooked || isLocked) return;
    
    if (selectedSeats.includes(seatId)) {
      setSelectedSeats(selectedSeats.filter(id => id !== seatId));
    } else {
      if (selectedSeats.length >= 10) {
        toast({
          title: "Maximum limit reached",
          description: "You can select up to 10 seats at a time.",
          variant: "destructive"
        });
        return;
      }
      setSelectedSeats([...selectedSeats, seatId]);
    }
  };

  const handleBook = () => {
    if (!user) {
      toast({
        title: "Authentication required",
        description: "Please login to continue booking.",
      });
      setLocation("/login");
      return;
    }

    if (selectedSeats.length === 0) return;

    createBookingMutation.mutate({
      data: { showId, seatIds: selectedSeats }
    }, {
      onSuccess: (booking) => {
        setLocation(`/booking/${booking.id}`);
      },
      onError: (error) => {
        toast({
          title: "Booking failed",
          description: error.message || "Failed to hold seats. They might have been booked.",
          variant: "destructive"
        });
      }
    });
  };

  // Organize seats by row
  const rows = seatLayout.seats.reduce((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {} as Record<string, typeof seatLayout.seats>);

  const sortedRows = Object.keys(rows).sort();

  // Calculate total price based on selected seats
  const totalPrice = selectedSeats.reduce((total, seatId) => {
    const seat = seatLayout.seats.find(s => s.id === seatId);
    return total + (seat?.price || 0);
  }, 0);

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Header */}
      <header className="sticky top-0 z-50 bg-card border-b">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
              <ArrowLeft className="h-5 w-5" />
            </Button>
            <div>
              <h1 className="font-bold text-lg leading-tight">{showDetail.movie.title}</h1>
              <p className="text-xs text-muted-foreground">
                {showDetail.theatre.name} | {format(new Date(showDetail.startTime), 'EEE, dd MMM, hh:mm a')}
              </p>
            </div>
          </div>
          
          <div className="hidden md:flex items-center gap-4 text-sm">
            {seatLayout.seatCategories.map(cat => (
              <div key={cat.type} className="flex flex-col items-center">
                <span className="font-medium">₹{cat.price}</span>
                <span className="text-xs text-muted-foreground">{cat.type}</span>
              </div>
            ))}
          </div>
        </div>
      </header>

      {/* Seat Map */}
      <main className="flex-1 overflow-auto bg-muted/20 pb-32">
        <div className="max-w-5xl mx-auto p-4 md:p-8">
          
          {/* Screen */}
          <div className="mb-16 mt-8 relative">
            <div className="w-3/4 mx-auto h-12 border-t-4 border-primary/40 rounded-t-[50%] flex items-center justify-center overflow-hidden">
              <div className="w-full h-full bg-gradient-to-b from-primary/10 to-transparent" />
            </div>
            <p className="text-center text-xs text-muted-foreground font-medium uppercase tracking-widest mt-2">All eyes this way</p>
          </div>

          {/* Seat Grid */}
          <div className="flex flex-col items-center gap-4">
            {sortedRows.map(row => (
              <div key={row} className="flex items-center gap-4 w-full max-w-3xl justify-center">
                <div className="w-6 text-center text-sm font-bold text-muted-foreground">
                  {row}
                </div>
                <div className="flex gap-2 flex-wrap justify-center flex-1">
                  {rows[row].sort((a, b) => a.number - b.number).map(seat => {
                    const isSelected = selectedSeats.includes(seat.id);
                    const isUnavailable = seat.isBooked || seat.isLocked;
                    
                    let bgClass = "bg-card border-muted-foreground/30 text-foreground";
                    if (isUnavailable) {
                      bgClass = "bg-muted/50 border-muted/20 text-muted-foreground/30 cursor-not-allowed";
                    } else if (isSelected) {
                      bgClass = "bg-primary border-primary text-primary-foreground shadow-md scale-110";
                    } else if (seat.type === 'VIP') {
                      bgClass = "bg-card border-amber-500/50 hover:border-amber-500 text-foreground";
                    } else if (seat.type === 'PREMIUM') {
                      bgClass = "bg-card border-blue-500/50 hover:border-blue-500 text-foreground";
                    }

                    return (
                      <button
                        key={seat.id}
                        disabled={isUnavailable}
                        onClick={() => toggleSeat(seat.id, !!seat.isBooked, !!seat.isLocked)}
                        className={`w-7 h-7 md:w-8 md:h-8 rounded-t-lg rounded-b-sm border text-xs font-medium flex items-center justify-center transition-all duration-200 ${bgClass}`}
                      >
                        {seat.number}
                      </button>
                    );
                  })}
                </div>
              </div>
            ))}
          </div>

          <div className="mt-12 flex justify-center gap-6 text-sm">
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-t bg-card border border-muted-foreground/30" />
              <span className="text-muted-foreground">Available</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-t bg-primary" />
              <span className="text-muted-foreground">Selected</span>
            </div>
            <div className="flex items-center gap-2">
              <div className="w-5 h-5 rounded-t bg-muted/50 border border-muted/20" />
              <span className="text-muted-foreground">Sold</span>
            </div>
          </div>
          
        </div>
      </main>

      {/* Footer / Summary Panel */}
      {selectedSeats.length > 0 && (
        <div className="fixed bottom-0 left-0 w-full bg-card border-t shadow-[0_-10px_40px_rgba(0,0,0,0.1)] z-50 animate-in slide-in-from-bottom-full duration-300">
          <div className="container mx-auto px-4 py-4 flex flex-col md:flex-row items-center justify-between gap-4">
            <div className="flex-1 flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <span className="font-bold">{selectedSeats.length} Tickets selected</span>
                <span className="text-sm text-muted-foreground">
                  ({selectedSeats.map(id => {
                    const seat = seatLayout.seats.find(s => s.id === id);
                    return seat ? `${seat.row}${seat.number}` : '';
                  }).join(', ')})
                </span>
              </div>
              <div className="flex items-center gap-2 text-primary font-bold text-xl">
                ₹{totalPrice}
              </div>
            </div>
            
            <Button 
              size="lg" 
              className="w-full md:w-auto px-12 text-lg h-14 rounded-xl"
              onClick={handleBook}
              disabled={createBookingMutation.isPending}
            >
              {createBookingMutation.isPending ? "Holding Seats..." : "Proceed to Pay"}
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
