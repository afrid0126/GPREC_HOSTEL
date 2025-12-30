import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  BedDouble,
  CreditCard,
  MessageSquare,
  Bell,
  CheckCircle,
  Clock,
  AlertCircle,
} from "lucide-react";
import { format } from "date-fns";

interface RoomAllocation {
  id: string;
  room_id: string;
  status: string;
  check_in_date: string | null;
  rooms: {
    room_number: string;
    room_type: string;
    floor: number;
    monthly_fee: number;
  };
}

interface FeePayment {
  id: string;
  amount: number;
  month_for: string;
  status: string;
  payment_date: string;
}

interface Complaint {
  id: string;
  title: string;
  status: string;
  priority: string;
  created_at: string;
}

interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: string;
  created_at: string;
}

const Dashboard = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [roomAllocation, setRoomAllocation] = useState<RoomAllocation | null>(null);
  const [recentPayments, setRecentPayments] = useState<FeePayment[]>([]);
  const [recentComplaints, setRecentComplaints] = useState<Complaint[]>([]);
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);
  const [pendingFees, setPendingFees] = useState(0);

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }
    if (user) {
      fetchDashboardData();
    }
  }, [user, authLoading, navigate]);

  const fetchDashboardData = async () => {
    if (!user) return;

    try {
      // Fetch room allocation
      const { data: allocation } = await supabase
        .from("room_allocations")
        .select(`
          id,
          room_id,
          status,
          check_in_date,
          rooms (
            room_number,
            room_type,
            floor,
            monthly_fee
          )
        `)
        .eq("student_id", user.id)
        .eq("status", "active")
        .maybeSingle();

      if (allocation) {
        setRoomAllocation(allocation as unknown as RoomAllocation);
        setPendingFees((allocation as any).rooms?.monthly_fee || 0);
      }

      // Fetch recent payments
      const { data: payments } = await supabase
        .from("fee_payments")
        .select("*")
        .eq("student_id", user.id)
        .order("payment_date", { ascending: false })
        .limit(3);

      if (payments) setRecentPayments(payments);

      // Fetch recent complaints
      const { data: complaints } = await supabase
        .from("complaints")
        .select("*")
        .eq("student_id", user.id)
        .order("created_at", { ascending: false })
        .limit(3);

      if (complaints) setRecentComplaints(complaints);

      // Fetch announcements
      const { data: announceData } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(5);

      if (announceData) setAnnouncements(announceData);
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
      case "resolved":
        return <Badge className="bg-hostel-teal text-white">{status}</Badge>;
      case "pending":
        return <Badge className="bg-hostel-amber text-hostel-navy">{status}</Badge>;
      case "in_progress":
        return <Badge className="bg-primary text-primary-foreground">In Progress</Badge>;
      default:
        return <Badge variant="secondary">{status}</Badge>;
    }
  };

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-64" />
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        {/* Welcome Section */}
        <div>
          <h1 className="font-display text-3xl font-bold">Welcome back!</h1>
          <p className="text-muted-foreground">
            Here's an overview of your hostel accommodation.
          </p>
        </div>

        {/* Quick Stats */}
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Room Status</CardTitle>
              <BedDouble className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              {roomAllocation ? (
                <>
                  <p className="text-2xl font-bold">{roomAllocation.rooms.room_number}</p>
                  <p className="text-xs text-muted-foreground">
                    Floor {roomAllocation.rooms.floor} • {roomAllocation.rooms.room_type}
                  </p>
                </>
              ) : (
                <>
                  <p className="text-2xl font-bold">No Room</p>
                  <p className="text-xs text-muted-foreground">Not allocated yet</p>
                </>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Fee</CardTitle>
              <CreditCard className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{pendingFees.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">Due this month</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Complaints</CardTitle>
              <MessageSquare className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                {recentComplaints.filter((c) => c.status === "pending").length}
              </p>
              <p className="text-xs text-muted-foreground">Pending issues</p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Announcements</CardTitle>
              <Bell className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">{announcements.length}</p>
              <p className="text-xs text-muted-foreground">Recent updates</p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content Grid */}
        <div className="grid gap-6 lg:grid-cols-2">
          {/* Room Details */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <BedDouble className="h-5 w-5" />
                Room Details
              </CardTitle>
              <CardDescription>Your current room allocation</CardDescription>
            </CardHeader>
            <CardContent>
              {roomAllocation ? (
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Room Number</p>
                      <p className="font-semibold">{roomAllocation.rooms.room_number}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Room Type</p>
                      <p className="font-semibold capitalize">{roomAllocation.rooms.room_type}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Floor</p>
                      <p className="font-semibold">Floor {roomAllocation.rooms.floor}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Monthly Fee</p>
                      <p className="font-semibold">₹{roomAllocation.rooms.monthly_fee.toLocaleString()}</p>
                    </div>
                  </div>
                  {roomAllocation.check_in_date && (
                    <div>
                      <p className="text-sm text-muted-foreground">Check-in Date</p>
                      <p className="font-semibold">
                        {format(new Date(roomAllocation.check_in_date), "PPP")}
                      </p>
                    </div>
                  )}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <BedDouble className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">No room allocated yet.</p>
                  <Button className="mt-4" onClick={() => navigate("/rooms")}>
                    Browse Available Rooms
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Payments */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="h-5 w-5" />
                Recent Payments
              </CardTitle>
              <CardDescription>Your payment history</CardDescription>
            </CardHeader>
            <CardContent>
              {recentPayments.length > 0 ? (
                <div className="space-y-4">
                  {recentPayments.map((payment) => (
                    <div
                      key={payment.id}
                      className="flex items-center justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="font-medium">₹{payment.amount.toLocaleString()}</p>
                        <p className="text-sm text-muted-foreground">
                          {format(new Date(payment.month_for), "MMMM yyyy")}
                        </p>
                      </div>
                      {getStatusBadge(payment.status)}
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate("/fees")}
                  >
                    View All Payments
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <CreditCard className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">No payment history yet.</p>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Recent Complaints */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                My Complaints
              </CardTitle>
              <CardDescription>Track your submitted issues</CardDescription>
            </CardHeader>
            <CardContent>
              {recentComplaints.length > 0 ? (
                <div className="space-y-4">
                  {recentComplaints.map((complaint) => (
                    <div
                      key={complaint.id}
                      className="flex items-start justify-between border-b border-border pb-4 last:border-0 last:pb-0"
                    >
                      <div className="flex items-start gap-3">
                        {complaint.status === "resolved" ? (
                          <CheckCircle className="mt-0.5 h-4 w-4 text-hostel-teal" />
                        ) : complaint.status === "in_progress" ? (
                          <Clock className="mt-0.5 h-4 w-4 text-primary" />
                        ) : (
                          <AlertCircle className="mt-0.5 h-4 w-4 text-hostel-amber" />
                        )}
                        <div>
                          <p className="font-medium">{complaint.title}</p>
                          <p className="text-sm text-muted-foreground">
                            {format(new Date(complaint.created_at), "PPp")}
                          </p>
                        </div>
                      </div>
                      {getStatusBadge(complaint.status)}
                    </div>
                  ))}
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => navigate("/complaints")}
                  >
                    View All Complaints
                  </Button>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <MessageSquare className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">No complaints submitted yet.</p>
                  <Button
                    className="mt-4"
                    variant="amber"
                    onClick={() => navigate("/complaints")}
                  >
                    Submit a Complaint
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Announcements */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Bell className="h-5 w-5" />
                Announcements
              </CardTitle>
              <CardDescription>Latest updates from the hostel</CardDescription>
            </CardHeader>
            <CardContent>
              {announcements.length > 0 ? (
                <div className="space-y-4">
                  {announcements.slice(0, 3).map((announcement) => (
                    <div
                      key={announcement.id}
                      className={`rounded-lg border p-3 ${
                        announcement.priority === "high"
                          ? "border-hostel-amber bg-hostel-amber/5"
                          : "border-border"
                      }`}
                    >
                      <div className="flex items-start gap-2">
                        <Bell
                          className={`mt-0.5 h-4 w-4 shrink-0 ${
                            announcement.priority === "high"
                              ? "text-hostel-amber"
                              : "text-muted-foreground"
                          }`}
                        />
                        <div>
                          <p className="font-medium">{announcement.title}</p>
                          <p className="mt-1 text-sm text-muted-foreground line-clamp-2">
                            {announcement.content}
                          </p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center py-8 text-center">
                  <Bell className="mb-4 h-12 w-12 text-muted-foreground" />
                  <p className="text-muted-foreground">No announcements yet.</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default Dashboard;
