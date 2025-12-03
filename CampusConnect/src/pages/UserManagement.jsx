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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Button } from "@/components/ui/button";
import { MoreHorizontal, PlusCircle } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { useCollection, useFirestore, useMemoFirebase, deleteDocumentNonBlocking } from "@/firebase";
import { collection, query, doc } from "firebase/firestore";
import { Link } from "react-router-dom";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useState } from "react";
import { useToast } from "@/hooks/use-toast";
import DashboardLayout from "@/components/DashboardLayout";

export default function UserManagementPage() {
    const firestore = useFirestore();
    const { toast } = useToast();
    const [isAddUserDialogOpen, setIsAddUserDialogOpen] = useState(false);
    const [userToDelete, setUserToDelete] = useState(null);

    const usersQuery = useMemoFirebase(() => {
        return query(collection(firestore, "users"));
    }, [firestore]);

    const { data: users, isLoading: isLoadingUsers } = useCollection(usersQuery);

    const deleteUser = () => {
        if (!userToDelete) return;
        const userRef = doc(firestore, "users", userToDelete.id);
        deleteDocumentNonBlocking(userRef);

        if (userToDelete.role === 'admin') {
            const adminRoleRef = doc(firestore, "roles_admin", userToDelete.id);
            deleteDocumentNonBlocking(adminRoleRef);
        }

        toast({
            title: "User Deleted",
            description: `The user ${userToDelete.firstName} ${userToDelete.lastName} has been removed.`,
        });
        setUserToDelete(null);
    }

    return (
        <>
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">User Management</h1>
                    <p className="text-muted-foreground">View, add, and manage all users in the system.</p>
                </div>
                <Card>
                    <CardHeader className="flex flex-row items-center justify-between">
                        <div>
                            <CardTitle>User Management</CardTitle>
                            <CardDescription>View, add, and manage all users in the system.</CardDescription>
                        </div>
                        <Button onClick={() => setIsAddUserDialogOpen(true)}>
                            <PlusCircle className="mr-2 h-4 w-4"/>
                            Add User
                        </Button>
                    </CardHeader>
                    <CardContent>
                         <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Name</TableHead>
                                    <TableHead>Email</TableHead>
                                    <TableHead>Role</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoadingUsers && <TableRow><TableCell colSpan={4} className="text-center">Loading users...</TableCell></TableRow>}
                                {users?.map(user => (
                                    <TableRow key={user.id}>
                                        <TableCell className="font-medium">{user.firstName} {user.lastName}</TableCell>
                                        <TableCell>{user.email}</TableCell>
                                        <TableCell>
                                            <Badge variant={user.role === 'admin' ? 'destructive' : user.role === 'faculty' ? 'secondary' : 'outline'}>
                                                {user.role}
                                            </Badge>
                                        </TableCell>
                                        <TableCell className="text-right">
                                             <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                <Button variant="ghost" className="h-8 w-8 p-0">
                                                    <span className="sr-only">Open menu</span>
                                                    <MoreHorizontal className="h-4 w-4" />
                                                </Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent align="end">
                                                <DropdownMenuLabel>Actions</DropdownMenuLabel>
                                                <DropdownMenuItem>Edit User</DropdownMenuItem>
                                                <DropdownMenuSeparator />
                                                <DropdownMenuItem
                                                    className="text-destructive"
                                                    onClick={() => setUserToDelete(user)}
                                                >
                                                    Delete User
                                                </DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>

        <Dialog open={isAddUserDialogOpen} onOpenChange={setIsAddUserDialogOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Add a New User</DialogTitle>
                    <DialogDescription>
                        Create a new student or faculty account. An email with login instructions will be sent.
                    </DialogDescription>
                </DialogHeader>
                <div className="space-y-4 py-2 pb-4">
                    <p className="text-sm text-muted-foreground">
                        To add a new user, please use the standard signup pages:
                    </p>
                    <div className="flex flex-col space-y-2">
                        <Button asChild variant="outline"><Link to="/signup" target="_blank">Student/Faculty Signup</Link></Button>
                        <Button asChild variant="outline"><Link to="/signup/admin" target="_blank">Admin Signup</Link></Button>
                    </div>
                    <DialogFooter>
                        <Button variant="secondary" onClick={() => setIsAddUserDialogOpen(false)}>Close</Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>

        <AlertDialog open={!!userToDelete} onOpenChange={(open) => !open && setUserToDelete(null)}>
            <AlertDialogContent>
                <AlertDialogHeader>
                    <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                    <AlertDialogDescription>
                        This action cannot be undone. This will permanently delete the user account for
                        <span className="font-medium"> {userToDelete?.firstName} {userToDelete?.lastName}</span>.
                        This does not delete their Firebase Auth record.
                    </AlertDialogDescription>
                </AlertDialogHeader>
                <AlertDialogFooter>
                    <AlertDialogCancel onClick={() => setUserToDelete(null)}>Cancel</AlertDialogCancel>
                    <AlertDialogAction onClick={deleteUser} className="bg-destructive hover:bg-destructive/90">Delete</AlertDialogAction>
                </AlertDialogFooter>
            </AlertDialogContent>
        </AlertDialog>
        </>
    );
}
