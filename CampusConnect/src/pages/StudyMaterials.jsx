import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { FileUp, Download } from "lucide-react";
import { useFirestore, useUser, addDocumentNonBlocking, useCollection, useMemoFirebase, useDoc } from "@/firebase";
import { collection, doc } from "firebase/firestore";
import { useToast } from "@/hooks/use-toast";
import { useRef } from "react";
import { useEffect, useState } from "react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import DashboardLayout from "@/components/DashboardLayout";

export default function StudyMaterialsPage() {
    const firestore = useFirestore();
    const { user, isUserLoading } = useUser();
    const { toast } = useToast();
    const fileInputRef = useRef(null);

    const userDocRef = useMemoFirebase(() => user ? doc(firestore, "users", user.uid) : null, [firestore, user]);
    const { data: userData, isLoading: isUserDataLoading } = useDoc(userDocRef);

    const studyMaterialsRef = useMemoFirebase(() => collection(firestore, "studyMaterials"), [firestore]);
    const { data: studyMaterials, isLoading: isLoadingMaterials } = useCollection(studyMaterialsRef);

    const userRole = userData?.role;

    // For student view, fetch files from local server uploads folder
    const [serverFiles, setServerFiles] = useState(null);
    useEffect(() => {
        if (userRole && userRole !== 'faculty' && userRole !== 'admin') {
            fetch('http://localhost:5000/files/list')
                .then(res => res.json())
                .then(data => {
                    if (data.success) setServerFiles(data.files);
                })
                .catch(() => setServerFiles([]));
        }
    }, [userRole]);

    const handleUploadClick = () => {
        fileInputRef.current?.click();
    };

    const handleFileChange = (event) => {
        const file = event.target.files?.[0];
        if (file && user) {
            // Upload to local server then save metadata to Firestore
            const form = new FormData();
            form.append('file', file);
            fetch('http://localhost:5000/upload', {
                method: 'POST',
                body: form
            }).then(r => r.json())
                .then(result => {
                    if (!result.success) throw new Error('Upload failed');
                    addDocumentNonBlocking(studyMaterialsRef, {
                        fileName: result.fileName || file.name,
                        subjectCode: 'CS201',
                        uploadedBy: user.uid,
                        uploadedAt: new Date(),
                        fileUrl: result.fileUrl || result.downloadUrl || ''
                    });
                    // refresh server files list for students
                    setServerFiles(prev => prev ? [{ filename: result.savedFileName, url: result.fileUrl, downloadUrl: result.downloadUrl }, ...prev] : [{ filename: result.savedFileName, url: result.fileUrl, downloadUrl: result.downloadUrl }]);
                    toast({ title: "File Uploaded", description: `${file.name} has been uploaded.` });
                })
                .catch(err => {
                    console.error(err);
                    toast({ title: "Upload Failed", description: `Could not upload ${file.name}` });
                });
        }
    };

    const handleDownload = (fileName) => {
        // In a real app, this would use the fileUrl to download from Firebase Storage.
        // For now, we just simulate the download with a toast.
        toast({
            title: "Download Started",
            description: `Downloading ${fileName}...`
        });
    };

    if (isUserLoading || isUserDataLoading) {
        return (
            <DashboardLayout>
                <div className="flex items-center justify-center min-h-screen">
                    <p>Loading...</p>
                </div>
            </DashboardLayout>
        );
    }
    if (userRole === 'faculty' || userRole === 'admin') {
        return (
            <DashboardLayout>
                <div className="space-y-6">
                    <div>
                        <h1 className="text-3xl font-bold">Manage Study Materials</h1>
                        <p className="text-muted-foreground">Upload and organize study materials for your classes.</p>
                    </div>
                    <Card>
                        <CardHeader className="flex flex-row items-center justify-between">
                            <div>
                                <CardTitle>Manage Study Materials</CardTitle>
                                <CardDescription>Upload and organize study materials for your classes.</CardDescription>
                            </div>
                            <Button onClick={handleUploadClick}>
                                <FileUp className="mr-2 h-4 w-4" />
                                Upload New
                            </Button>
                            <input type="file" ref={fileInputRef} onChange={handleFileChange} className="hidden" />
                        </CardHeader>
                        <CardContent>
                            <Card>
                                <CardHeader>
                                    <CardTitle>Uploaded Materials</CardTitle>
                                </CardHeader>
                                <CardContent>
                                    <Table>
                                        <TableHeader>
                                            <TableRow>
                                                <TableHead>File Name</TableHead>
                                                <TableHead>Subject</TableHead>
                                                <TableHead>Uploaded At</TableHead>
                                                <TableHead className="text-right">Actions</TableHead>
                                            </TableRow>
                                        </TableHeader>
                                        <TableBody>
                                            {isLoadingMaterials && <TableRow><TableCell colSpan={4} className="text-center">Loading...</TableCell></TableRow>}
                                            {studyMaterials && studyMaterials.length > 0 ? studyMaterials.map(material => (
                                                <TableRow key={material.id}>
                                                    <TableCell className="font-medium">{material.fileName}</TableCell>
                                                    <TableCell>
                                                        <Badge variant="outline">{material.subjectCode}</Badge>
                                                    </TableCell>
                                                    <TableCell>{material.uploadedAt?.toDate?.().toLocaleDateString() ?? 'Just now'}</TableCell>
                                                    <TableCell className="text-right">
                                                        {material.fileUrl ? (
                                                            <a href={material.fileUrl} target="_blank" rel="noreferrer" className="inline-block">
                                                                <Button variant="ghost" size="sm">
                                                                    <Download className="mr-2 h-4 w-4" />
                                                                    Download
                                                                </Button>
                                                            </a>
                                                        ) : (
                                                            <Button variant="ghost" size="sm" onClick={() => handleDownload(material.fileName)}>Download</Button>
                                                        )}
                                                    </TableCell>
                                                </TableRow>
                                            )) : (
                                                !isLoadingMaterials && <TableRow><TableCell colSpan={4} className="text-center">No study materials uploaded yet.</TableCell></TableRow>
                                            )}
                                        </TableBody>
                                    </Table>
                                </CardContent>
                            </Card>
                        </CardContent>
                    </Card>
                </div>
            </DashboardLayout>
        );
    }

    return (
        <DashboardLayout>
            <div className="space-y-6">
                <div>
                    <h1 className="text-3xl font-bold">Study Materials</h1>
                    <p className="text-muted-foreground">Download notes, presentations, and other materials for your courses.</p>
                </div>
                <Card>
                    <CardContent className="pt-6">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>File Name</TableHead>
                                    <TableHead>Subject</TableHead>
                                    <TableHead>Uploaded At</TableHead>
                                    <TableHead className="text-right">Actions</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {isLoadingMaterials && <TableRow><TableCell colSpan={4} className="text-center">Loading materials...</TableCell></TableRow>}
                                {/* If serverFiles exist (student view), show those; otherwise fall back to Firestore materials */}
                                {serverFiles ? (
                                    serverFiles.length > 0 ? serverFiles.map(f => (
                                        <TableRow key={f.filename}>
                                            <TableCell className="font-medium">{f.filename}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">-</Badge>
                                            </TableCell>
                                            <TableCell>-</TableCell>
                                            <TableCell className="text-right">
                                                <a href={f.downloadUrl || f.url} className="inline-block" target="_blank" rel="noreferrer">
                                                    <Button variant="ghost" size="sm">
                                                        <Download className="mr-2 h-4 w-4" />
                                                        Download
                                                    </Button>
                                                </a>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        <TableRow><TableCell colSpan={4} className="text-center">No study materials available yet.</TableCell></TableRow>
                                    )
                                ) : (
                                    studyMaterials && studyMaterials.length > 0 ? studyMaterials.map(material => (
                                        <TableRow key={material.id}>
                                            <TableCell className="font-medium">{material.fileName}</TableCell>
                                            <TableCell>
                                                <Badge variant="outline">{material.subjectCode}</Badge>
                                            </TableCell>
                                            <TableCell>{material.uploadedAt?.toDate?.().toLocaleDateString() ?? 'Just now'}</TableCell>
                                            <TableCell className="text-right">
                                                <Button variant="ghost" size="sm" onClick={() => handleDownload(material.fileName)}>
                                                    <Download className="mr-2 h-4 w-4" />
                                                    Download
                                                </Button>
                                            </TableCell>
                                        </TableRow>
                                    )) : (
                                        !isLoadingMaterials && <TableRow><TableCell colSpan={4} className="text-center">No study materials available yet.</TableCell></TableRow>
                                    )
                                )}
                            </TableBody>
                        </Table>
                    </CardContent>
                </Card>
            </div>
        </DashboardLayout>
    );
}
