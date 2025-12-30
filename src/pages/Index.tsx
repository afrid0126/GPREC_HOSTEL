import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import {
  ArrowRight,
  BedDouble,
  CheckCircle,
  Shield,
  Utensils,
  Wifi,
  BookOpen,
  Users,
} from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/integrations/supabase/client";

interface Announcement {
  id: string;
  title: string;
  content: string;
  priority: string;
  created_at: string;
}

const Index = () => {
  const [announcements, setAnnouncements] = useState<Announcement[]>([]);

  useEffect(() => {
    const fetchAnnouncements = async () => {
      const { data } = await supabase
        .from("announcements")
        .select("*")
        .order("created_at", { ascending: false })
        .limit(3);
      if (data) setAnnouncements(data);
    };
    fetchAnnouncements();
  }, []);

  const features = [
    {
      icon: BedDouble,
      title: "Comfortable Rooms",
      description: "Well-furnished rooms with modern amenities for a comfortable stay",
    },
    {
      icon: Wifi,
      title: "High-Speed WiFi",
      description: "24/7 internet connectivity for seamless learning and entertainment",
    },
    {
      icon: Utensils,
      title: "Quality Mess",
      description: "Nutritious and hygienic food prepared with care",
    },
    {
      icon: Shield,
      title: "24/7 Security",
      description: "Round-the-clock security with CCTV surveillance",
    },
    {
      icon: BookOpen,
      title: "Study Rooms",
      description: "Dedicated quiet study spaces for focused learning",
    },
    {
      icon: Users,
      title: "Community",
      description: "Vibrant student community with regular events",
    },
  ];

  return (
    <div className="min-h-screen">
      <Navbar />

      {/* Hero Section */}
      <section className="relative overflow-hidden bg-gradient-hero py-20 lg:py-32">
        <div className="absolute inset-0 bg-[url('/grid.svg')] opacity-10" />
        <div className="container relative mx-auto px-4">
          <div className="mx-auto max-w-3xl text-center">
            <h1 className="mb-6 font-display text-4xl font-bold tracking-tight text-primary-foreground sm:text-5xl lg:text-6xl animate-slide-up">
              Welcome to{" "}
              <span className="text-hostel-amber">GPR EC Hostel</span>
            </h1>
            <p
              className="mb-8 text-lg text-primary-foreground/80 sm:text-xl animate-slide-up"
              style={{ animationDelay: "0.1s" }}
            >
              Your home away from home. Experience comfortable living with
              modern amenities, fostering academic excellence and personal
              growth.
            </p>
            <div
              className="flex flex-col items-center justify-center gap-4 sm:flex-row animate-slide-up"
              style={{ animationDelay: "0.2s" }}
            >
              <Button size="xl" variant="hero" asChild>
                <Link to="/register">
                  Apply Now <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
              <Button size="xl" variant="hero-outline" asChild>
                <Link to="/rooms">View Rooms</Link>
              </Button>
            </div>
          </div>
        </div>

        {/* Decorative Elements */}
        <div className="absolute -bottom-1 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="w-full"
          >
            <path
              d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z"
              fill="hsl(var(--background))"
            />
          </svg>
        </div>
      </section>

      {/* Stats Section */}
      <section className="border-b border-border bg-card py-12">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-2 gap-8 md:grid-cols-4">
            {[
              { value: "500+", label: "Students" },
              { value: "120", label: "Rooms" },
              { value: "24/7", label: "Support" },
              { value: "15+", label: "Years" },
            ].map((stat, index) => (
              <div
                key={index}
                className="text-center animate-slide-up"
                style={{ animationDelay: `${index * 0.1}s` }}
              >
                <p className="font-display text-3xl font-bold text-primary lg:text-4xl">
                  {stat.value}
                </p>
                <p className="text-sm text-muted-foreground">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="mx-auto mb-12 max-w-2xl text-center">
            <h2 className="mb-4 font-display text-3xl font-bold lg:text-4xl">
              Why Choose GPR EC Hostel?
            </h2>
            <p className="text-muted-foreground">
              We provide everything you need for a comfortable and productive
              stay during your academic journey.
            </p>
          </div>

          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {features.map((feature, index) => {
              const Icon = feature.icon;
              return (
                <div
                  key={index}
                  className="group rounded-xl border border-border bg-card p-6 shadow-sm transition-all hover:shadow-lg hover:-translate-y-1 animate-scale-in"
                  style={{ animationDelay: `${index * 0.1}s` }}
                >
                  <div className="mb-4 inline-flex h-12 w-12 items-center justify-center rounded-lg bg-primary/10 text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mb-2 font-display text-lg font-semibold">
                    {feature.title}
                  </h3>
                  <p className="text-sm text-muted-foreground">
                    {feature.description}
                  </p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Announcements Section */}
      {announcements.length > 0 && (
        <section className="border-t border-border bg-muted/30 py-16">
          <div className="container mx-auto px-4">
            <div className="mx-auto mb-8 max-w-2xl text-center">
              <h2 className="mb-4 font-display text-3xl font-bold">
                Latest Announcements
              </h2>
              <p className="text-muted-foreground">
                Stay updated with the latest news and updates from the hostel.
              </p>
            </div>

            <div className="mx-auto max-w-3xl space-y-4">
              {announcements.map((announcement) => (
                <div
                  key={announcement.id}
                  className={`rounded-lg border p-4 ${
                    announcement.priority === "high"
                      ? "border-hostel-amber bg-hostel-amber/5"
                      : "border-border bg-card"
                  }`}
                >
                  <div className="flex items-start gap-3">
                    <CheckCircle
                      className={`mt-0.5 h-5 w-5 shrink-0 ${
                        announcement.priority === "high"
                          ? "text-hostel-amber"
                          : "text-hostel-teal"
                      }`}
                    />
                    <div>
                      <h3 className="font-semibold">{announcement.title}</h3>
                      <p className="mt-1 text-sm text-muted-foreground">
                        {announcement.content}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* CTA Section */}
      <section className="py-16 lg:py-24">
        <div className="container mx-auto px-4">
          <div className="relative overflow-hidden rounded-2xl bg-gradient-primary p-8 text-center lg:p-16">
            <div className="relative z-10">
              <h2 className="mb-4 font-display text-3xl font-bold text-primary-foreground lg:text-4xl">
                Ready to Join GPR EC Hostel?
              </h2>
              <p className="mb-8 text-primary-foreground/80">
                Register now and secure your spot in our comfortable hostel.
              </p>
              <Button size="xl" variant="hero" asChild>
                <Link to="/register">
                  Register Now <ArrowRight className="ml-2 h-5 w-5" />
                </Link>
              </Button>
            </div>
            <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-hostel-teal/20 blur-3xl" />
            <div className="absolute -bottom-20 -left-20 h-64 w-64 rounded-full bg-hostel-amber/20 blur-3xl" />
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default Index;
