import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";
import { useFirestore, useUser, setDocumentNonBlocking, useCollection, useMemoFirebase } from "@/firebase";
import { doc, collection, query, where } from "firebase/firestore";
import DashboardLayout from "@/components/DashboardLayout";

const marksSchema = z.object({
  studentId: z.string().min(1, "Please select a student."),
  subjectCode: z.string().min(1, "Please select a subject."),
  marks: z.coerce.number().min(0, "Marks must be positive.").max(100, "Marks cannot exceed 100."),
});

const subjects = [
    { code: "CS201", name: "Data Structures" },
    { code: "AI501", name: "Machine Learning" },
    { code: "MATH301", name: "Advanced Mathematics" },
    { code: "PHY401", name: "Quantum Physics" },
    { code: "EE305", name: "Digital Signal Processing" },
];

export default function AssignMarksPage() {
    const { toast } = useToast();
    const firestore = useFirestore();
    const { user } = useUser();

    const studentsQuery = useMemoFirebase(() => {
        if (!firestore) return null;
        return query(collection(firestore, "users"), where("role", "==", "student"));
    }, [firestore]);

    const { data: students, isLoading: isLoadingStudents } = useCollection(studentsQuery);

    const form = useForm({
        resolver: zodResolver(marksSchema),
        defaultValues: {
            studentId: '',
            subjectCode: '',
            marks: 0,
        }
    });

    const onSubmit = (data) => {
        if (!user) {
            toast({ variant: "destructive", title: "Error", description: "You must be logged in." });
            return;
        }

        const markId = `${data.studentId}_${data.subjectCode}`;
        const markRef = doc(firestore, "marks", markId);

        setDocumentNonBlocking(markRef, {
            studentId: data.studentId,
            subjectCode: data.subjectCode,
            marks: data.marks,
            assignedBy: user.uid,
            assignedAt: new Date().toISOString(),
        }, { merge: true });

        toast({
            title: "Marks Assigned",
            description: `Marks have been successfully assigned for subject ${data.subjectCode}.`
        });
        form.reset();
    };

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Assign Marks</h1>
          <p className="text-muted-foreground">Enter and update marks for students in your classes.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
                    <FormField
                        control={form.control}
                        name="studentId"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Student</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder={isLoadingStudents ? "Loading students..." : "Select a student"} />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {students?.map(s => (
                                            <SelectItem key={s.id} value={s.id}>{s.firstName} {s.lastName}</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="subjectCode"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Subject</FormLabel>
                                <Select onValueChange={field.onChange} defaultValue={field.value}>
                                    <FormControl>
                                    <SelectTrigger>
                                        <SelectValue placeholder="Select a subject" />
                                    </SelectTrigger>
                                    </FormControl>
                                    <SelectContent>
                                        {subjects.map(s => (
                                            <SelectItem key={s.code} value={s.code}>{s.name} ({s.code})</SelectItem>
                                        ))}
                                    </SelectContent>
                                </Select>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <FormField
                        control={form.control}
                        name="marks"
                        render={({ field }) => (
                            <FormItem>
                                <FormLabel>Marks (out of 100)</FormLabel>
                                <FormControl>
                                    <Input type="number" placeholder="Enter marks" {...field} />
                                </FormControl>
                                <FormMessage />
                            </FormItem>
                        )}
                    />
                    <Button type="submit">Submit Marks</Button>
                </form>
            </Form>
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}
