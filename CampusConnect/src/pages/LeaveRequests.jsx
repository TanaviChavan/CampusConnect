import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Button } from "@/components/ui/button";
import { useCollection, useFirestore, updateDocumentNonBlocking, useMemoFirebase, useUser, useDoc, addDocumentNonBlocking } from "@/firebase";
import { collection, doc, query, where } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { format } from "date-fns";
import { CalendarIcon, Send } from "lucide-react";
import { Calendar } from "@/components/ui/calendar";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import DashboardLayout from "@/components/DashboardLayout";

const leaveRequestSchema = z.object({
  date: z.date({ required_error: "A date for your leave is required." }),
  reason: z.string().min(10, "Reason must be at least 10 characters long."),
  studentClass: z.string().min(3, "Please enter your class."),
});

export default function LeaveRequestsPage() {
    const firestore = useFirestore();
    const { user } = useUser();
    const { toast } = useToast();

    const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
    const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);
    const userRole = userData?.role;

    // For Faculty/Admin: fetch all requests
    const allLeaveRequestsQuery = useMemoFirebase(() => {
        if (!firestore || (userRole !== 'faculty' && userRole !== 'admin')) return null;
        return query(collection(firestore, "leaveRequests"));
    }, [firestore, userRole]);
    const { data: allLeaveRequests, isLoading: isLoadingAll } = useCollection(allLeaveRequestsQuery);

    // For Student: fetch their own requests
    const myLeaveRequestsQuery = useMemoFirebase(() => {
        if (!firestore || !user || userRole !== 'student') return null;
        return query(collection(firestore, "leaveRequests"), where("studentId", "==", user.uid));
    }, [firestore, user, userRole]);
    const { data: myLeaveRequests, isLoading: isLoadingMine } = useCollection(myLeaveRequestsQuery);


    const handleLeaveStatusUpdate = (id, status) => {
        if (!firestore) return;
        const requestRef = doc(firestore, "leaveRequests", id);
        updateDocumentNonBlocking(requestRef, { status });
        toast({
            title: `Request ${status}`,
            description: `The leave request has been ${status.toLowerCase()}.`
        });
    };

    const form = useForm({
        resolver: zodResolver(leaveRequestSchema),
        defaultValues: { reason: "", studentClass: "" }
    });

    const onStudentSubmit = (data) => {
        if (!user || !userData) return;
        const leaveRequestsRef = collection(firestore, "leaveRequests");
        addDocumentNonBlocking(leaveRequestsRef, {
            studentId: user.uid,
            studentName: `${userData.firstName} ${userData.lastName}`,
            class: data.studentClass,
            date: data.date.toISOString().split('T')[0],
            reason: data.reason,
            status: 'Pending'
        });
        toast({ title: "Leave Request Submitted", description: "Your request has been sent for approval." });
        form.reset();
    };

    if (isUserDataLoading) {
        return (
            <DashboardLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Leave Requests</h1>
                        <p className="text-muted-foreground">Manage your leave applications</p>
                    </div>
                    <div className="flex items-center justify-center min-h-64">
                        <p>Loading...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    if (userRole === 'student') {
        return (
            <DashboardLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Leave Requests</h1>
                        <p className="text-muted-foreground">Manage your leave applications</p>
                    </div>
                    <div className="grid gap-6 md:grid-cols-2">
                        <Card>
                            <CardHeader>
                                <CardTitle>Request Leave of Absence</CardTitle>
                                <CardDescription>Fill out the form to request leave from your classes.</CardDescription>
                            </CardHeader>
                            <CardContent>
                                <Form {...form}>
                                    <form onSubmit={form.handleSubmit(onStudentSubmit)} className="space-y-6">
                                        <FormField control={form.control} name="studentClass" render={({ field }) => (
                                            <FormItem><FormLabel>Your Class</FormLabel><FormControl><Input placeholder="e.g., B.Tech CSE - 3rd Year" {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="date" render={({ field }) => (
                                            <FormItem className="flex flex-col"><FormLabel>Date of Leave</FormLabel><Popover><PopoverTrigger asChild><FormControl>
                                                <Button variant={"outline"} className={cn("pl-3 text-left font-normal", !field.value && "text-muted-foreground")}>
                                                    {field.value ? format(field.value, "PPP") : <span>Pick a date</span>}
                                                    <CalendarIcon className="ml-auto h-4 w-4 opacity-50" />
                                                </Button>
                                            </FormControl></PopoverTrigger><PopoverContent className="w-auto p-0" align="start">
                                                <Calendar mode="single" selected={field.value} onSelect={field.onChange} disabled={(date) => date < new Date()} initialFocus />
                                            </PopoverContent></Popover><FormMessage /></FormItem>
                                        )} />
                                        <FormField control={form.control} name="reason" render={({ field }) => (
                                            <FormItem><FormLabel>Reason for Leave</FormLabel><FormControl><Textarea placeholder="Please provide a brief reason for your absence." {...field} /></FormControl><FormMessage /></FormItem>
                                        )} />
                                        <Button type="submit"><Send className="mr-2 h-4 w-4" /> Submit Request</Button>
                                    </form>
                                </Form>
                            </CardContent>
                        </Card>
                         <Card>
                            <CardHeader>
                                <CardTitle>My Leave Requests</CardTitle>
                                <CardDescription>Track the status of your past leave requests.</CardDescription>
                            </CardHeader>
                            <CardContent>
                               <Table>
                                    <TableHeader>
                                        <TableRow>
                                            <TableHead>Date</TableHead>
                                            <TableHead>Reason</TableHead>
                                            <TableHead className="text-right">Status</TableHead>
                                        </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                        {isLoadingMine && <TableRow><TableCell colSpan={3} className="text-center">Loading requests...</TableCell></TableRow>}
                                        {myLeaveRequests && myLeaveRequests.length > 0 ? myLeaveRequests.map(req => (
                                            <TableRow key={req.id}>
                                                <TableCell>{req.date}</TableCell>
                                                <TableCell className="max-w-[200px] truncate">{req.reason}</TableCell>
                                                <TableCell className="text-right">
                                                    <Badge variant={req.status === 'Pending' ? 'destructive' : req.status === 'Approved' ? 'secondary' : 'outline'}>{req.status}</Badge>
                                                </TableCell>
                                            </TableRow>
                                        )) : !isLoadingMine && <TableRow><TableCell colSpan={3} className="text-center">You have not submitted any leave requests.</TableCell></TableRow>}
                                    </TableBody>
                                </Table>
                            </CardContent>
                        </Card>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Leave Requests</h1>
                    <p className="text-muted-foreground">Manage your leave applications</p>
                </div>
                <Card>
                    <CardHeader>
                        <CardTitle>Student Leave Requests</CardTitle>
                        <CardDescription>Review and manage leave applications from your students.</CardDescription>
                    </CardHeader>
                    <CardContent>
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student</TableHead>
                                    <TableHead>Class</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Reason</TableHead>
                                    <TableHead className="text-right">Status</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoadingAll && <TableRow><TableCell colSpan={6} className="text-center">Loading requests...</TableCell></TableRow>}
                                {allLeaveRequests && allLeaveRequests.length > 0 ? allLeaveRequests.map((request) => (
                                <TableRow key={request.id}>
                                    <TableCell className="font-medium">{request.studentName}</TableCell>
                                    <TableCell>{request.class}</TableCell>
                                    <TableCell>{request.date}</TableCell>
                                    <TableCell className="max-w-[200px] truncate">{request.reason}</TableCell>
                                    <TableCell className="text-right">
                                    <Badge variant={request.status === 'Pending' ? 'destructive' : request.status === 'Approved' ? 'secondary' : 'outline'}>{request.status}</Badge>
                                    </TableCell>
                                    <TableCell className="text-right space-x-2">
                                        {request.status === 'Pending' && (
                                            <>
                                                <Button variant="outline" size="sm" onClick={() => handleLeaveStatusUpdate(request.id, 'Approved')}>Approve</Button>
                                                <Button variant="destructive" size="sm" onClick={() => handleLeaveStatusUpdate(request.id, 'Rejected')}>Reject</Button>
                                            </>
                                        )}
                                    </TableCell>
                                </TableRow>
                                )) : (
                                    !isLoadingAll && <TableRow><TableCell colSpan={6} className="text-center">No leave requests found.</TableCell></TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
