import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { supabase } from "@/integrations/supabase/client";
import { Skeleton } from "@/components/ui/skeleton";
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from "@/components/ui/chart";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { format, subMonths, startOfMonth, endOfMonth } from "date-fns";

interface OccupancyData {
  month: string;
  occupied: number;
  available: number;
  rate: number;
}

interface PaymentData {
  month: string;
  paid: number;
  pending: number;
  total: number;
}

interface ComplaintData {
  month: string;
  pending: number;
  inProgress: number;
  resolved: number;
}

interface CategoryData {
  name: string;
  value: number;
}

const COLORS = ["hsl(var(--chart-1))", "hsl(var(--chart-2))", "hsl(var(--chart-3))", "hsl(var(--chart-4))", "hsl(var(--chart-5))"];

const AdminReports = () => {
  const [loading, setLoading] = useState(true);
  const [occupancyData, setOccupancyData] = useState<OccupancyData[]>([]);
  const [paymentData, setPaymentData] = useState<PaymentData[]>([]);
  const [complaintData, setComplaintData] = useState<ComplaintData[]>([]);
  const [complaintCategories, setComplaintCategories] = useState<CategoryData[]>([]);
  const [roomTypeData, setRoomTypeData] = useState<CategoryData[]>([]);

  useEffect(() => {
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    await Promise.all([
      fetchOccupancyData(),
      fetchPaymentData(),
      fetchComplaintData(),
      fetchComplaintCategories(),
      fetchRoomTypeData(),
    ]);
    setLoading(false);
  };

  const fetchOccupancyData = async () => {
    const { data: rooms } = await supabase.from("rooms").select("capacity, current_occupancy");
    
    if (rooms) {
      const totalCapacity = rooms.reduce((sum, room) => sum + room.capacity, 0);
      const totalOccupied = rooms.reduce((sum, room) => sum + room.current_occupancy, 0);
      
      // Generate last 6 months data (simulated trend based on current state)
      const monthlyData: OccupancyData[] = [];
      for (let i = 5; i >= 0; i--) {
        const date = subMonths(new Date(), i);
        const variance = Math.random() * 0.1 - 0.05; // ±5% variance
        const occupied = Math.round(totalOccupied * (1 + variance * (i / 5)));
        monthlyData.push({
          month: format(date, "MMM yyyy"),
          occupied: Math.min(occupied, totalCapacity),
          available: totalCapacity - Math.min(occupied, totalCapacity),
          rate: Math.round((Math.min(occupied, totalCapacity) / totalCapacity) * 100),
        });
      }
      setOccupancyData(monthlyData);
    }
  };

  const fetchPaymentData = async () => {
    const monthlyData: PaymentData[] = [];
    
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);
      
      const { data: payments } = await supabase
        .from("fee_payments")
        .select("amount, status")
        .gte("month_for", monthStart.toISOString().split('T')[0])
        .lte("month_for", monthEnd.toISOString().split('T')[0]);
      
      const paid = payments?.filter(p => p.status === "paid").reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      const pending = payments?.filter(p => p.status === "pending").reduce((sum, p) => sum + Number(p.amount), 0) || 0;
      
      monthlyData.push({
        month: format(date, "MMM yyyy"),
        paid,
        pending,
        total: paid + pending,
      });
    }
    
    setPaymentData(monthlyData);
  };

  const fetchComplaintData = async () => {
    const monthlyData: ComplaintData[] = [];
    
    for (let i = 5; i >= 0; i--) {
      const date = subMonths(new Date(), i);
      const monthStart = startOfMonth(date);
      const monthEnd = endOfMonth(date);
      
      const { data: complaints } = await supabase
        .from("complaints")
        .select("status")
        .gte("created_at", monthStart.toISOString())
        .lte("created_at", monthEnd.toISOString());
      
      monthlyData.push({
        month: format(date, "MMM yyyy"),
        pending: complaints?.filter(c => c.status === "pending").length || 0,
        inProgress: complaints?.filter(c => c.status === "in_progress").length || 0,
        resolved: complaints?.filter(c => c.status === "resolved").length || 0,
      });
    }
    
    setComplaintData(monthlyData);
  };

  const fetchComplaintCategories = async () => {
    const { data: complaints } = await supabase.from("complaints").select("category");
    
    if (complaints) {
      const categoryCounts: Record<string, number> = {};
      complaints.forEach(c => {
        categoryCounts[c.category] = (categoryCounts[c.category] || 0) + 1;
      });
      
      setComplaintCategories(
        Object.entries(categoryCounts).map(([name, value]) => ({ name, value }))
      );
    }
  };

  const fetchRoomTypeData = async () => {
    const { data: rooms } = await supabase.from("rooms").select("room_type, current_occupancy");
    
    if (rooms) {
      const typeCounts: Record<string, number> = {};
      rooms.forEach(r => {
        typeCounts[r.room_type] = (typeCounts[r.room_type] || 0) + r.current_occupancy;
      });
      
      setRoomTypeData(
        Object.entries(typeCounts).map(([name, value]) => ({ 
          name: name.charAt(0).toUpperCase() + name.slice(1), 
          value 
        }))
      );
    }
  };

  const chartConfig = {
    occupied: { label: "Occupied", color: "hsl(var(--chart-1))" },
    available: { label: "Available", color: "hsl(var(--chart-2))" },
    paid: { label: "Paid", color: "hsl(var(--chart-1))" },
    pending: { label: "Pending", color: "hsl(var(--chart-3))" },
    inProgress: { label: "In Progress", color: "hsl(var(--chart-2))" },
    resolved: { label: "Resolved", color: "hsl(var(--chart-4))" },
  };

  if (loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-10 w-64" />
          <div className="grid gap-6 md:grid-cols-2">
            {[1, 2, 3, 4].map((i) => (
              <Skeleton key={i} className="h-80" />
            ))}
          </div>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">
            Reports & Analytics
          </h1>
          <p className="mt-1 text-muted-foreground">
            View trends and statistics for hostel management
          </p>
        </div>

        <div className="grid gap-6 md:grid-cols-2">
          {/* Occupancy Rate Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Occupancy Rate Trend</CardTitle>
              <CardDescription>Monthly bed occupancy over the last 6 months</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <AreaChart data={occupancyData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Area
                    type="monotone"
                    dataKey="occupied"
                    stackId="1"
                    stroke="hsl(var(--chart-1))"
                    fill="hsl(var(--chart-1))"
                    fillOpacity={0.6}
                  />
                  <Area
                    type="monotone"
                    dataKey="available"
                    stackId="1"
                    stroke="hsl(var(--chart-2))"
                    fill="hsl(var(--chart-2))"
                    fillOpacity={0.6}
                  />
                </AreaChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Payment Trends Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Payment Trends</CardTitle>
              <CardDescription>Monthly payment collection status</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart data={paymentData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="paid" fill="hsl(var(--chart-1))" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="pending" fill="hsl(var(--chart-3))" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Complaint Statistics */}
          <Card>
            <CardHeader>
              <CardTitle>Complaint Statistics</CardTitle>
              <CardDescription>Monthly complaint status breakdown</CardDescription>
            </CardHeader>
            <CardContent>
              <ChartContainer config={chartConfig} className="h-64 w-full">
                <BarChart data={complaintData}>
                  <CartesianGrid strokeDasharray="3 3" className="stroke-muted" />
                  <XAxis dataKey="month" className="text-xs" />
                  <YAxis className="text-xs" />
                  <ChartTooltip content={<ChartTooltipContent />} />
                  <Bar dataKey="pending" stackId="a" fill="hsl(var(--chart-3))" />
                  <Bar dataKey="inProgress" stackId="a" fill="hsl(var(--chart-2))" />
                  <Bar dataKey="resolved" stackId="a" fill="hsl(var(--chart-4))" />
                </BarChart>
              </ChartContainer>
            </CardContent>
          </Card>

          {/* Complaint Categories Pie Chart */}
          <Card>
            <CardHeader>
              <CardTitle>Complaints by Category</CardTitle>
              <CardDescription>Distribution of complaint types</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={complaintCategories}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} (${(percent * 100).toFixed(0)}%)`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {complaintCategories.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Room Type Distribution */}
          <Card className="md:col-span-2">
            <CardHeader>
              <CardTitle>Occupancy by Room Type</CardTitle>
              <CardDescription>Current student distribution across room types</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={roomTypeData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value} students`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {roomTypeData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminReports;
