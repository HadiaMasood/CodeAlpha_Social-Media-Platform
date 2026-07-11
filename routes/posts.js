const express = require('express');
const { v4: uuidv4 } = require('uuid');
const { loadDB, saveDB } = require('../db');
const { authRequired, authOptional } = require('../middleware/auth');

const router = express.Router();

function userSummary(user) {
  if (!user) return null;
  return { id: user.id, username: user.username, avatarColor: user.avatarColor };
}

function serializePost(post, db, viewerId) {
  const author = db.users.find((u) => u.id === post.authorId);
  const likeCount = db.likes.filter((l) => l.postId === post.id).length;
  const commentCount = db.comments.filter((c) => c.postId === post.id).length;
  const likedByViewer = viewerId ? db.likes.some((l) => l.postId === post.id && l.userId === viewerId) : false;
  return {
    id: post.id,
    content: post.content,
    createdAt: post.createdAt,
    author: userSummary(author),
    likeCount,
    commentCount,
    likedByViewer,
  };
}

function serializeComment(comment, db) {
  const author = db.users.find((u) => u.id === comment.authorId);
  return {
    id: comment.id,
    content: comment.content,
    createdAt: comment.createdAt,
    author: userSummary(author),
  };
}

// GET /api/posts - feed (newest first). ?username=foo to filter by author
router.get('/', authOptional, (req, res) => {
  const db = loadDB();
  let posts = [...db.posts];

  if (req.query.username) {
    const author = db.users.find((u) => u.username.toLowerCase() === req.query.username.toLowerCase());
    posts = author ? posts.filter((p) => p.authorId === author.id) : [];
  }

  posts.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  res.json({ posts: posts.map((p) => serializePost(p, db, req.userId)) });
});

// POST /api/posts - create a post
router.post('/', authRequired, (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'content is required' });
  }
  if (content.length > 500) {
    return res.status(400).json({ error: 'content must be 500 characters or fewer' });
  }

  const db = loadDB();
  const post = {
    id: uuidv4(),
    authorId: req.userId,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  db.posts.push(post);
  saveDB(db);

  res.status(201).json({ post: serializePost(post, db, req.userId) });
});

// DELETE /api/posts/:id - delete own post (and its comments/likes)
router.delete('/:id', authRequired, (req, res) => {
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });
  if (post.authorId !== req.userId) return res.status(403).json({ error: 'not your post' });

  db.posts = db.posts.filter((p) => p.id !== post.id);
  db.comments = db.comments.filter((c) => c.postId !== post.id);
  db.likes = db.likes.filter((l) => l.postId !== post.id);
  saveDB(db);

  res.json({ success: true });
});

// POST /api/posts/:id/like
router.post('/:id/like', authRequired, (req, res) => {
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });

  const already = db.likes.some((l) => l.postId === post.id && l.userId === req.userId);
  if (!already) {
    db.likes.push({ postId: post.id, userId: req.userId, createdAt: new Date().toISOString() });
    saveDB(db);
  }
  res.json({ post: serializePost(post, db, req.userId) });
});

// DELETE /api/posts/:id/like
router.delete('/:id/like', authRequired, (req, res) => {
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });

  db.likes = db.likes.filter((l) => !(l.postId === post.id && l.userId === req.userId));
  saveDB(db);
  res.json({ post: serializePost(post, db, req.userId) });
});

// GET /api/posts/:id/comments
router.get('/:id/comments', (req, res) => {
  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });

  const comments = db.comments
    .filter((c) => c.postId === post.id)
    .sort((a, b) => new Date(a.createdAt) - new Date(b.createdAt))
    .map((c) => serializeComment(c, db));
  res.json({ comments });
});

// POST /api/posts/:id/comments
router.post('/:id/comments', authRequired, (req, res) => {
  const { content } = req.body;
  if (!content || !content.trim()) {
    return res.status(400).json({ error: 'content is required' });
  }

  const db = loadDB();
  const post = db.posts.find((p) => p.id === req.params.id);
  if (!post) return res.status(404).json({ error: 'post not found' });

  const comment = {
    id: uuidv4(),
    postId: post.id,
    authorId: req.userId,
    content: content.trim(),
    createdAt: new Date().toISOString(),
  };
  db.comments.push(comment);
  saveDB(db);

  res.status(201).json({ comment: serializeComment(comment, db) });
});

module.exports = router;
