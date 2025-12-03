import { Button } from "@/components/ui/button";
import { PlaceHolderImages } from "@/lib/placeholder-images";
import {
  GraduationCap,
  ArrowRight,
  CalendarCheck,
  Bell,
  CreditCard,
  CalendarDays,
  MessageSquare,
  PenSquare,
} from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import type { ElementType } from "react";

const features: { icon: ElementType; title: string; description: string }[] = [
    { icon: CalendarCheck, title: "Smart Attendance", description: "Digital attendance tracking with real-time reports." },
    { icon: Bell, title: "Real-Time Updates", description: "Instant notifications for notices and campus events." },
    { icon: CreditCard, title: "Fee Management", description: "Secure and easy online fee payments and tracking." },
    { icon: CalendarDays, title: "Timetable", description: "Access and manage class schedules effortlessly." },
    { icon: MessageSquare, title: "Campus Chatbot", description: "24/7 support for all your campus-related queries." },
    { icon: PenSquare, title: "Feedback Portal", description: "Share your thoughts on courses and services to drive improvement." },
];

export default function Home() {
  const heroImage = PlaceHolderImages.find((p) => p.id === "hero-background");
  return (
    <div className="flex flex-col min-h-dvh bg-background">
      <header className="px-4 lg:px-6 h-16 flex items-center bg-background/80 backdrop-blur-sm border-b fixed top-0 w-full z-50">
        <Link href="/" className="flex items-center justify-center">
          <GraduationCap className="h-6 w-6 text-primary" />
          <span className="ml-2 text-lg font-bold">CampusConnect</span>
        </Link>
        <nav className="ml-auto flex items-center gap-4 sm:gap-6">
          <Link
            href="#features"
            className="text-sm font-medium hover:underline underline-offset-4 hidden sm:block"
          >
            Features
          </Link>
          <Button variant="outline" asChild>
            <Link href="/login">Login</Link>
          </Button>
          <Button asChild>
            <Link href="/signup">Sign Up</Link>
          </Button>
           <Button variant="secondary" asChild>
            <Link href="/login">Admin Login</Link>
          </Button>
        </nav>
      </header>
      <main className="flex-1">
        <section className="relative w-full h-[calc(100vh-4rem)] mt-16 flex items-center justify-center">
          {heroImage && (
            <Image
              src={heroImage.imageUrl}
              alt={heroImage.description}
              fill
              className="object-cover"
              data-ai-hint={heroImage.imageHint}
              priority
            />
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-black/20" />
          <div className="relative container px-4 md:px-6 text-center text-white">
            <div className="space-y-4 max-w-3xl mx-auto">
              <h1 className="text-4xl font-bold tracking-tighter sm:text-5xl md:text-6xl lg:text-7xl font-headline text-shadow">
                The Future of Campus Management is Here
              </h1>
              <p className="mx-auto max-w-[700px] text-lg md:text-xl text-shadow-sm">
                CampusConnect provides a seamless, integrated platform for
                students, faculty, and administration.
              </p>
              <div className="space-x-4">
                <Button size="lg" asChild>
                  <Link href="/login">
                    Access Dashboard
                    <ArrowRight className="ml-2 h-5 w-5" />
                  </Link>
                </Button>
              </div>
            </div>
          </div>
        </section>

        <section id="features" className="w-full py-12 md:py-24 lg:py-32 bg-card">
          <div className="container px-4 md:px-6">
            <div className="flex flex-col items-center justify-center space-y-4 text-center">
              <div className="space-y-2">
                <div className="inline-block rounded-lg bg-muted px-3 py-1 text-sm">
                  Key Features
                </div>
                <h2 className="text-3xl font-bold tracking-tighter sm:text-5xl font-headline">
                  Everything You Need, in One Place
                </h2>
                <p className="max-w-[900px] text-muted-foreground md:text-xl/relaxed lg:text-base/relaxed xl:text-xl/relaxed">
                  From attendance to fees, our platform streamlines every aspect
                  of campus life, making it more efficient and connected.
                </p>
              </div>
            </div>
            <div className="mx-auto grid max-w-5xl items-start gap-8 sm:grid-cols-2 md:gap-12 lg:grid-cols-3 lg:max-w-none mt-12">
              {features.map((feature) => (
                <FeatureCard key={feature.title} {...feature} />
              ))}
            </div>
          </div>
        </section>
      </main>
      <footer className="flex flex-col gap-2 sm:flex-row py-6 w-full shrink-0 items-center px-4 md:px-6 border-t bg-card">
        <p className="text-xs text-muted-foreground">
          &copy; 2024 CampusConnect. All rights reserved.
        </p>
        <nav className="sm:ml-auto flex gap-4 sm:gap-6">
          <Link
            href="#"
            className="text-xs hover:underline underline-offset-4"
          >
            Terms of Service
          </Link>
          <Link href="#" className="text-xs hover:underline underline-offset-4">
            Privacy
          </Link>
        </nav>
      </footer>
    </div>
  );
}

function FeatureCard({
  icon: Icon,
  title,
  description,
}: {
  icon: ElementType;
  title: string;
  description: string;
}) {
  return (
    <div className="grid gap-2 p-4 rounded-lg border bg-background hover:shadow-md transition-shadow">
      <div className="flex items-center gap-3">
        <Icon className="h-8 w-8 text-primary" />
        <h3 className="text-lg font-bold">{title}</h3>
      </div>
      <p className="text-sm text-muted-foreground">{description}</p>
    </div>
  );
}