const express = require("express");
const multer = require("multer");
const path = require("path");
const cors = require("cors");

const app = express();
app.use(cors());

// Storage location for uploaded files
const storage = multer.diskStorage({
    destination: function (req, file, cb) {
        const fs = require('fs');
        const uploadDir = path.join(__dirname, 'uploads', 'studyMaterials');
        try {
            fs.mkdirSync(uploadDir, { recursive: true });
        } catch (e) {
            console.error('Could not create upload directory', e);
        }
        cb(null, uploadDir);
    },
    filename: function (req, file, cb) {
        cb(null, Date.now() + "-" + file.originalname);
    }
});

const upload = multer({ storage });

// Upload API
app.post("/upload", upload.single("file"), (req, res) => {
    if (!req.file) {
        console.error('Upload called but no file received');
        return res.status(400).json({ success: false, error: 'No file uploaded' });
    }
    const filePath = req.file.filename;
    const hostUrl = `${req.protocol}://${req.get('host')}`;
    console.log(`Uploaded file: ${req.file.originalname} -> ${req.file.path}`);
    return res.json({
        success: true,
        fileUrl: `${hostUrl}/files/${encodeURIComponent(filePath)}`,
        downloadUrl: `${hostUrl}/download/${encodeURIComponent(filePath)}`,
        fileName: req.file.originalname,
        savedFileName: filePath
    });
});

// Serve files statically for download (correct folder name)
app.use("/files", express.static(path.join(__dirname, "uploads/studyMaterials")));

// List files in studyMaterials folder
app.get('/files/list', (req, res) => {
    const fs = require('fs');
    const dir = path.join(__dirname, 'uploads', 'studyMaterials');
    fs.readdir(dir, (err, files) => {
        if (err) return res.status(500).json({ success: false, error: 'Could not read files' });
        const hostUrl = `${req.protocol}://${req.get('host')}`;
        const list = files.map(filename => ({
            filename,
            url: `${hostUrl}/files/${encodeURIComponent(filename)}`,
            downloadUrl: `${hostUrl}/download/${encodeURIComponent(filename)}`
        }));
        res.json({ success: true, files: list });
    });
});

// Download endpoint with basic safety checks
app.get('/download/:filename', (req, res) => {
    const fs = require('fs');
    const filename = path.basename(req.params.filename); // prevent path traversal
    const dir = path.join(__dirname, 'uploads', 'studyMaterials');
    const fullPath = path.join(dir, filename);
    if (!fullPath.startsWith(dir)) return res.status(400).send('Invalid file path');
    fs.access(fullPath, fs.constants.R_OK, (err) => {
        if (err) return res.status(404).send('File not found');
        res.download(fullPath, filename);
    });
});

app.listen(5000, () => console.log("Server running on http://localhost:5000"));
