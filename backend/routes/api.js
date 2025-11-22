const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const { handleUpload, getVideos } = require('../controllers/videoController');

// Multer Storage Configuration
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, 'uploads/'); // Ensure this folder exists
    },
    filename: (req, file, cb) => {
        cb(null, `${Date.now()}-${file.originalname}`);
    }
});

const upload = multer({ storage });

// Video Routes
router.post('/upload', upload.array('files'), handleUpload);
router.get('/videos', getVideos);

// User Routes (Mock)
router.post('/login', (req, res) => {
    const { name, role } = req.body;
    // Implement JWT generation here
    res.json({ 
        token: 'mock-jwt-token', 
        user: { id: Date.now(), name, role } 
    });
});

module.exports = router;