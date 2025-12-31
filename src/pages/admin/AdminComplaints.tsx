import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { AlertCircle, CheckCircle, Clock, MessageSquare } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Complaint {
  id: string;
  student_id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  admin_response: string | null;
  created_at: string;
  resolved_at: string | null;
  profiles: {
    full_name: string;
    email: string;
  };
}

const AdminComplaints = () => {
  const [complaints, setComplaints] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedComplaint, setSelectedComplaint] = useState<Complaint | null>(null);
  const [statusFilter, setStatusFilter] = useState("all");
  const [response, setResponse] = useState("");
  const [newStatus, setNewStatus] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchComplaints();
  }, []);

  const fetchComplaints = async () => {
    const { data } = await supabase
      .from("complaints")
      .select("*, profiles:student_id(full_name, email)")
      .order("created_at", { ascending: false });
    
    setComplaints((data as unknown as Complaint[]) || []);
    setLoading(false);
  };

  const handleUpdateComplaint = async () => {
    if (!selectedComplaint) return;

    const updates: any = {
      admin_response: response || selectedComplaint.admin_response,
      status: newStatus || selectedComplaint.status,
    };

    if (newStatus === "resolved") {
      updates.resolved_at = new Date().toISOString();
    }

    const { error } = await supabase.from("complaints").update(updates).eq("id", selectedComplaint.id);

    if (error) {
      toast({ title: "Error updating complaint", variant: "destructive" });
    } else {
      toast({ title: "Complaint updated" });
      setSelectedComplaint(null);
      setResponse("");
      setNewStatus("");
      fetchComplaints();
    }
  };

  const openComplaint = (complaint: Complaint) => {
    setSelectedComplaint(complaint);
    setResponse(complaint.admin_response || "");
    setNewStatus(complaint.status);
  };

  const filteredComplaints = complaints.filter(
    (c) => statusFilter === "all" || c.status === statusFilter
  );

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

  const getPriorityBadge = (priority: string) => {
    const colors: Record<string, string> = {
      high: "bg-destructive/10 text-destructive",
      medium: "bg-amber-500/10 text-amber-600",
      low: "bg-muted text-muted-foreground",
    };
    return (
      <span className={`rounded-full px-2 py-0.5 text-xs font-medium capitalize ${colors[priority] || colors.medium}`}>
        {priority}
      </span>
    );
  };

  const pendingCount = complaints.filter((c) => c.status === "pending").length;
  const inProgressCount = complaints.filter((c) => c.status === "in_progress").length;
  const resolvedCount = complaints.filter((c) => c.status === "resolved").length;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-foreground">Complaints</h1>
          <p className="text-muted-foreground">Manage student complaints</p>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-amber-600">{pendingCount}</p>
              <p className="text-sm text-muted-foreground">Pending</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-blue-600">{inProgressCount}</p>
              <p className="text-sm text-muted-foreground">In Progress</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-green-600">{resolvedCount}</p>
              <p className="text-sm text-muted-foreground">Resolved</p>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <Select value={statusFilter} onValueChange={setStatusFilter}>
          <SelectTrigger className="w-[180px]">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Complaints</SelectItem>
            <SelectItem value="pending">Pending</SelectItem>
            <SelectItem value="in_progress">In Progress</SelectItem>
            <SelectItem value="resolved">Resolved</SelectItem>
          </SelectContent>
        </Select>

        {/* Complaints List */}
        <div className="space-y-4">
          {loading ? (
            <p>Loading...</p>
          ) : filteredComplaints.length === 0 ? (
            <Card className="border-border/50">
              <CardContent className="p-6 text-center text-muted-foreground">
                No complaints found.
              </CardContent>
            </Card>
          ) : (
            filteredComplaints.map((complaint) => (
              <Card
                key={complaint.id}
                className="cursor-pointer border-border/50 transition-shadow hover:shadow-md"
                onClick={() => openComplaint(complaint)}
              >
                <CardContent className="p-4">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <div className="mb-2 flex items-center gap-2">
                        <h3 className="font-semibold">{complaint.title}</h3>
                        {getPriorityBadge(complaint.priority)}
                      </div>
                      <p className="line-clamp-2 text-sm text-muted-foreground">{complaint.description}</p>
                      <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                        <span>{complaint.profiles?.full_name}</span>
                        <span>•</span>
                        <span className="capitalize">{complaint.category}</span>
                        <span>•</span>
                        <span>{new Date(complaint.created_at).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <div>{getStatusBadge(complaint.status)}</div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Detail Dialog */}
        <Dialog open={!!selectedComplaint} onOpenChange={() => setSelectedComplaint(null)}>
          <DialogContent className="max-w-lg">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageSquare className="h-5 w-5" />
                {selectedComplaint?.title}
              </DialogTitle>
            </DialogHeader>
            {selectedComplaint && (
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  {getStatusBadge(selectedComplaint.status)}
                  {getPriorityBadge(selectedComplaint.priority)}
                </div>
                <div>
                  <Label className="text-muted-foreground">From</Label>
                  <p className="font-medium">
                    {selectedComplaint.profiles?.full_name} ({selectedComplaint.profiles?.email})
                  </p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Category</Label>
                  <p className="capitalize">{selectedComplaint.category}</p>
                </div>
                <div>
                  <Label className="text-muted-foreground">Description</Label>
                  <p className="text-sm">{selectedComplaint.description}</p>
                </div>
                <div>
                  <Label>Update Status</Label>
                  <Select value={newStatus} onValueChange={setNewStatus}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="pending">Pending</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Admin Response</Label>
                  <Textarea
                    value={response}
                    onChange={(e) => setResponse(e.target.value)}
                    placeholder="Enter your response..."
                    rows={3}
                  />
                </div>
                <Button className="w-full" onClick={handleUpdateComplaint}>
                  Update Complaint
                </Button>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </DashboardLayout>
  );
};

export default AdminComplaints;
