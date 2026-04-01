/* ==========================================================================
   Post Routes — Blog Gönderisi Endpoint'leri
   ========================================================================== */

const express = require('express');
const router = express.Router();
const {
    getPosts,
    getPost,
    createPost,
    updatePost,
    deletePost,
    toggleLike,
    getUserPosts,
} = require('../controllers/postController');
const { protect } = require('../middleware/auth');
const upload = require('../config/upload');

/* ─── Public Routes ──────────────────────────────────────────────────── */
router.get('/', getPosts);
router.get('/user/:userId', getUserPosts);
router.get('/:id', getPost);

/* ─── Protected Routes ───────────────────────────────────────────────── */
router.post('/', protect, upload.single('image'), createPost);
router.put('/:id', protect, upload.single('image'), updatePost);
router.delete('/:id', protect, deletePost);
router.put('/:id/like', protect, toggleLike);

module.exports = router;