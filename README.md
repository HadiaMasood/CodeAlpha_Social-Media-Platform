# Dispatch — a mini social media platform

Express.js backend + vanilla HTML/CSS/JS frontend. Data is stored in a
plain JSON file (`data/db.json`), so there's nothing to install or configure
beyond Node dependencies — no database server required.

## Features
- **Auth**: register / login with hashed passwords (bcrypt) and JWT sessions
- **Profiles**: username, bio, avatar color, follower/following counts
- **Posts**: create, delete, feed (global or per-user)
- **Comments**: add and view comments on any post
- **Likes**: like/unlike posts
- **Follow system**: follow/unfollow users, view anyone's profile and posts

## Setup

```bash
npm install
npm start
```

Then open **http://localhost:3000** in your browser.

The server runs on port 3000 by default — set the `PORT` environment
variable to change it.

## Project structure

```
social-app/
├── server.js            # Express app entry point
├── db.js                # JSON file read/write helper
├── data/db.json          # the "database" (auto-created, starts empty)
├── middleware/
│   └── auth.js           # JWT verification middleware
├── routes/
│   ├── auth.js            # /api/auth/register, /api/auth/login
│   ├── users.js           # profiles, follow/unfollow, followers/following
│   └── posts.js           # posts, likes, comments
└── public/               # frontend (served statically by Express)
    ├── index.html
    ├── style.css
    └── app.js
```

## API overview

| Method | Route                              | Auth? | Description                  |
|--------|-------------------------------------|-------|-------------------------------|
| POST   | /api/auth/register                  | no    | create an account             |
| POST   | /api/auth/login                     | no    | log in, get a JWT             |
| GET    | /api/users/:username                | opt   | view a profile                |
| PUT    | /api/users/me/profile               | yes   | update your bio               |
| POST   | /api/users/:username/follow         | yes   | follow a user                 |
| DELETE | /api/users/:username/follow         | yes   | unfollow a user                |
| GET    | /api/users/:username/followers      | no    | list followers                 |
| GET    | /api/users/:username/following      | no    | list who they follow           |
| GET    | /api/posts                          | opt   | feed (add ?username= to filter)|
| POST   | /api/posts                          | yes   | create a post                  |
| DELETE | /api/posts/:id                      | yes   | delete your own post           |
| POST   | /api/posts/:id/like                 | yes   | like a post                    |
| DELETE | /api/posts/:id/like                 | yes   | unlike a post                  |
| GET    | /api/posts/:id/comments             | no    | list comments on a post        |
| POST   | /api/posts/:id/comments             | yes   | add a comment                  |

Send the JWT from login/register as `Authorization: Bearer <token>` on
authenticated routes.

## Notes on the storage layer

`data/db.json` is read and rewritten on every request. This keeps the app
dependency-free and easy to inspect/reset (just edit the file), which is
ideal for a learning project or prototype. For real production use, swap
`db.js` for a proper database (e.g. Postgres, MongoDB, or SQLite via an
ORM) — the route files are written so only `db.js`'s internals would need
to change.

## Security notes

This is a teaching/demo project. Before using it beyond localhost:
- Set a real `JWT_SECRET` environment variable (defaults to a dev value)
- Add rate limiting on auth routes
- Add input length/sanitization limits beyond what's already enforced
- Move from a JSON file to a real database to handle concurrent writes safely
