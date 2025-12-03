'use client';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import {
  CalendarDays,
  PenSquare,
  ArrowRight,
  Bell,
} from "lucide-react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { useCollection, useFirestore, useMemoFirebase, useUser } from "@/firebase";
import { collection, orderBy, query, limit } from "firebase/firestore";
import { formatDistanceToNow } from 'date-fns';

const quickLinks = [
  {
    title: "Timetable",
    description: "Check your class schedule.",
    icon: CalendarDays,
    href: "/dashboard/timetable",
  },
  {
    title: "Feedback",
    description: "Provide feedback on courses.",
    icon: PenSquare,
    href: "/dashboard/feedback",
  },
];

type Notice = {
    id: string;
    title: string;
    category: string;
    postedAt: string;
}

type UpcomingEvent = {
    id: string;
    name: string;
    date: string;
    location: string;
}

export default function DashboardPage() {
  const firestore = useFirestore();
  const { user } = useUser();

  const noticesQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, "notices"), orderBy("postedAt", "desc"), limit(3));
  }, [firestore, user]);

  const eventsQuery = useMemoFirebase(() => {
    if (!firestore || !user) return null;
    return query(collection(firestore, "events"), orderBy("date", "asc"), limit(3));
  }, [firestore, user]);

  const { data: notices, isLoading: isLoadingNotices } = useCollection<Notice>(noticesQuery);
  const { data: upcomingEvents, isLoading: isLoadingEvents } = useCollection<UpcomingEvent>(eventsQuery);

  return (
    <div className="grid gap-6">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
            {quickLinks.map((link) => (
                <Card key={link.title} className="hover:shadow-md transition-shadow">
                    <CardHeader className="flex flex-row items-center justify-between pb-2">
                        <CardTitle className="text-sm font-medium">{link.title}</CardTitle>
                        <link.icon className="h-4 w-4 text-muted-foreground" />
                    </CardHeader>
                    <CardContent>
                        <p className="text-xs text-muted-foreground">{link.description}</p>
                        <Button variant="ghost" size="sm" asChild className="-ml-3 mt-2">
                            <Link href={link.href}>
                                Go to {link.title} <ArrowRight className="ml-1 h-4 w-4" />
                            </Link>
                        </Button>
                    </CardContent>
                </Card>
            ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
            <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <Bell className="h-5 w-5" />
                        <CardTitle>Notice Board</CardTitle>
                    </div>
                    <CardDescription>Latest updates and announcements from the campus.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableBody>
                            {isLoadingNotices && <TableRow><TableCell>Loading notices...</TableCell></TableRow>}
                            {notices && notices.length > 0 ? notices.map((notice) => (
                                <TableRow key={notice.id}>
                                    <TableCell>
                                        <div className="font-medium">{notice.title}</div>
                                        <div className="text-sm text-muted-foreground">{formatDistanceToNow(new Date(notice.postedAt), { addSuffix: true })}</div>
                                    </TableCell>
                                    <TableCell className="text-right">
                                        <Badge variant="outline">{notice.category}</Badge>
                                    </TableCell>
                                </TableRow>
                            )) : !isLoadingNotices && (
                              <TableRow><TableCell>No notices to display.</TableCell></TableRow>
                            )}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
             <Card>
                <CardHeader>
                    <div className="flex items-center gap-2">
                        <CalendarDays className="h-5 w-5" />
                        <CardTitle>Upcoming Events</CardTitle>
                    </div>
                    <CardDescription>Don't miss out on these campus events.</CardDescription>
                </CardHeader>
                <CardContent>
                    <div className="space-y-4">
                        {isLoadingEvents && <p>Loading events...</p>}
                        {upcomingEvents && upcomingEvents.length > 0 ? upcomingEvents.map((event) => {
                            const eventDate = new Date(event.date);
                            const month = eventDate.toLocaleString('default', { month: 'short' });
                            const day = eventDate.getDate();

                            return (
                                <div key={event.id} className="flex items-center">
                                    <div className="flex flex-col items-center justify-center bg-muted text-muted-foreground rounded-md p-2 w-16 h-16 mr-4">
                                        <span className="text-sm font-bold">{month}</span>
                                        <span className="text-lg font-bold">{day}</span>
                                    </div>
                                    <div>
                                        <p className="font-medium">{event.name}</p>
                                        <p className="text-sm text-muted-foreground">{event.location}</p>
                                    </div>
                                </div>
                            )
                        }) : !isLoadingEvents && (
                            <p>No upcoming events.</p>
                        )}
                    </div>
                </CardContent>
            </Card>
        </div>
    </div>
  );
}
