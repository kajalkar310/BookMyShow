import { Navbar } from "@/components/layout/Navbar";
import { useGetUserBookings, useCancelBooking, getGetUserBookingsQueryKey } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { format } from "date-fns";
import { Ticket, Calendar, Clock, MapPin, QrCode } from "lucide-react";
import { useQueryClient } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

export default function MyBookings() {
  const { data: bookings, isLoading } = useGetUserBookings();
  const cancelMutation = useCancelBooking();
  const queryClient = useQueryClient();
  const { toast } = useToast();

  const handleCancel = (bookingId: number) => {
    cancelMutation.mutate(
      { bookingId },
      {
        onSuccess: () => {
          toast({ title: "Booking Cancelled", description: "Your refund will be processed shortly." });
          queryClient.invalidateQueries({ queryKey: getGetUserBookingsQueryKey() });
        },
        onError: (error) => {
          toast({ variant: "destructive", title: "Error", description: error.message });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8 max-w-4xl">
        <h1 className="text-3xl font-bold mb-8">My Bookings</h1>

        {isLoading ? (
          <div className="space-y-6">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        ) : bookings && bookings.length > 0 ? (
          <div className="space-y-6">
            {bookings.map(booking => {
              if (!booking.show) return null;
              
              const isPast = new Date(booking.show.startTime) < new Date();
              const canCancel = booking.status === 'CONFIRMED' && !isPast;
              
              return (
                <Card key={booking.id} className="overflow-hidden border-0 shadow-md">
                  <div className="flex flex-col md:flex-row">
                    <div className="md:w-1/4 bg-muted flex items-center justify-center p-6 border-b md:border-b-0 md:border-r border-dashed border-border relative">
                      {booking.status === 'CONFIRMED' ? (
                        <div className="text-center">
                          <QrCode className="h-32 w-32 mx-auto text-primary mb-2 opacity-80" />
                          <p className="text-xs text-muted-foreground uppercase font-mono tracking-widest">ID: BMS{booking.id.toString().padStart(6, '0')}</p>
                        </div>
                      ) : (
                        <div className="text-center text-muted-foreground">
                          <Ticket className="h-16 w-16 mx-auto mb-2 opacity-20" />
                          <p className="text-sm font-medium">{booking.status}</p>
                        </div>
                      )}
                      
                      {/* Ticket notches */}
                      <div className="absolute top-1/2 -left-3 w-6 h-6 rounded-full bg-muted/20 md:hidden" />
                      <div className="absolute top-1/2 -right-3 w-6 h-6 rounded-full bg-muted/20 md:-right-3 md:top-1/2 md:-mt-3 md:bg-muted/20" />
                    </div>
                    
                    <div className="flex-1 p-6">
                      <div className="flex justify-between items-start mb-4">
                        <div>
                          <Badge 
                            variant="outline" 
                            className={`mb-2 font-semibold ${
                              booking.status === 'CONFIRMED' ? 'border-green-500 text-green-600' : 
                              booking.status === 'CANCELLED' ? 'border-destructive text-destructive' : ''
                            }`}
                          >
                            {booking.status}
                          </Badge>
                          <h2 className="text-2xl font-bold">{booking.show.movie.title}</h2>
                          <p className="text-sm text-muted-foreground mt-1">
                            {booking.show.language} • {booking.show.format}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="text-sm text-muted-foreground">Total Paid</p>
                          <p className="text-xl font-bold text-primary">₹{booking.totalAmount.toFixed(2)}</p>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-4 mb-6">
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-1">
                            <Calendar className="h-4 w-4" /> Date
                          </p>
                          <p className="font-medium">{format(new Date(booking.show.startTime), 'EEE, dd MMM yyyy')}</p>
                        </div>
                        <div>
                          <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-1">
                            <Clock className="h-4 w-4" /> Time
                          </p>
                          <p className="font-medium">{format(new Date(booking.show.startTime), 'hh:mm a')}</p>
                        </div>
                        <div className="col-span-2">
                          <p className="text-sm text-muted-foreground flex items-center gap-1.5 mb-1">
                            <MapPin className="h-4 w-4" /> Venue
                          </p>
                          <p className="font-medium">{booking.show.theatre.name}</p>
                          <p className="text-sm text-muted-foreground">{booking.show.theatre.address}</p>
                        </div>
                        <div className="col-span-2 bg-muted/50 p-3 rounded-lg border">
                          <p className="text-sm text-muted-foreground mb-1">Seats ({booking.seats?.length})</p>
                          <p className="font-medium">
                            {booking.seats?.map(s => `${s.row}${s.number}`).join(', ')}
                          </p>
                        </div>
                      </div>

                      {canCancel && (
                        <div className="flex justify-end pt-4 border-t">
                          <AlertDialog>
                            <AlertDialogTrigger asChild>
                              <Button variant="outline" className="text-destructive border-destructive hover:bg-destructive/10">
                                Cancel Booking
                              </Button>
                            </AlertDialogTrigger>
                            <AlertDialogContent>
                              <AlertDialogHeader>
                                <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                <AlertDialogDescription>
                                  This action cannot be undone. Your booking will be cancelled and the refund will be initiated to your original payment method.
                                </AlertDialogDescription>
                              </AlertDialogHeader>
                              <AlertDialogFooter>
                                <AlertDialogCancel>Close</AlertDialogCancel>
                                <AlertDialogAction 
                                  onClick={() => handleCancel(booking.id)}
                                  className="bg-destructive hover:bg-destructive/90"
                                >
                                  Cancel Booking
                                </AlertDialogAction>
                              </AlertDialogFooter>
                            </AlertDialogContent>
                          </AlertDialog>
                        </div>
                      )}
                    </div>
                  </div>
                </Card>
              );
            })}
          </div>
        ) : (
          <div className="text-center py-20 bg-card rounded-xl border border-dashed">
            <Ticket className="h-16 w-16 mx-auto text-muted-foreground opacity-30 mb-4" />
            <h2 className="text-2xl font-bold mb-2">No Bookings Yet</h2>
            <p className="text-muted-foreground mb-6">You haven't booked any movie tickets yet.</p>
            <Button onClick={() => window.location.href = "/movies"}>Browse Movies</Button>
          </div>
        )}
      </main>
    </div>
  );
}
