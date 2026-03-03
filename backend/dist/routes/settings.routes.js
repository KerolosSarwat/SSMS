"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const multer_1 = __importDefault(require("multer"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const settings_controller_1 = require("../controllers/settings.controller");
const auth_1 = require("../middleware/auth");
const rbac_1 = require("../middleware/rbac");
const router = (0, express_1.Router)();
// Configure multer for file uploads
const storage = multer_1.default.diskStorage({
    destination: (req, file, cb) => {
        const uploadDir = path_1.default.join(__dirname, '../../uploads');
        // Create uploads directory if it doesn't exist
        if (!fs_1.default.existsSync(uploadDir)) {
            fs_1.default.mkdirSync(uploadDir, { recursive: true });
        }
        cb(null, uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        const ext = path_1.default.extname(file.originalname);
        cb(null, 'header-image-' + uniqueSuffix + ext);
    }
});
const upload = (0, multer_1.default)({
    storage,
    limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
    fileFilter: (req, file, cb) => {
        const allowedTypes = /jpeg|jpg|png|gif/;
        const extname = allowedTypes.test(path_1.default.extname(file.originalname).toLowerCase());
        const mimetype = allowedTypes.test(file.mimetype);
        if (mimetype && extname) {
            return cb(null, true);
        }
        else {
            cb(new Error('Only image files are allowed (jpeg, jpg, png, gif)'));
        }
    }
});
// Public endpoint - no authentication required
router.get('/', settings_controller_1.getSettings);
// Admin-only endpoints
router.put('/', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), settings_controller_1.updateSettings);
router.delete('/header-image', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), settings_controller_1.deleteHeaderImage);
// File upload endpoint
router.post('/upload', auth_1.authenticate, (0, rbac_1.checkPermission)(['ADMINISTRATOR']), upload.single('image'), (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ error: 'No file uploaded' });
        }
        const fileUrl = `/uploads/${req.file.filename}`;
        return res.json({ url: fileUrl });
    }
    catch (error) {
        console.error('Upload error:', error);
        return res.status(500).json({ error: 'File upload failed' });
    }
});
exports.default = router;
