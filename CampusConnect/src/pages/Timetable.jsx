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
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useDoc, useFirestore, useUser, setDocumentNonBlocking, useMemoFirebase } from "@/firebase";
import { doc, serverTimestamp } from "firebase/firestore";
import { useState, useEffect } from "react";
import { Loader2, Save, Pencil, X } from "lucide-react";
import { cn } from "@/lib/utils";
import DashboardLayout from "@/components/DashboardLayout";

const TIMETABLE_DOC_ID = "main-timetable";

const initialTimetable = {
  "09:00 - 10:00": { Monday: "MATH301", Tuesday: "", Wednesday: "MATH301", Thursday: "", Friday: "MATH301" },
  "10:00 - 11:00": { Monday: "CS201", Tuesday: "PHY401", Wednesday: "CS201", Thursday: "PHY401", Friday: "CS201" },
  "11:00 - 12:00": { Monday: "", Tuesday: "EE305", Wednesday: "", Thursday: "EE305", Friday: "" },
  "12:00 - 13:00": { Monday: "Lunch", Tuesday: "Lunch", Wednesday: "Lunch", Thursday: "Lunch", Friday: "Lunch" },
  "13:00 - 14:00": { Monday: "PHY401 Lab", Tuesday: "", Wednesday: "CS201 Lab", Thursday: "", Friday: "EE305 Lab" },
  "14:00 - 15:00": { Monday: "PHY401 Lab", Tuesday: "EE305", Wednesday: "CS201 Lab", Thursday: "EE305", Friday: "EE305 Lab" },
  "15:00 - 16:00": { Monday: "", Tuesday: "MATH301", Wednesday: "", Thursday: "MATH301", Friday: "" },
};

const subjects = {
    MATH301: { name: "Advanced Mathematics", color: "bg-blue-100 dark:bg-blue-900/50" },
    CS201: { name: "Data Structures", color: "bg-green-100 dark:bg-green-900/50" },
    PHY401: { name: "Quantum Physics", color: "bg-purple-100 dark:bg-purple-900/50" },
    EE305: { name: "Digital Signal Processing", color: "bg-orange-100 dark:bg-orange-900/50" },
    'PHY401 Lab': { name: "Quantum Physics Lab", color: "bg-purple-200 dark:bg-purple-800/50" },
    'CS201 Lab': { name: "Data Structures Lab", color: "bg-green-200 dark:bg-green-800/50" },
    'EE305 Lab': { name: "DSP Lab", color: "bg-orange-200 dark:bg-orange-800/50" },
    Lunch: { name: "Lunch Break", color: "bg-muted" },
};

const days = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"];

