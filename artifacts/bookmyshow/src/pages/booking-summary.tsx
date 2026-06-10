import { useEffect, useState } from "react";
import { useParams, useLocation } from "wouter";
import { useGetBooking, useCreatePaymentOrder, useVerifyPayment, getGetBookingQueryKey } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardFooter, CardDescription } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Skeleton } from "@/components/ui/skeleton";
import { ShieldCheck, ChevronLeft, CreditCard } from "lucide-react";
import { format } from "date-fns";
import { useToast } from "@/hooks/use-toast";

// Add razorpay types to window
declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function BookingSummary() {
  const params = useParams();
  const bookingId = parseInt(params.bookingId || "0");
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  
  const [isRazorpayLoaded, setIsRazorpayLoaded] = useState(false);

  useEffect(() => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => setIsRazorpayLoaded(true);
    document.body.appendChild(script);
    return () => {
      document.body.removeChild(script);
    };
  }, []);

  const { data: booking, isLoading: isBookingLoading, isError } = useGetBooking(bookingId, {
    query: {
      enabled: !!bookingId,
      queryKey: getGetBookingQueryKey(bookingId)
    }
  });

  const createPaymentMutation = useCreatePaymentOrder();
  const verifyPaymentMutation = useVerifyPayment();

  if (isBookingLoading) {
    return (
      <div className="min-h-screen bg-muted/30 p-4 md:p-8 flex justify-center">
        <Skeleton className="w-full max-w-xl h-[600px] rounded-xl" />
      </div>
    );
  }

  if (isError || !booking || !booking.show || !booking.seats) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center">
        <h2 className="text-xl font-bold mb-4">Booking not found or expired</h2>
        <Button onClick={() => setLocation("/")}>Back to Home</Button>
      </div>
    );
  }

  if (booking.status === 'CONFIRMED') {
    // Redirect to my bookings if already paid
    setLocation("/bookings");
    return null;
  }

  const convenienceFee = booking.totalAmount * 0.1; // 10% fee roughly
  const grandTotal = booking.totalAmount + convenienceFee;

  const handlePayment = () => {
    if (!isRazorpayLoaded) {
      toast({ title: "Payment system loading...", description: "Please wait a moment and try again." });
      return;
    }

    createPaymentMutation.mutate(
      { data: { bookingId } },
      {
        onSuccess: (orderData) => {
          const options = {
            key: orderData.key,
            amount: orderData.amount,
            currency: orderData.currency,
            name: "ShowTime",
            description: `${booking.show?.movie.title} Tickets`,
            order_id: orderData.orderId,
            handler: function (response: any) {
              // Verify payment
              verifyPaymentMutation.mutate(
                {
                  data: {
                    bookingId,
                    razorpayOrderId: response.razorpay_order_id,
                    razorpayPaymentId: response.razorpay_payment_id,
                    razorpaySignature: response.razorpay_signature,
                  }
                },
                {
                  onSuccess: () => {
                    toast({
                      title: "Payment Successful",
                      description: "Your tickets have been confirmed!",
                    });
                    setLocation("/bookings");
                  },
                  onError: () => {
                    toast({
                      variant: "destructive",
                      title: "Verification Failed",
                      description: "Payment verification failed. If money was deducted, it will be refunded.",
                    });
                  }
                }
              );
            },
            theme: {
              color: "hsl(349 93% 62%)" // Primary color
            }
          };

          const rzp = new window.Razorpay(options);
          rzp.open();
        },
        onError: (error) => {
          toast({
            variant: "destructive",
            title: "Payment Error",
            description: error.message || "Failed to initialize payment.",
          });
        }
      }
    );
  };

  return (
    <div className="min-h-screen bg-muted/30 pb-12">
      <header className="bg-card border-b px-4 h-16 flex items-center">
        <div className="container mx-auto flex items-center">
          <Button variant="ghost" className="-ml-4 gap-2" onClick={() => window.history.back()}>
            <ChevronLeft className="h-4 w-4" /> Back
          </Button>
          <span className="font-bold text-lg mx-auto">Booking Summary</span>
          <div className="w-20" /> {/* Spacer */}
        </div>
      </header>

      <main className="container mx-auto px-4 pt-8">
        <div className="max-w-3xl mx-auto grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="md:col-span-2 space-y-6">
            <Card className="border-0 shadow-lg bg-card/80 backdrop-blur">
              <CardHeader className="bg-primary/5 border-b">
                <CardTitle className="text-xl">{booking.show.movie.title}</CardTitle>
                <CardDescription className="text-foreground">
                  {booking.show.language} • {booking.show.format}
                </CardDescription>
              </CardHeader>
              <CardContent className="p-6">
                <div className="flex gap-4">
                  <div className="w-1/3">
                    {booking.show.movie.posterUrl && (
                      <img src={booking.show.movie.posterUrl} alt="Poster" className="w-full rounded-lg aspect-[2/3] object-cover shadow-md" />
                    )}
                  </div>
                  <div className="w-2/3 space-y-4">
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Theatre</p>
                      <p className="font-semibold">{booking.show.theatre.name}</p>
                      <p className="text-sm">{booking.show.theatre.address}, {booking.show.theatre.city.name}</p>
                    </div>
                    
                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Date & Time</p>
                      <p className="font-semibold">{format(new Date(booking.show.startTime), 'EEE, dd MMM yyyy')}</p>
                      <p className="font-semibold">{format(new Date(booking.show.startTime), 'hh:mm a')}</p>
                    </div>

                    <div>
                      <p className="text-sm text-muted-foreground mb-1">Seats ({booking.seats.length})</p>
                      <div className="flex flex-wrap gap-2">
                        {booking.seats.map(s => (
                          <span key={s.id} className="bg-muted px-2 py-1 rounded text-sm font-medium">
                            {s.row}{s.number}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="bg-blue-500/10 border border-blue-500/20 rounded-xl p-4 flex items-start gap-3">
              <ShieldCheck className="h-5 w-5 text-blue-500 mt-0.5" />
              <div>
                <h4 className="font-medium text-blue-700 dark:text-blue-400">Secure Payment</h4>
                <p className="text-sm text-blue-600/80 dark:text-blue-400/80">Your payment is processed securely via Razorpay. Cancellations allowed up to 4 hours before the show.</p>
              </div>
            </div>
          </div>

          <div className="md:col-span-1">
            <Card className="sticky top-24 border-0 shadow-lg">
              <CardHeader>
                <CardTitle>Price Details</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Tickets x{booking.seats.length}</span>
                  <span className="font-medium">₹{booking.totalAmount.toFixed(2)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-1">Convenience Fee</span>
                  <span className="font-medium">₹{convenienceFee.toFixed(2)}</span>
                </div>
                <Separator />
                <div className="flex justify-between items-center py-2">
                  <span className="font-bold text-lg">Total</span>
                  <span className="font-bold text-xl text-primary">₹{grandTotal.toFixed(2)}</span>
                </div>
              </CardContent>
              <CardFooter>
                <Button 
                  className="w-full h-12 text-lg rounded-xl" 
                  onClick={handlePayment}
                  disabled={createPaymentMutation.isPending || verifyPaymentMutation.isPending || !isRazorpayLoaded}
                >
                  <CreditCard className="mr-2 h-5 w-5" />
                  {verifyPaymentMutation.isPending ? "Verifying..." : createPaymentMutation.isPending ? "Processing..." : "Pay Now"}
                </Button>
              </CardFooter>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
