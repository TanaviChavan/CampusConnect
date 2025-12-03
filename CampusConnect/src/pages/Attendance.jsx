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
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { useUser, useDoc, useMemoFirebase, useCollection, useFirestore, updateDocumentNonBlocking, setDocumentNonBlocking } from "@/firebase";
import { doc, getDoc, getFirestore, query, collection, where, increment, setDoc } from "firebase/firestore";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import { PlusCircle, MinusCircle, UserCheck } from "lucide-react";
import DashboardLayout from "@/components/DashboardLayout";

const subjects = {
    MATH301: "Advanced Mathematics",
    CS201: "Data Structures",
    PHY401: "Quantum Physics",
    EE305: "Digital Signal Processing",
    AI501: "Machine Learning",
};

const subjectOptions = Object.entries(subjects).map(([code, name]) => ({ code, name }));

export default function AttendancePage() {
    const { user, isUserLoading } = useUser();
    const firestore = useFirestore();
    const [selectedSubject, setSelectedSubject] = useState(null);

    const userDocRef = useMemoFirebase(() => {
        if (!user) return null;
        return doc(firestore, "users", user.uid);
    }, [firestore, user]);

    const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

    // For Student View
    const studentAttendanceQuery = useMemoFirebase(() => {
        if (!firestore || !user || userData?.role !== 'student') return null;
        return query(collection(firestore, "attendance"), where("studentId", "==", user.uid));
    }, [firestore, user, userData?.role]);
    const { data: studentAttendance, isLoading: isLoadingStudentAttendance } = useCollection(studentAttendanceQuery);

    // For Faculty View
    const allStudentsQuery = useMemoFirebase(() => {
         if (!firestore || (userData?.role !== 'faculty' && userData?.role !== 'admin')) return null;
         return query(collection(firestore, "users"), where("role", "==", "student"));
    }, [firestore, userData?.role]);
    const { data: allStudents, isLoading: isLoadingAllStudents } = useCollection(allStudentsQuery);

    if (isUserLoading || isUserDataLoading) {
        return (
            <DashboardLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Attendance</h1>
                        <p className="text-muted-foreground">Track your attendance records</p>
                    </div>
                    <div className="rounded-lg border p-6">
                        <p className="text-center text-muted-foreground">Loading...</p>
                    </div>
                </div>
            </DashboardLayout>
        );
    }

    const userRole = userData?.role;

  return (
    <DashboardLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Smart Attendance System</h1>
          <p className="text-muted-foreground">Track and manage attendance records.</p>
        </div>
        <Card>
          <CardContent className="pt-6">
            {userRole === 'student' && (
                <Card>
                  <CardHeader>
                    <CardTitle>My Attendance Summary</CardTitle>
                    <CardDescription>Your attendance record for the current semester.</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <Table>
                      <TableHeader>
                        <TableRow>
                          <TableHead>Subject</TableHead>
                          <TableHead className="hidden sm:table-cell">Code</TableHead>
                          <TableHead className="hidden md:table-cell text-center">Classes Attended</TableHead>
                          <TableHead className="text-right">Percentage</TableHead>
                        </TableRow>
                      </TableHeader>
                      <TableBody>
                        {isLoadingStudentAttendance && <TableRow><TableCell colSpan={4}>Loading attendance...</TableCell></TableRow>}
                        {studentAttendance && studentAttendance.length > 0 ? studentAttendance.map((item) => {
                          const percentage = item.totalClasses > 0 ? Math.round((item.attendedClasses / item.totalClasses) * 100) : 0;
                          return (
                            <TableRow key={item.id}>
                              <TableCell className="font-medium">{subjects[item.subjectCode] || item.subjectCode}</TableCell>
                              <TableCell className="hidden sm:table-cell">{item.subjectCode}</TableCell>
                              <TableCell className="hidden md:table-cell text-center">{item.attendedClasses} / {item.totalClasses}</TableCell>
                              <TableCell className="text-right">
                                <div className="flex items-center justify-end gap-2">
                                    <span className="font-semibold">{percentage}%</span>
                                    <Progress value={percentage} className="w-24" aria-label={`${percentage}% attendance`} />
                                </div>
                                {percentage < 75 && <Badge variant="destructive" className="mt-1 float-right">Low</Badge>}
                              </TableCell>
                            </TableRow>
                          );
                        }) : !isLoadingStudentAttendance && (
                            <TableRow><TableCell colSpan={4} className="text-center">No attendance records found.</TableCell></TableRow>
                        )}
                      </TableBody>
                    </Table>
                  </CardContent>
                </Card>
            )}
            {(userRole === 'faculty' || userRole === 'admin') && (
                <Card>
                  <CardHeader>
                    <CardTitle>Manage Class Attendance</CardTitle>
                    <CardDescription>Select a subject to view and update student attendance.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                     <Select onValueChange={setSelectedSubject} value={selectedSubject || ''}>
                        <SelectTrigger className="w-[280px]">
                            <SelectValue placeholder="Select a subject..." />
                        </SelectTrigger>
                        <SelectContent>
                            {subjectOptions.map(s => <SelectItem key={s.code} value={s.code}>{s.name}</SelectItem>)}
                        </SelectContent>
                    </Select>
                    {selectedSubject && (
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Student Name</TableHead>
                                    <TableHead>Attended</TableHead>
                                    <TableHead>Total Classes</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                               {isLoadingAllStudents && <TableRow><TableCell colSpan={4}>Loading students...</TableCell></TableRow>}
                               {allStudents?.map(student => (
                                   <AttendanceRow key={student.id} student={student} subjectCode={selectedSubject} />
                               ))}
                            </TableBody>
                        </Table>
                    )}
                  </CardContent>
                </Card>
            )}
          </CardContent>
        </Card>
      </div>
    </DashboardLayout>
  );
}


