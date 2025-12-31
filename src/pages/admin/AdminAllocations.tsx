import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { Plus, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Allocation {
  id: string;
  student_id: string;
  room_id: string;
  status: string;
  allocation_date: string;
  check_in_date: string | null;
  profiles: {
    full_name: string;
    email: string;
  };
  rooms: {
    room_number: string;
    room_type: string;
  };
}

interface Room {
  id: string;
  room_number: string;
  capacity: number;
  current_occupancy: number;
}

interface Profile {
  id: string;
  full_name: string;
  email: string;
}

const AdminAllocations = () => {
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [availableRooms, setAvailableRooms] = useState<Room[]>([]);
  const [unassignedStudents, setUnassignedStudents] = useState<Profile[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    student_id: "",
    room_id: "",
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    await Promise.all([fetchAllocations(), fetchAvailableRooms(), fetchUnassignedStudents()]);
    setLoading(false);
  };

  const fetchAllocations = async () => {
    const { data } = await supabase
      .from("room_allocations")
      .select("*, profiles:student_id(full_name, email), rooms:room_id(room_number, room_type)")
      .order("allocation_date", { ascending: false });
    
    setAllocations((data as unknown as Allocation[]) || []);
  };

  const fetchAvailableRooms = async () => {
    const { data } = await supabase
      .from("rooms")
      .select("id, room_number, capacity, current_occupancy")
      .eq("is_available", true);
    
    setAvailableRooms((data || []).filter((r) => r.current_occupancy < r.capacity));
  };

  const fetchUnassignedStudents = async () => {
    // Get all students
    const { data: profiles } = await supabase.from("profiles").select("id, full_name, email");
    
    // Get assigned student IDs
    const { data: assigned } = await supabase
      .from("room_allocations")
      .select("student_id")
      .eq("status", "active");
    
    const assignedIds = new Set(assigned?.map((a) => a.student_id) || []);
    setUnassignedStudents((profiles || []).filter((p) => !assignedIds.has(p.id)));
  };

  const handleAssign = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!formData.student_id || !formData.room_id) {
      toast({ title: "Please select both student and room", variant: "destructive" });
      return;
    }

    const { error: allocationError } = await supabase.from("room_allocations").insert({
      student_id: formData.student_id,
      room_id: formData.room_id,
      status: "active",
      check_in_date: new Date().toISOString().split("T")[0],
    });

    if (allocationError) {
      toast({ title: "Error assigning room", description: allocationError.message, variant: "destructive" });
      return;
    }

    // Update room occupancy
    const room = availableRooms.find((r) => r.id === formData.room_id);
    if (room) {
      await supabase
        .from("rooms")
        .update({ current_occupancy: room.current_occupancy + 1 })
        .eq("id", formData.room_id);
    }

    toast({ title: "Room assigned successfully" });
    setIsDialogOpen(false);
    setFormData({ student_id: "", room_id: "" });
    fetchData();
  };

  const handleRemoveAllocation = async (allocation: Allocation) => {
    if (!confirm("Are you sure you want to remove this room allocation?")) return;

    const { error } = await supabase
      .from("room_allocations")
      .update({ status: "inactive", check_out_date: new Date().toISOString().split("T")[0] })
      .eq("id", allocation.id);

    if (error) {
      toast({ title: "Error removing allocation", variant: "destructive" });
      return;
    }

    // Update room occupancy
    const { data: room } = await supabase
      .from("rooms")
      .select("current_occupancy")
      .eq("id", allocation.room_id)
      .single();

    if (room) {
      await supabase
        .from("rooms")
        .update({ current_occupancy: Math.max(0, room.current_occupancy - 1) })
        .eq("id", allocation.room_id);
    }

    toast({ title: "Allocation removed" });
    fetchData();
  };

  const activeAllocations = allocations.filter((a) => a.status === "active");

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Room Allocations</h1>
            <p className="text-muted-foreground">Assign rooms to students</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
            <DialogTrigger asChild>
              <Button className="gap-2" disabled={unassignedStudents.length === 0 || availableRooms.length === 0}>
                <Plus className="h-4 w-4" /> Assign Room
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Assign Room to Student</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleAssign} className="space-y-4">
                <div>
                  <Label>Select Student</Label>
                  <Select value={formData.student_id} onValueChange={(v) => setFormData({ ...formData, student_id: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a student" />
                    </SelectTrigger>
                    <SelectContent>
                      {unassignedStudents.map((student) => (
                        <SelectItem key={student.id} value={student.id}>
                          {student.full_name} ({student.email})
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Select Room</Label>
                  <Select value={formData.room_id} onValueChange={(v) => setFormData({ ...formData, room_id: v })}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a room" />
                    </SelectTrigger>
                    <SelectContent>
                      {availableRooms.map((room) => (
                        <SelectItem key={room.id} value={room.id}>
                          Room {room.room_number} ({room.capacity - room.current_occupancy} beds available)
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <Button type="submit" className="w-full">
                  Assign Room
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-primary">{activeAllocations.length}</p>
              <p className="text-sm text-muted-foreground">Active Allocations</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-amber-600">{unassignedStudents.length}</p>
              <p className="text-sm text-muted-foreground">Unassigned Students</p>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4 text-center">
              <p className="text-3xl font-bold text-green-600">{availableRooms.length}</p>
              <p className="text-sm text-muted-foreground">Rooms with Beds</p>
            </CardContent>
          </Card>
        </div>

        {/* Allocations Table */}
        <Card className="border-border/50">
          <CardHeader>
            <CardTitle>Current Allocations</CardTitle>
          </CardHeader>
          <CardContent>
            {loading ? (
              <p>Loading...</p>
            ) : activeAllocations.length === 0 ? (
              <p className="text-muted-foreground">No active allocations.</p>
            ) : (
              <div className="overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Student</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Room</TableHead>
                      <TableHead>Type</TableHead>
                      <TableHead>Check-in Date</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {activeAllocations.map((allocation) => (
                      <TableRow key={allocation.id}>
                        <TableCell className="font-medium">{allocation.profiles?.full_name}</TableCell>
                        <TableCell>{allocation.profiles?.email}</TableCell>
                        <TableCell>Room {allocation.rooms?.room_number}</TableCell>
                        <TableCell className="capitalize">{allocation.rooms?.room_type}</TableCell>
                        <TableCell>{allocation.check_in_date || allocation.allocation_date}</TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => handleRemoveAllocation(allocation)}
                          >
                            <Trash2 className="h-4 w-4 text-destructive" />
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
};

export default AdminAllocations;
