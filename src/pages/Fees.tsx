import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { useAuth } from "@/lib/auth";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { CreditCard, CheckCircle, Clock, AlertCircle, IndianRupee } from "lucide-react";
import { format } from "date-fns";

interface FeePayment {
  id: string;
  amount: number;
  month_for: string;
  status: string;
  payment_date: string;
  payment_method: string | null;
  transaction_id: string | null;
}

interface RoomAllocation {
  rooms: {
    monthly_fee: number;
    room_number: string;
  };
}

const Fees = () => {
  const { user, loading: authLoading } = useAuth();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [payments, setPayments] = useState<FeePayment[]>([]);
  const [monthlyFee, setMonthlyFee] = useState(0);
  const [roomNumber, setRoomNumber] = useState("");

  useEffect(() => {
    if (!authLoading && !user) {
      navigate("/login");
      return;
    }
    if (user) {
      fetchData();
    }
  }, [user, authLoading, navigate]);

  const fetchData = async () => {
    if (!user) return;

    try {
      // Fetch payments
      const { data: paymentData } = await supabase
        .from("fee_payments")
        .select("*")
        .eq("student_id", user.id)
        .order("month_for", { ascending: false });

      if (paymentData) setPayments(paymentData);

      // Fetch room allocation for monthly fee
      const { data: allocation } = await supabase
        .from("room_allocations")
        .select(`
          rooms (
            monthly_fee,
            room_number
          )
        `)
        .eq("student_id", user.id)
        .eq("status", "active")
        .maybeSingle();

      if (allocation) {
        const alloc = allocation as unknown as RoomAllocation;
        setMonthlyFee(alloc.rooms?.monthly_fee || 0);
        setRoomNumber(alloc.rooms?.room_number || "");
      }
    } catch (error) {
      console.error("Error fetching fee data:", error);
    } finally {
      setLoading(false);
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "paid":
        return <CheckCircle className="h-4 w-4 text-hostel-teal" />;
      case "pending":
        return <Clock className="h-4 w-4 text-hostel-amber" />;
      default:
        return <AlertCircle className="h-4 w-4 text-destructive" />;
    }
  };

  const getStatusBadge = (status: string) => {
    switch (status) {
      case "paid":
        return <Badge className="bg-hostel-teal text-white">Paid</Badge>;
      case "pending":
        return <Badge className="bg-hostel-amber text-hostel-navy">Pending</Badge>;
      default:
        return <Badge variant="destructive">{status}</Badge>;
    }
  };

  const totalPaid = payments
    .filter((p) => p.status === "paid")
    .reduce((acc, p) => acc + Number(p.amount), 0);

  if (authLoading || loading) {
    return (
      <DashboardLayout>
        <div className="space-y-6">
          <Skeleton className="h-8 w-48" />
          <div className="grid gap-6 md:grid-cols-3">
            {[...Array(3)].map((_, i) => (
              <Skeleton key={i} className="h-32" />
            ))}
          </div>
          <Skeleton className="h-64" />
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Fee Status</h1>
          <p className="text-muted-foreground">
            View and track your hostel fee payments.
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid gap-6 md:grid-cols-3">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Monthly Fee</CardTitle>
              <IndianRupee className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{monthlyFee.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">
                {roomNumber ? `Room ${roomNumber}` : "No room allocated"}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
              <CheckCircle className="h-4 w-4 text-hostel-teal" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">₹{totalPaid.toLocaleString()}</p>
              <p className="text-xs text-muted-foreground">
                {payments.filter((p) => p.status === "paid").length} payments
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between pb-2">
              <CardTitle className="text-sm font-medium">Pending</CardTitle>
              <Clock className="h-4 w-4 text-hostel-amber" />
            </CardHeader>
            <CardContent>
              <p className="text-2xl font-bold">
                ₹{payments
                  .filter((p) => p.status === "pending")
                  .reduce((acc, p) => acc + Number(p.amount), 0)
                  .toLocaleString()}
              </p>
              <p className="text-xs text-muted-foreground">
                {payments.filter((p) => p.status === "pending").length} pending
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Payment History */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard className="h-5 w-5" />
              Payment History
            </CardTitle>
            <CardDescription>Complete record of your fee payments</CardDescription>
          </CardHeader>
          <CardContent>
            {payments.length > 0 ? (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Month</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Payment Date</TableHead>
                    <TableHead>Method</TableHead>
                    <TableHead>Transaction ID</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {payments.map((payment) => (
                    <TableRow key={payment.id}>
                      <TableCell className="font-medium">
                        {format(new Date(payment.month_for), "MMMM yyyy")}
                      </TableCell>
                      <TableCell>₹{Number(payment.amount).toLocaleString()}</TableCell>
                      <TableCell>
                        {format(new Date(payment.payment_date), "PPP")}
                      </TableCell>
                      <TableCell className="capitalize">
                        {payment.payment_method || "-"}
                      </TableCell>
                      <TableCell className="font-mono text-sm">
                        {payment.transaction_id || "-"}
                      </TableCell>
                      <TableCell>{getStatusBadge(payment.status)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            ) : (
              <div className="flex flex-col items-center justify-center py-12 text-center">
                <CreditCard className="mb-4 h-12 w-12 text-muted-foreground" />
                <p className="text-lg font-medium">No Payment Records</p>
                <p className="text-muted-foreground">
                  Your payment history will appear here.
                </p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Payment Info */}
        <Card>
          <CardHeader>
            <CardTitle>Payment Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="rounded-lg border border-border bg-muted/30 p-4">
              <h4 className="font-semibold">Payment Methods Accepted</h4>
              <ul className="mt-2 list-inside list-disc text-sm text-muted-foreground">
                <li>UPI (GPay, PhonePe, Paytm)</li>
                <li>Net Banking</li>
                <li>Debit/Credit Card</li>
                <li>Cash at Hostel Office</li>
              </ul>
            </div>
            <div className="rounded-lg border border-hostel-amber/30 bg-hostel-amber/5 p-4">
              <h4 className="font-semibold text-hostel-amber">Important</h4>
              <p className="mt-1 text-sm text-muted-foreground">
                Fee payment is due by the 10th of every month. Late payments may
                attract a penalty of ₹50 per day.
              </p>
            </div>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default Fees;