export default function TimetablePage() {
  const { user } = useUser();
  const firestore = useFirestore();
  const [isEditing, setIsEditing] = useState(false);

  const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
  const { data: userData } = useDoc(userDocRef);
  const userRole = userData?.role;

  const timetableDocRef = useMemoFirebase(() => doc(firestore, "timetables", TIMETABLE_DOC_ID), [firestore]);
  const { data: timetableData, isLoading: isLoadingTimetable } = useDoc(timetableDocRef);

  const [editableSchedule, setEditableSchedule] = useState(initialTimetable);

  // Sync state when firestore data loads or changes
  useEffect(() => {
    if (timetableData?.schedule) {
      setEditableSchedule(timetableData.schedule);
    } else {
      setEditableSchedule(initialTimetable); // Fallback to initial if no data
    }
  }, [timetableData]);

  const handleInputChange = (time, day, value) => {
    setEditableSchedule(prev => ({
        ...prev,
        [time]: {
            ...prev[time],
            [day]: value
        }
    }));
  };

  const handleSaveChanges = () => {
    if (!user) return;
    setDocumentNonBlocking(timetableDocRef, {
        id: TIMETABLE_DOC_ID,
        facultyId: user.uid,
        schedule: editableSchedule,
        updatedAt: serverTimestamp()
    }, { merge: true });
    setIsEditing(false);
  };

  const handleCreateTimetable = () => {
     if (!user) return;
     setDocumentNonBlocking(timetableDocRef, {
        id: TIMETABLE_DOC_ID,
        facultyId: user.uid,
        schedule: initialTimetable, // Start with a default template
        updatedAt: serverTimestamp()
     }, { merge: true });
  }

  const timetable = timetableData?.schedule;

  if (isLoadingTimetable) {
      return (
          <DashboardLayout>
              <div className="space-y-6">
                  <div>
                      <h1 className="text-3xl font-bold">Timetable</h1>
                      <p className="text-muted-foreground">View your class schedule</p>
                  </div>
                  <div className="flex justify-center items-center h-64">
                      <Loader2 className="h-8 w-8 animate-spin" />
                  </div>
              </div>
          </DashboardLayout>
      )
  }

  if (!timetableData) {
      return (
          <DashboardLayout>
              <div className="space-y-6">
                  <div>
                      <h1 className="text-3xl font-bold">Timetable</h1>
                      <p className="text-muted-foreground">View your class schedule</p>
                  </div>
                  <Card>
                      <CardHeader>
                          <CardTitle>No Timetable Found</CardTitle>
                          <CardDescription>There is no timetable configured yet.</CardDescription>
                      </CardHeader>
                      {userRole === 'faculty' && (
                        <CardContent>
                            <Button onClick={handleCreateTimetable}>Create Default Timetable</Button>
                        </CardContent>
                      )}
                  </Card>
              </div>
          </DashboardLayout>
      )
  }

  return (
    <DashboardLayout>
        <div className="space-y-6">
            <div>
                <h1 className="text-3xl font-bold">Timetable</h1>
                <p className="text-muted-foreground">View your class schedule</p>
            </div>
            <Card>
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle>My Weekly Timetable</CardTitle>
                  <CardDescription>Your class schedule for the current week.</CardDescription>
                </div>
                {userRole === 'faculty' && (
                    <div className="flex gap-2">
                        {isEditing ? (
                            <>
                                <Button onClick={handleSaveChanges} size="sm"><Save className="mr-2 h-4 w-4"/>Save</Button>
                                <Button onClick={() => setIsEditing(false)} variant="outline" size="sm"><X className="mr-2 h-4 w-4"/>Cancel</Button>
                            </>
                        ) : (
                            <Button onClick={() => setIsEditing(true)} size="sm"><Pencil className="mr-2 h-4 w-4"/>Edit Timetable</Button>
                        )}
                    </div>
                )}
              </CardHeader>
              <CardContent>
                <div className="border rounded-lg overflow-hidden">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-[120px]">Time</TableHead>
                        {days.map(day => <TableHead key={day}>{day}</TableHead>)}
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {Object.entries(editableSchedule).map(([time, schedule]) => (
                        <TableRow key={time}>
                          <TableCell className="font-medium text-muted-foreground">{time}</TableCell>
                          {days.map(day => {
                            const subjectCode = schedule[day];
                            const subject = subjects[subjectCode];

                            if (isEditing && subjectCode !== 'Lunch') {
                                return (
                                    <TableCell key={day}>
                                        <Input
                                            type="text"
                                            defaultValue={subjectCode}
                                            onChange={(e) => handleInputChange(time, day, e.target.value)}
                                            className="h-8"
                                        />
                                    </TableCell>
                                )
                            }

                            if (subjectCode === 'Lunch') {
                                return (
                                    <TableCell key={day} className={`${subject.color} text-center font-semibold text-muted-foreground`}>
                                        {subject.name}
                                    </TableCell>
                                );
                            }
                            return (
                                <TableCell key={day} className={cn('transition-colors', subject ? subject.color : '')}>
                                    {subject && (
                                        <div className="font-medium">{subject.name}</div>
                                    )}
                                    {subjectCode && subjectCode !== 'Lunch' && (
                                        <div className="text-xs text-muted-foreground">{subjectCode}</div>
                                    )}
                                </TableCell>
                            );
                          })}
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
        </div>
    </DashboardLayout>
  );
}
