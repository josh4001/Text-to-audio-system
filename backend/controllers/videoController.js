const handleUpload = (req, res) => {
    if (!req.files || req.files.length === 0) {
        return res.status(400).json({ message: 'No files uploaded' });
    }

    // In a real app, you would process the file, upload to S3/GCS, 
    // generate a transcript via AI, and save metadata to MongoDB.
    
    const uploadedFiles = req.files.map(file => ({
        filename: file.filename,
        path: file.path,
        originalName: file.originalname,
        mimetype: file.mimetype,
        url: `http://localhost:5000/uploads/${file.filename}`
    }));

    res.status(201).json({
        message: 'Files uploaded successfully',
        files: uploadedFiles
    });
};

const getVideos = (req, res) => {
    // Mock response - replace with DB call
    res.json([
        { id: '1', title: 'React Basics', url: 'http://localhost:5000/uploads/react.mp4' }
    ]);
};

module.exports = { handleUpload, getVideos };