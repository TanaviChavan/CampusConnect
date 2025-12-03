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
import { useCollection, useFirestore, useUser, useMemoFirebase } from "@/firebase";
import { collection, query, where } from "firebase/firestore";
import DashboardLayout from "@/components/DashboardLayout";

const subjects = {
    MATH301: "Advanced Mathematics",
    CS201: "Data Structures",
    PHY401: "Quantum Physics",
    EE305: "Digital Signal Processing",
    AI501: "Machine Learning",
};

export default function ViewMarksPage() {
    const { user } = useUser();
    const firestore = useFirestore();

    const marksQuery = useMemoFirebase(() => {
        if (!firestore || !user) return null;
        return query(collection(firestore, "marks"), where("studentId", "==", user.uid));
    }, [firestore, user]);

    const { data: marks, isLoading: isLoadingMarks } = useCollection(marksQuery);

    const getGrade = (marks) => {
        if (marks >= 90) return { grade: "A+", color: "bg-green-500" };
        if (marks >= 80) return { grade: "A", color: "bg-green-400" };
        if (marks >= 70) return { grade: "B", color: "bg-yellow-400" };
        if (marks >= 60) return { grade: "C", color: "bg-orange-400" };
        if (marks >= 50) return { grade: "D", color: "bg-red-400" };
        return { grade: "F", color: "bg-red-600" };
    };

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">My Marks</h1>
                    <p className="text-muted-foreground">Your marks for the current semester.</p>
                </div>
                <Card>
                    <CardContent className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Subject Code</TableHead>
                                    <TableHead className="text-center">Marks (out of 100)</TableHead>
                                    <TableHead className="text-right">Grade</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoadingMarks && <TableRow><TableCell colSpan={4} className="text-center">Loading marks...</TableCell></TableRow>}
                                {marks && marks.length > 0 ? marks.map((mark) => {
                                    const { grade, color } = getGrade(mark.marks);
                                    return (
                                        <TableRow key={mark.id}>
                                            <TableCell className="font-medium">{subjects[mark.subjectCode] || mark.subjectCode}</TableCell>
                                            <TableCell>{mark.subjectCode}</TableCell>
                                            <TableCell className="text-center">{mark.marks}</TableCell>
                                            <TableCell className="text-right">
                                                <Badge className={`${color} text-white`}>{grade}</Badge>
                                            </TableCell>
                                        </TableRow>
                                    );
                                }) : !isLoadingMarks && (
                                    <TableRow>
                                        <TableCell colSpan={4} className="text-center">No marks have been assigned yet.</TableCell>
                                    </TableRow>
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
