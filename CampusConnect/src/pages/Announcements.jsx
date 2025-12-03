import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useToast } from "@/hooks/use-toast";
import { addDocumentNonBlocking, deleteDocumentNonBlocking, useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, orderBy, doc } from "firebase/firestore";
import { CalendarIcon, Trash2 } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { Calendar } from "@/components/ui/calendar";
import DashboardLayout from "@/components/DashboardLayout";

const noticeSchema = z.object({
  title: z.string().min(5, "Title must be at least 5 characters."),
  category: z.string().min(2, "Category is required."),
});

const eventSchema = z.object({
  name: z.string().min(5, "Event name must be at least 5 characters."),
  location: z.string().min(3, "Location is required."),
  date: z.date({
    required_error: "A date for the event is required.",
  }),
});

export default function AnnouncementsPage() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();

    const noticesQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, "notices"), orderBy("postedAt", "desc"));
    }, [firestore, user]);

    const eventsQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, "events"), orderBy("date", "asc"));
    }, [firestore, user]);

    const { data: notices, isLoading: isLoadingNotices } = useCollection(noticesQuery);
    const { data: events, isLoading: isLoadingEvents } = useCollection(eventsQuery);

    const noticeForm = useForm({
        resolver: zodResolver(noticeSchema),
        defaultValues: { title: "", category: "" },
    });

    const eventForm = useForm({
        resolver: zodResolver(eventSchema),
        defaultValues: {
            name: "",
            location: "",
            date: undefined,
        },
    });

    const onNoticeSubmit = (data) => {
        if (!user || !firestore) return;
        const noticesRef = collection(firestore, 'notices');
        addDocumentNonBlocking(noticesRef, {
            ...data,
            postedBy: user.uid,
            postedAt: new Date().toISOString(),
        });
        toast({ title: "Notice Posted", description: "The new notice has been added to the board." });
        noticeForm.reset();
    };

    const onEventSubmit = (data) => {
        if (!user || !firestore) return;
        const eventsRef = collection(firestore, 'events');
        addDocumentNonBlocking(eventsRef, {
            ...data,
            date: data.date.toISOString().split('T')[0], // Store date as YYYY-MM-DD
            postedBy: user.uid,
        });
        toast({ title: "Event Created", description: "The new event has been scheduled." });
        eventForm.reset();
    };

    const deleteItem = (collectionName, id) => {
        if (!firestore) return;
        const itemRef = doc(firestore, collectionName, id)
        deleteDocumentNonBlocking(itemRef);
        toast({ title: "Item Deleted", description: "The selected item has been removed." });
    };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Announcements</h1>
          <p className="text-muted-foreground">Create and post new notices and events for the campus.</p>
        </div>
        <div className="grid gap-6 md:grid-cols-2">
          <Card>
            <CardContent className="pt-6">
              <Tabs defaultValue="notice">
                <TabsList className="grid w-full grid-cols-2">
                  <TabsTrigger value="notice">Post a Notice</TabsTrigger>
                  <TabsTrigger value="event">Create an Event</TabsTrigger>
                </TabsList>
                <TabsContent value="notice">
                  <Form {...noticeForm}>
                    <form onSubmit={noticeForm.handleSubmit(onNoticeSubmit)} className="space-y-6 mt-4">
                      <FormField control={noticeForm.control} name="title" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Notice Title</FormLabel>
                            <FormControl><Input placeholder="e.g., Mid-term exams rescheduled" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField control={noticeForm.control} name="category" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Category</FormLabel>
                            <FormControl><Input placeholder="e.g., Academics, Events" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit">Post Notice</Button>
                    </form>
                  </Form>
                </TabsContent>
                <TabsContent value="event">
                  <Form {...eventForm}>
                    <form onSubmit={eventForm.handleSubmit(onEventSubmit)} className="space-y-6 mt-4">
                      <FormField control={eventForm.control} name="name" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Event Name</FormLabel>
                            <FormControl><Input placeholder="e.g., Tech Fest 2024" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                       <FormField control={eventForm.control} name="date" render={({ field }) => (
                          <FormItem className="flex flex-col">
                            <FormLabel>Event Date</FormLabel>
                            <Popover>
                              <PopoverTrigger asChild>
                                <FormControl>
                                  <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                  </Button>
                                </FormControl>
                              </PopoverTrigger>
                              <PopoverContent className="w-auto p-0" align="start">
                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date()} initialFocus />
                              </PopoverContent>
                            </Popover>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <FormField control={eventForm.control} name="location" render={({ field }) => (
                          <FormItem>
                            <FormLabel>Location</FormLabel>
                            <FormControl><Input placeholder="e.g., Main Auditorium" {...field} /></FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />
                      <Button type="submit">Create Event</Button>
                    </form>
                  </Form>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Current Announcements</CardTitle>
              <CardDescription>View and manage active notices and events.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
                <div>
                    <h3 className="text-lg font-medium mb-2">Notices</h3>
                    <Table>
                        <TableHeader><TableRow><TableHead>Title</TableHead><TableHead>Category</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {isLoadingNotices && <TableRow><TableCell colSpan={3} className="text-center">Loading...</TableCell></TableRow>}
                            {notices?.map(n => (
                                <TableRow key={n.id}>
                                    <TableCell>{n.title}</TableCell>
                                    <TableCell>{n.category}</TableCell>
                                    <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => deleteItem('notices', n.id)}><Trash2 className="h-4 w-4" /></Button></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
                 <div>
                    <h3 className="text-lg font-medium mb-2">Upcoming Events</h3>
                     <Table>
                        <TableHeader><TableRow><TableHead>Event</TableHead><TableHead>Date</TableHead><TableHead className="text-right">Action</TableHead></TableRow></TableHeader>
                        <TableBody>
                            {isLoadingEvents && <TableRow><TableCell colSpan={3} className="text-center">Loading...</TableCell></TableRow>}
                            {events?.map(e => (
                                <TableRow key={e.id}>
                                    <TableCell>{e.name}</TableCell>
                                    <TableCell>{e.date}</TableCell>
                                    <TableCell className="text-right"><Button variant="ghost" size="icon" onClick={() => deleteItem('events', e.id)}><Trash2 className="h-4 w-4" /></Button></TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </DashboardLayout>
  );
}
