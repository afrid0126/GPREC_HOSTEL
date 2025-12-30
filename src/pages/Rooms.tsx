import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BedDouble, Users, Wifi, Wind, Bath, Loader2 } from "lucide-react";

interface Room {
  id: string;
  room_number: string;
  floor: number;
  capacity: number;
  current_occupancy: number;
  room_type: string;
  amenities: string[] | null;
  is_available: boolean;
  monthly_fee: number;
}

const Rooms = () => {
  const [rooms, setRooms] = useState<Room[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchRooms = async () => {
      const { data, error } = await supabase
        .from("rooms")
        .select("*")
        .order("room_number");

      if (error) {
        console.error("Error fetching rooms:", error);
      } else {
        setRooms(data || []);
      }
      setLoading(false);
    };

    fetchRooms();
  }, []);

  const getAmenityIcon = (amenity: string) => {
    const lower = amenity.toLowerCase();
    if (lower.includes("ac")) return Wind;
    if (lower.includes("wifi")) return Wifi;
    if (lower.includes("bathroom")) return Bath;
    return null;
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="py-12">
        <div className="container mx-auto px-4">
          <div className="mb-8 text-center">
            <h1 className="mb-4 font-display text-3xl font-bold lg:text-4xl">
              Our Rooms
            </h1>
            <p className="text-muted-foreground">
              Explore our comfortable and well-maintained rooms
            </p>
          </div>

          {loading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {rooms.map((room) => (
                <Card
                  key={room.id}
                  className="overflow-hidden transition-all hover:shadow-lg"
                >
                  <div className="relative h-40 bg-gradient-primary">
                    <div className="absolute inset-0 flex items-center justify-center">
                      <BedDouble className="h-16 w-16 text-primary-foreground/30" />
                    </div>
                    <div className="absolute right-4 top-4">
                      <Badge
                        variant={room.is_available ? "default" : "secondary"}
                        className={
                          room.is_available
                            ? "bg-hostel-success"
                            : "bg-muted-foreground"
                        }
                      >
                        {room.is_available ? "Available" : "Occupied"}
                      </Badge>
                    </div>
                  </div>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="font-display text-xl">
                        Room {room.room_number}
                      </CardTitle>
                      <Badge variant="outline" className="capitalize">
                        {room.room_type}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-center justify-between text-sm">
                      <div className="flex items-center gap-2 text-muted-foreground">
                        <Users className="h-4 w-4" />
                        <span>
                          {room.current_occupancy}/{room.capacity} Occupants
                        </span>
                      </div>
                      <span className="text-muted-foreground">
                        Floor {room.floor}
                      </span>
                    </div>

                    {room.amenities && room.amenities.length > 0 && (
                      <div className="flex flex-wrap gap-2">
                        {room.amenities.map((amenity, index) => {
                          const Icon = getAmenityIcon(amenity);
                          return (
                            <Badge
                              key={index}
                              variant="secondary"
                              className="gap-1"
                            >
                              {Icon && <Icon className="h-3 w-3" />}
                              {amenity}
                            </Badge>
                          );
                        })}
                      </div>
                    )}

                    <div className="flex items-center justify-between border-t border-border pt-4">
                      <span className="text-sm text-muted-foreground">
                        Monthly Fee
                      </span>
                      <span className="font-display text-xl font-bold text-primary">
                        ₹{room.monthly_fee.toLocaleString()}
                      </span>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>

      <Footer />
    </div>
  );
};

export default Rooms;
