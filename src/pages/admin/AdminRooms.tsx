import { useEffect, useState } from "react";
import DashboardLayout from "@/components/layout/DashboardLayout";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { Plus, BedDouble, Users, Edit, Trash2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface Room {
  id: string;
  room_number: string;
  room_type: string;
  floor: number;
  capacity: number;
  current_occupancy: number;
  monthly_fee: number;
  amenities: string[] | null;
  is_available: boolean;
}

const AdminRooms = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState<Room | null>(null);
  const { toast } = useToast();

  const [formData, setFormData] = useState({
    room_number: "",
    room_type: "standard",
    floor: 1,
    capacity: 4,
    monthly_fee: 5000,
    amenities: "",
  });

  useEffect(() => {
    fetchRooms();
  }, []);

  const fetchRooms = async () => {
    const { data, error } = await supabase
      .from("rooms")
      .select("*")
      .order("floor")
      .order("room_number");

    if (error) {
      toast({ title: "Error fetching rooms", variant: "destructive" });
    } else {
      setRooms(data || []);
    }
    setLoading(false);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    const roomData = {
      room_number: formData.room_number,
      room_type: formData.room_type,
      floor: formData.floor,
      capacity: formData.capacity,
      monthly_fee: formData.monthly_fee,
      amenities: formData.amenities.split(",").map((a) => a.trim()).filter(Boolean),
    };

    let error;
    if (editingRoom) {
      ({ error } = await supabase.from("rooms").update(roomData).eq("id", editingRoom.id));
    } else {
      ({ error } = await supabase.from("rooms").insert(roomData));
    }

    if (error) {
      toast({ title: "Error saving room", description: error.message, variant: "destructive" });
    } else {
      toast({ title: editingRoom ? "Room updated" : "Room created" });
      setIsDialogOpen(false);
      resetForm();
      fetchRooms();
    }
  };

  const handleEdit = (room: Room) => {
    setEditingRoom(room);
    setFormData({
      room_number: room.room_number,
      room_type: room.room_type,
      floor: room.floor,
      capacity: room.capacity,
      monthly_fee: room.monthly_fee,
      amenities: room.amenities?.join(", ") || "",
    });
    setIsDialogOpen(true);
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this room?")) return;

    const { error } = await supabase.from("rooms").delete().eq("id", id);
    if (error) {
      toast({ title: "Error deleting room", variant: "destructive" });
    } else {
      toast({ title: "Room deleted" });
      fetchRooms();
    }
  };

  const resetForm = () => {
    setEditingRoom(null);
    setFormData({
      room_number: "",
      room_type: "standard",
      floor: 1,
      capacity: 4,
      monthly_fee: 5000,
      amenities: "",
    });
  };

  const getOccupancyColor = (current: number, total: number) => {
    const percentage = (current / total) * 100;
    if (percentage >= 100) return "bg-destructive";
    if (percentage >= 75) return "bg-amber-500";
    return "bg-green-500";
  };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="font-display text-3xl font-bold text-foreground">Room Management</h1>
            <p className="text-muted-foreground">Manage hostel rooms and bed availability</p>
          </div>
          <Dialog open={isDialogOpen} onOpenChange={(open) => { setIsDialogOpen(open); if (!open) resetForm(); }}>
            <DialogTrigger asChild>
              <Button className="gap-2">
                <Plus className="h-4 w-4" /> Add Room
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>{editingRoom ? "Edit Room" : "Add New Room"}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>Room Number</Label>
                    <Input
                      value={formData.room_number}
                      onChange={(e) => setFormData({ ...formData, room_number: e.target.value })}
                      placeholder="e.g., 101"
                      required
                    />
                  </div>
                  <div>
                    <Label>Room Type</Label>
                    <Select value={formData.room_type} onValueChange={(v) => setFormData({ ...formData, room_type: v })}>
                      <SelectTrigger>
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="standard">Standard</SelectItem>
                        <SelectItem value="premium">Premium</SelectItem>
                        <SelectItem value="deluxe">Deluxe</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <Label>Floor</Label>
                    <Input
                      type="number"
                      min="1"
                      value={formData.floor}
                      onChange={(e) => setFormData({ ...formData, floor: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label>Capacity</Label>
                    <Input
                      type="number"
                      min="1"
                      value={formData.capacity}
                      onChange={(e) => setFormData({ ...formData, capacity: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                  <div>
                    <Label>Monthly Fee (₹)</Label>
                    <Input
                      type="number"
                      min="0"
                      value={formData.monthly_fee}
                      onChange={(e) => setFormData({ ...formData, monthly_fee: parseInt(e.target.value) })}
                      required
                    />
                  </div>
                </div>
                <div>
                  <Label>Amenities (comma-separated)</Label>
                  <Input
                    value={formData.amenities}
                    onChange={(e) => setFormData({ ...formData, amenities: e.target.value })}
                    placeholder="WiFi, AC, Attached Bathroom"
                  />
                </div>
                <Button type="submit" className="w-full">
                  {editingRoom ? "Update Room" : "Create Room"}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {/* Room Stats */}
        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-primary/10 p-2 text-primary">
                  <BedDouble className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">{rooms.length}</p>
                  <p className="text-xs text-muted-foreground">Total Rooms</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-green-500/10 p-2 text-green-600">
                  <Users className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {rooms.reduce((sum, r) => sum + r.current_occupancy, 0)}/{rooms.reduce((sum, r) => sum + r.capacity, 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Beds Occupied</p>
                </div>
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/50">
            <CardContent className="p-4">
              <div className="flex items-center gap-3">
                <div className="rounded-lg bg-amber-500/10 p-2 text-amber-600">
                  <BedDouble className="h-5 w-5" />
                </div>
                <div>
                  <p className="text-2xl font-bold">
                    {rooms.reduce((sum, r) => sum + (r.capacity - r.current_occupancy), 0)}
                  </p>
                  <p className="text-xs text-muted-foreground">Available Beds</p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Rooms Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {loading ? (
            <p>Loading rooms...</p>
          ) : rooms.length === 0 ? (
            <p className="text-muted-foreground">No rooms found. Add your first room.</p>
          ) : (
            rooms.map((room) => (
              <Card key={room.id} className="border-border/50">
                <CardHeader className="pb-2">
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">Room {room.room_number}</CardTitle>
                    <div className="flex gap-1">
                      <Button variant="ghost" size="icon" onClick={() => handleEdit(room)}>
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button variant="ghost" size="icon" onClick={() => handleDelete(room.id)}>
                        <Trash2 className="h-4 w-4 text-destructive" />
                      </Button>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Floor {room.floor}</span>
                      <span className="rounded-full bg-muted px-2 py-0.5 text-xs capitalize">
                        {room.room_type}
                      </span>
                    </div>
                    <div>
                      <div className="mb-1 flex justify-between text-sm">
                        <span>Occupancy</span>
                        <span className="font-medium">
                          {room.current_occupancy}/{room.capacity} beds
                        </span>
                      </div>
                      <div className="h-2 w-full overflow-hidden rounded-full bg-muted">
                        <div
                          className={`h-full ${getOccupancyColor(room.current_occupancy, room.capacity)}`}
                          style={{ width: `${(room.current_occupancy / room.capacity) * 100}%` }}
                        />
                      </div>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-lg font-bold text-primary">₹{room.monthly_fee}/mo</span>
                      <span className={`text-xs ${room.capacity - room.current_occupancy > 0 ? 'text-green-600' : 'text-destructive'}`}>
                        {room.capacity - room.current_occupancy} beds available
                      </span>
                    </div>
                    {room.amenities && room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {room.amenities.map((amenity, i) => (
                          <span key={i} className="rounded bg-muted px-1.5 py-0.5 text-xs">
                            {amenity}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>
    </DashboardLayout>
  );
};

export default AdminRooms;
