const express = require('express');
const { loadDB, saveDB } = require('../db');
const { authRequired, authOptional } = require('../middleware/auth');

const router = express.Router();

function toSafeUser(user, db, viewerId) {
  const followerCount = db.follows.filter((f) => f.followingId === user.id).length;
  const followingCount = db.follows.filter((f) => f.followerId === user.id).length;
  const isFollowedByViewer = viewerId
    ? db.follows.some((f) => f.followerId === viewerId && f.followingId === user.id)
    : false;
  const { passwordHash, email, ...rest } = user;
  return { ...rest, followerCount, followingCount, isFollowedByViewer };
}

// GET /api/users/:username
router.get('/:username', authOptional, (req, res) => {
  const db = loadDB();
  const user = db.users.find((u) => u.username.toLowerCase() === req.params.username.toLowerCase());
  if (!user) return res.status(404).json({ error: 'user not found' });
  res.json({ user: toSafeUser(user, db, req.userId) });
});

// PUT /api/users/me - update own profile (bio)
router.put('/me/profile', authRequired, (req, res) => {
  const { bio } = req.body;
  const db = loadDB();
  const user = db.users.find((u) => u.id === req.userId);
  if (!user) return res.status(404).json({ error: 'user not found' });
  if (typeof bio === 'string') user.bio = bio;
  saveDB(db);
  res.json({ user: toSafeUser(user, db, req.userId) });
});

// POST /api/users/:username/follow
router.post('/:username/follow', authRequired, (req, res) => {
  const db = loadDB();
  const target = db.users.find((u) => u.username.toLowerCase() === req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'user not found' });
  if (target.id === req.userId) return res.status(400).json({ error: 'cannot follow yourself' });

  const already = db.follows.some((f) => f.followerId === req.userId && f.followingId === target.id);
  if (already) return res.status(409).json({ error: 'already following' });

  db.follows.push({ followerId: req.userId, followingId: target.id, createdAt: new Date().toISOString() });
  saveDB(db);
  res.json({ user: toSafeUser(target, db, req.userId) });
});

// DELETE /api/users/:username/follow
router.delete('/:username/follow', authRequired, (req, res) => {
  const db = loadDB();
  const target = db.users.find((u) => u.username.toLowerCase() === req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'user not found' });

  const before = db.follows.length;
  db.follows = db.follows.filter((f) => !(f.followerId === req.userId && f.followingId === target.id));
  if (db.follows.length === before) return res.status(409).json({ error: 'not following' });

  saveDB(db);
  res.json({ user: toSafeUser(target, db, req.userId) });
});

// GET /api/users/:username/followers
router.get('/:username/followers', (req, res) => {
  const db = loadDB();
  const target = db.users.find((u) => u.username.toLowerCase() === req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'user not found' });

  const followerIds = db.follows.filter((f) => f.followingId === target.id).map((f) => f.followerId);
  const followers = db.users
    .filter((u) => followerIds.includes(u.id))
    .map((u) => ({ id: u.id, username: u.username, avatarColor: u.avatarColor }));
  res.json({ followers });
});

// GET /api/users/:username/following
router.get('/:username/following', (req, res) => {
  const db = loadDB();
  const target = db.users.find((u) => u.username.toLowerCase() === req.params.username.toLowerCase());
  if (!target) return res.status(404).json({ error: 'user not found' });

  const followingIds = db.follows.filter((f) => f.followerId === target.id).map((f) => f.followingId);
  const following = db.users
    .filter((u) => followingIds.includes(u.id))
    .map((u) => ({ id: u.id, username: u.username, avatarColor: u.avatarColor }));
  res.json({ following });
});

module.exports = router;
