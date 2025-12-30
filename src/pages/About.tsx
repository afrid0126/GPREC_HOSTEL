import Navbar from "@/components/layout/Navbar";
import Footer from "@/components/layout/Footer";
import { CheckCircle } from "lucide-react";

const About = () => {
  const facilities = [
    "Well-furnished rooms with modern amenities",
    "24/7 electricity and water supply",
    "High-speed WiFi connectivity",
    "Hygienic mess with quality food",
    "Common study rooms and library",
    "Indoor and outdoor games facilities",
    "Regular housekeeping services",
    "24/7 security with CCTV surveillance",
    "Medical assistance availability",
    "Laundry services",
  ];

  const rules = [
    "Maintain discipline and respect hostel timings",
    "Keep rooms and common areas clean",
    "No visitors allowed without prior permission",
    "Ragging in any form is strictly prohibited",
    "Consumption of alcohol and smoking is banned",
    "Report any maintenance issues promptly",
  ];

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main>
        {/* Hero Section */}
        <section className="bg-gradient-hero py-16 lg:py-24">
          <div className="container mx-auto px-4 text-center">
            <h1 className="mb-4 font-display text-4xl font-bold text-primary-foreground lg:text-5xl">
              About GPR EC Hostel
            </h1>
            <p className="mx-auto max-w-2xl text-primary-foreground/80">
              Providing a safe, comfortable, and conducive environment for
              students to excel in their academic journey.
            </p>
          </div>
        </section>

        {/* About Content */}
        <section className="py-16">
          <div className="container mx-auto px-4">
            <div className="mx-auto max-w-4xl">
              <div className="prose prose-lg mx-auto">
                <h2 className="font-display text-2xl font-bold">Our Mission</h2>
                <p className="text-muted-foreground">
                  GPR EC Hostel is committed to providing students with a home
                  away from home. We believe that a comfortable and supportive
                  living environment is essential for academic success and
                  personal growth. Our hostel is designed to foster a sense of
                  community while respecting individual privacy and needs.
                </p>

                <h2 className="mt-8 font-display text-2xl font-bold">
                  Our History
                </h2>
                <p className="text-muted-foreground">
                  Established alongside GPR Engineering College, our hostel has
                  been serving students for over 15 years. What started as a
                  small facility has grown into a comprehensive residential
                  complex that can accommodate over 500 students. Throughout our
                  journey, we have continuously upgraded our facilities to meet
                  the evolving needs of modern students.
                </p>
              </div>

              {/* Facilities */}
              <div className="mt-12">
                <h2 className="mb-6 font-display text-2xl font-bold">
                  Facilities & Amenities
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  {facilities.map((facility, index) => (
                    <div
                      key={index}
                      className="flex items-start gap-3 rounded-lg border border-border bg-card p-4"
                    >
                      <CheckCircle className="mt-0.5 h-5 w-5 shrink-0 text-hostel-success" />
                      <span>{facility}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Rules */}
              <div className="mt-12">
                <h2 className="mb-6 font-display text-2xl font-bold">
                  Hostel Rules
                </h2>
                <div className="rounded-lg border border-border bg-card p-6">
                  <ul className="space-y-3">
                    {rules.map((rule, index) => (
                      <li key={index} className="flex items-start gap-3">
                        <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-primary text-xs font-bold text-primary-foreground">
                          {index + 1}
                        </span>
                        <span className="text-muted-foreground">{rule}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Timings */}
              <div className="mt-12">
                <h2 className="mb-6 font-display text-2xl font-bold">
                  Important Timings
                </h2>
                <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
                  {[
                    { label: "Breakfast", time: "7:00 AM - 9:00 AM" },
                    { label: "Lunch", time: "12:30 PM - 2:00 PM" },
                    { label: "Snacks", time: "5:00 PM - 6:00 PM" },
                    { label: "Dinner", time: "7:30 PM - 9:00 PM" },
                    { label: "Study Hours", time: "9:00 PM - 11:00 PM" },
                    { label: "Lights Out", time: "11:00 PM" },
                  ].map((item, index) => (
                    <div
                      key={index}
                      className="rounded-lg border border-border bg-card p-4 text-center"
                    >
                      <p className="text-sm text-muted-foreground">
                        {item.label}
                      </p>
                      <p className="mt-1 font-display font-bold text-primary">
                        {item.time}
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
