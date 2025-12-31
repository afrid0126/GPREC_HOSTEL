import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Users, BedDouble, CreditCard, AlertCircle, CheckCircle, Clock } from "lucide-react";

interface DashboardStats {
  totalStudents: number;
  totalRooms: number;
  occupiedBeds: number;
  totalBeds: number;
  pendingPayments: number;
  pendingComplaints: number;
}

const AdminDashboard = () => {
  const [stats, setStats] = useState<DashboardStats>({
    totalStudents: 0,
    totalRooms: 0,
    occupiedBeds: 0,
    totalBeds: 0,
    pendingPayments: 0,
    pendingComplaints: 0,
  });
  const [recentComplaints, setRecentComplaints] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchStats();
    fetchRecentComplaints();
  }, []);

  const fetchStats = async () => {
    try {
      // Fetch students count
      const { count: studentsCount } = await supabase
        .from("profiles")
        .select("*", { count: "exact", head: true });

      // Fetch rooms data
      const { data: rooms } = await supabase.from("rooms").select("capacity, current_occupancy");
      const totalRooms = rooms?.length || 0;
      const totalBeds = rooms?.reduce((sum, r) => sum + r.capacity, 0) || 0;
      const occupiedBeds = rooms?.reduce((sum, r) => sum + r.current_occupancy, 0) || 0;

      // Fetch pending payments
      const { count: pendingPayments } = await supabase
        .from("fee_payments")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      // Fetch pending complaints
      const { count: pendingComplaints } = await supabase
        .from("complaints")
        .select("*", { count: "exact", head: true })
        .eq("status", "pending");

      setStats({
        totalStudents: studentsCount || 0,
        totalRooms,
        occupiedBeds,
        totalBeds,
        pendingPayments: pendingPayments || 0,
        pendingComplaints: pendingComplaints || 0,
      });
    } catch (error) {
      console.error("Error fetching stats:", error);
    } finally {
      setLoading(false);
    }
  };

  const fetchRecentComplaints = async () => {
    const { data } = await supabase
      .from("complaints")
      .select("*, profiles:student_id(full_name, email)")
      .order("created_at", { ascending: false })
      .limit(5);
    setRecentComplaints(data || []);
  };

  const statCards = [
    {
      title: "Total Students",
      value: stats.totalStudents,
      icon: Users,
      color: "bg-primary/10 text-primary",
    },
    {
      title: "Rooms",
      value: stats.totalRooms,
      icon: BedDouble,
      color: "bg-teal-500/10 text-teal-600",
    },
    {
      title: "Bed Occupancy",
      value: `${stats.occupiedBeds}/${stats.totalBeds}`,
      icon: BedDouble,
      color: "bg-amber-500/10 text-amber-600",
    },
    {
      title: "Pending Payments",
      value: stats.pendingPayments,
      icon: CreditCard,
      color: "bg-destructive/10 text-destructive",
    },
    {
      title: "Pending Complaints",
      value: stats.pendingComplaints,
      icon: AlertCircle,
      color: "bg-orange-500/10 text-orange-600",
    },
  ];

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "resolved":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-green-100 px-2 py-1 text-xs font-medium text-green-700">
            <CheckCircle className="h-3 w-3" /> Resolved
          </span>
        );
      case "in_progress":
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-blue-100 px-2 py-1 text-xs font-medium text-blue-700">
            <Clock className="h-3 w-3" /> In Progress
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2 py-1 text-xs font-medium text-amber-700">
            <AlertCircle className="h-3 w-3" /> Pending
          </span>
        );
    }
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Admin Dashboard</h1>
          <p className="text-muted-foreground">Overview of hostel management</p>
        </div>

        {/* Stats Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          {statCards.map((stat) => (
            <Card key={stat.title} className="border-border/50">
              <CardContent className="p-4">
                <div className="flex items-center gap-3">
                  <div className={`rounded-lg p-2 ${stat.color}`}>
                    <stat.icon className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-2xl font-bold">{loading ? "..." : stat.value}</p>
                    <p className="text-xs text-muted-foreground">{stat.title}</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Recent Complaints */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle className="text-lg">Recent Complaints</CardTitle>
          </CardHeader>
          <CardContent>
            {recentComplaints.length === 0 ? (
              <p className="text-muted-foreground">No complaints found.</p>
            ) : (
              <div className="space-y-3">
                {recentComplaints.map((complaint) => (
                  <div
                    key={complaint.id}
                    className="flex items-center justify-between rounded-lg border border-border/50 p-3"
                  >
                    <div>
                      <p className="font-medium">{complaint.title}</p>
                      <p className="text-sm text-muted-foreground">
                        {complaint.profiles?.full_name || "Unknown"} • {complaint.category}
                      </p>
                    </div>
                    {getStatusBadge(complaint.status)}
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminDashboard;
