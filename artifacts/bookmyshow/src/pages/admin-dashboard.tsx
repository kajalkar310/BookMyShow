import { Navbar } from "@/components/layout/Navbar";
import { useGetDashboardStats } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Activity, CreditCard, Users, Film } from "lucide-react";
import { format } from "date-fns";
import { useAuth } from "@/contexts/AuthContext";
import { useLocation } from "wouter";
import { useEffect } from "react";

export default function AdminDashboard() {
  const { user, isLoading: isAuthLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isAuthLoading && (!user || user.role !== 'ADMIN')) {
      setLocation("/");
    }
  }, [user, isAuthLoading, setLocation]);

  const { data: stats, isLoading } = useGetDashboardStats({
    query: {
      enabled: !!user && user.role === 'ADMIN'
    }
  });

  if (isAuthLoading) return null;
  if (!user || user.role !== 'ADMIN') return null;

  return (
    <div className="min-h-screen bg-muted/20">
      <Navbar />
      
      <main className="container mx-auto px-4 py-8">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight">Admin Dashboard</h1>
          <p className="text-muted-foreground">Overview of platform metrics and activities.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {isLoading ? (
            Array.from({ length: 4 }).map((_, i) => <Skeleton key={i} className="h-32 w-full rounded-xl" />)
          ) : stats ? (
            <>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
                  <CreditCard className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold text-primary">₹{stats.totalRevenue.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Total Bookings</CardTitle>
                  <Activity className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalBookings.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Users</CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.totalUsers.toLocaleString()}</div>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Active Movies</CardTitle>
                  <Film className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">{stats.activeMovies}</div>
                </CardContent>
              </Card>
            </>
          ) : null}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          <div className="lg:col-span-2">
            <Card>
              <CardHeader>
                <CardTitle>Recent Bookings</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : stats?.recentBookings && stats.recentBookings.length > 0 ? (
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead>
                        <tr className="border-b text-left text-sm text-muted-foreground">
                          <th className="pb-3 font-medium">ID</th>
                          <th className="pb-3 font-medium">Movie</th>
                          <th className="pb-3 font-medium">Amount</th>
                          <th className="pb-3 font-medium">Status</th>
                          <th className="pb-3 font-medium">Date</th>
                        </tr>
                      </thead>
                      <tbody className="text-sm">
                        {stats.recentBookings.map(booking => (
                          <tr key={booking.id} className="border-b last:border-0">
                            <td className="py-4 font-mono">#{booking.id}</td>
                            <td className="py-4 font-medium">{booking.show?.movie.title || 'Unknown'}</td>
                            <td className="py-4">₹{booking.totalAmount.toFixed(2)}</td>
                            <td className="py-4">
                              <span className={`px-2 py-1 rounded text-xs font-medium ${
                                booking.status === 'CONFIRMED' ? 'bg-green-100 text-green-700 dark:bg-green-900/30' :
                                booking.status === 'CANCELLED' ? 'bg-red-100 text-red-700 dark:bg-red-900/30' :
                                'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30'
                              }`}>
                                {booking.status}
                              </span>
                            </td>
                            <td className="py-4 text-muted-foreground">{format(new Date(booking.createdAt), 'MMM dd, yyyy')}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No recent bookings</div>
                )}
              </CardContent>
            </Card>
          </div>

          <div>
            <Card>
              <CardHeader>
                <CardTitle>Top Movies</CardTitle>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <Skeleton className="h-[300px] w-full" />
                ) : stats?.topMovies && stats.topMovies.length > 0 ? (
                  <div className="space-y-4">
                    {stats.topMovies.map((movie, index) => (
                      <div key={movie.id} className="flex items-center gap-4">
                        <div className="w-8 h-8 rounded bg-muted flex items-center justify-center font-bold text-muted-foreground">
                          {index + 1}
                        </div>
                        {movie.posterUrl ? (
                          <img src={movie.posterUrl} alt={movie.title} className="w-12 h-16 object-cover rounded shadow-sm" />
                        ) : (
                          <div className="w-12 h-16 bg-muted rounded" />
                        )}
                        <div>
                          <p className="font-bold line-clamp-1">{movie.title}</p>
                          <p className="text-xs text-muted-foreground">{movie.genre}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="text-center py-8 text-muted-foreground">No top movies data</div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