function AttendanceRow({ student, subjectCode }) {
    const firestore = useFirestore();
    const { toast } = useToast();
    const attendanceId = `${student.id}_${subjectCode}`;
    const attendanceDocRef = useMemoFirebase(() => {
        if (!firestore) return null;
        return doc(firestore, "attendance", attendanceId);
    }, [firestore, attendanceId]);

    const { data: attendanceData, isLoading } = useDoc(attendanceDocRef);

    const ensureDocumentExists = async () => {
        const docSnap = await getDoc(attendanceDocRef);
        if (!docSnap.exists()) {
            await setDoc(attendanceDocRef, {
                studentId: student.id,
                subjectCode: subjectCode,
                attendedClasses: 0,
                totalClasses: 0
            }, { merge: true });
        }
    };

    const handleUpdate = async (field, value) => {
        await ensureDocumentExists();
        updateDocumentNonBlocking(attendanceDocRef, {
            [field]: increment(value)
        });
    };

    const markPresent = async () => {
        await ensureDocumentExists();
        updateDocumentNonBlocking(attendanceDocRef, {
            attendedClasses: increment(1),
            totalClasses: increment(1)
        });
        toast({title: "Attendance Marked", description: `${student.firstName} marked as present.`})
    }

    if (isLoading) {
        return (
            <TableRow>
                <TableCell>{student.firstName} {student.lastName}</TableCell>
                <TableCell colSpan={3}>Loading attendance...</TableCell>
            </TableRow>
        );
    }

    const attended = attendanceData?.attendedClasses ?? 0;
    const total = attendanceData?.totalClasses ?? 0;

    return (
         <TableRow>
            <TableCell className="font-medium">{student.firstName} {student.lastName}</TableCell>
            <TableCell>
                <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleUpdate('attendedClasses', -1)}><MinusCircle className="h-4 w-4" /></Button>
                    <span>{attended}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleUpdate('attendedClasses', 1)}><PlusCircle className="h-4 w-4" /></Button>
                </div>
            </TableCell>
            <TableCell>
                 <div className="flex items-center gap-2">
                    <Button variant="ghost" size="icon" onClick={() => handleUpdate('totalClasses', -1)}><MinusCircle className="h-4 w-4" /></Button>
                    <span>{total}</span>
                    <Button variant="ghost" size="icon" onClick={() => handleUpdate('totalClasses', 1)}><PlusCircle className="h-4 w-4" /></Button>
                </div>
            </TableCell>
            <TableCell className="text-right">
                <Button size="sm" onClick={markPresent}>
                    <UserCheck className="mr-2 h-4 w-4" />
                    Mark Present
                </Button>
            </TableCell>
        </TableRow>
    )
}
