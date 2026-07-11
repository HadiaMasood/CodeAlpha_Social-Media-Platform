const API = '/api';

const state = {
  token: localStorage.getItem('token') || null,
  user: JSON.parse(localStorage.getItem('user') || 'null'),
  activePostIdForComments: null,
};

// ---------- helpers ----------
function showToast(message, isError = false) {
  const el = document.getElementById('toast');
  el.textContent = message;
  el.className = 'toast show' + (isError ? ' error' : '');
  clearTimeout(showToast._t);
  showToast._t = setTimeout(() => { el.className = 'toast'; }, 2600);
}

async function api(path, { method = 'GET', body } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  if (state.token) headers['Authorization'] = `Bearer ${state.token}`;
  const res = await fetch(API + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const err = new Error(data.error || 'Something went wrong');
    err.status = res.status;
    throw err;
  }
  return data;
}

function initials(username) {
  return (username || '?').slice(0, 2).toUpperCase();
}

function timeAgo(iso) {
  const diff = (Date.now() - new Date(iso).getTime()) / 1000;
  if (diff < 60) return 'just now';
  if (diff < 3600) return Math.floor(diff / 60) + 'm ago';
  if (diff < 86400) return Math.floor(diff / 3600) + 'h ago';
  if (diff < 604800) return Math.floor(diff / 86400) + 'd ago';
  return new Date(iso).toLocaleDateString();
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

function setAuth(token, user) {
  state.token = token;
  state.user = user;
  if (token) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
  } else {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
  }
  renderAuthNav();
}

function renderAuthNav() {
  const nav = document.getElementById('authNav');
  if (state.user) {
    nav.innerHTML = `
      <span>signed in as <strong>@${escapeHtml(state.user.username)}</strong></span>
      <button class="btn btn-ghost btn-sm" id="logoutBtn">Sign out</button>
    `;
    document.getElementById('logoutBtn').onclick = () => {
      setAuth(null, null);
      showView('auth');
    };
  } else {
    nav.innerHTML = '';
  }
}

// ---------- view routing ----------
function showView(name) {
  ['auth', 'feed', 'profile'].forEach((v) => {
    document.getElementById(v + 'View').classList.toggle('hidden', v !== name);
  });
  document.querySelectorAll('.side-link').forEach((b) => b.classList.remove('active'));
  if (name === 'feed') {
    document.querySelector('.side-link[data-view="feed"]').classList.add('active');
    loadFeed();
  }
}

// ---------- auth ----------
document.querySelectorAll('.tab-btn').forEach((btn) => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.tab-btn').forEach((b) => b.classList.remove('active'));
    btn.classList.add('active');
    const tab = btn.dataset.tab;
    document.getElementById('loginForm').classList.toggle('hidden', tab !== 'login');
    document.getElementById('registerForm').classList.toggle('hidden', tab !== 'register');
  });
});

document.getElementById('loginForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('loginUsername').value.trim();
  const password = document.getElementById('loginPassword').value;
  const errEl = document.getElementById('loginError');
  errEl.textContent = '';
  try {
    const data = await api('/auth/login', { method: 'POST', body: { username, password } });
    setAuth(data.token, data.user);
    showToast(`Welcome back, @${data.user.username}`);
    showView('feed');
  } catch (err) {
    errEl.textContent = err.message;
  }
});

document.getElementById('registerForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('regUsername').value.trim();
  const email = document.getElementById('regEmail').value.trim();
  const password = document.getElementById('regPassword').value;
  const bio = document.getElementById('regBio').value.trim();
  const errEl = document.getElementById('registerError');
  errEl.textContent = '';
  try {
    const data = await api('/auth/register', { method: 'POST', body: { username, email, password, bio } });
    setAuth(data.token, data.user);
    showToast(`Welcome, @${data.user.username}!`);
    showView('feed');
  } catch (err) {
    errEl.textContent = err.message;
  }
});

// ---------- sidebar nav ----------
document.getElementById('feedView').addEventListener('click', (e) => {
  const link = e.target.closest('.side-link');
  if (!link) return;
  document.querySelectorAll('.side-link').forEach((b) => b.classList.remove('active'));
  link.classList.add('active');
  if (link.dataset.view === 'feed') loadFeed();
  if (link.dataset.view === 'me') openProfile(state.user.username);
});

document.getElementById('backToFeed').addEventListener('click', () => showView('feed'));

document.getElementById('findUserForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const username = document.getElementById('findUserInput').value.trim();
  const errEl = document.getElementById('findUserError');
  errEl.textContent = '';
  if (!username) return;
  try {
    await api(`/users/${encodeURIComponent(username)}`);
    document.getElementById('findUserInput').value = '';
    openProfile(username);
  } catch (err) {
    errEl.textContent = 'No user with that username';
  }
});

// ---------- mini profile card ----------
function renderMiniProfile() {
  const el = document.getElementById('miniProfile');
  const u = state.user;
  el.innerHTML = `
    <div class="avatar" style="background:${u.avatarColor}">${initials(u.username)}</div>
    <p class="mini-name">@${escapeHtml(u.username)}</p>
    <p class="mini-bio">${escapeHtml(u.bio || 'No bio yet')}</p>
    <div class="mini-stats">
      <div><b id="miniFollowers">0</b>followers</div>
      <div><b id="miniFollowing">0</b>following</div>
    </div>
  `;
  api(`/users/${encodeURIComponent(u.username)}`).then((data) => {
    document.getElementById('miniFollowers').textContent = data.user.followerCount;
    document.getElementById('miniFollowing').textContent = data.user.followingCount;
  }).catch(() => {});
}

// ---------- composer ----------
const postContentEl = document.getElementById('postContent');
postContentEl.addEventListener('input', () => {
  document.getElementById('charCount').textContent = `${500 - postContentEl.value.length} left`;
});

document.getElementById('postBtn').addEventListener('click', async () => {
  const content = postContentEl.value.trim();
  if (!content) return showToast('Write something first', true);
  try {
    await api('/posts', { method: 'POST', body: { content } });
    postContentEl.value = '';
    document.getElementById('charCount').textContent = '500 left';
    showToast('Posted');
    loadFeed();
  } catch (err) {
    showToast(err.message, true);
  }
});

// ---------- rendering posts ----------
function postCardHtml(post) {
  const liked = post.likedByViewer;
  const isMine = state.user && post.author && post.author.id === state.user.id;
  return `
    <article class="post-card" data-post-id="${post.id}">
      <div class="post-head">
        <div class="post-avatar" style="background:${post.author.avatarColor}">${initials(post.author.username)}</div>
        <span class="post-author" data-username="${escapeHtml(post.author.username)}">@${escapeHtml(post.author.username)}</span>
        <span class="post-time">${timeAgo(post.createdAt)}</span>
      </div>
      <p class="post-content">${escapeHtml(post.content)}</p>
      <div class="post-actions">
        <button class="post-action like-btn ${liked ? 'liked' : ''}" data-post-id="${post.id}" data-liked="${liked}" title="${liked ? 'Unlike' : 'Like'}">
          ${liked ? '❤️' : '🤍'} <span class="action-label">${post.likeCount} Like${post.likeCount !== 1 ? 's' : ''}</span>
        </button>
        <button class="post-action comment-btn" data-post-id="${post.id}" title="View comments">
          💬 <span class="action-label">${post.commentCount} Comment${post.commentCount !== 1 ? 's' : ''}</span>
        </button>
        ${isMine ? `<button class="post-action delete" data-post-id="${post.id}" title="Delete post">🗑️ Delete</button>` : ''}
      </div>
    </article>
  `;
}

function bindPostListEvents(container) {
  container.querySelectorAll('.post-author').forEach((el) => {
    el.addEventListener('click', () => openProfile(el.dataset.username));
  });
  container.querySelectorAll('.like-btn').forEach((btn) => {
    btn.addEventListener('click', () => toggleLike(btn));
  });
  container.querySelectorAll('.comment-btn').forEach((btn) => {
    btn.addEventListener('click', () => openComments(btn.dataset.postId));
  });
  container.querySelectorAll('.delete').forEach((btn) => {
    btn.addEventListener('click', () => deletePost(btn.dataset.postId));
  });
}

async function toggleLike(btn) {
  const postId = btn.dataset.postId;
  const liked = btn.dataset.liked === 'true';
  try {
    const data = liked
      ? await api(`/posts/${postId}/like`, { method: 'DELETE' })
      : await api(`/posts/${postId}/like`, { method: 'POST' });
    const card = document.querySelector(`.post-card[data-post-id="${postId}"]`);
    if (card) card.outerHTML = postCardHtml(data.post);
    document.querySelectorAll(`.post-card[data-post-id="${postId}"]`).forEach(bindSinglePostCard);
  } catch (err) {
    showToast(err.message, true);
  }
}

function bindSinglePostCard(card) {
  const authorEl = card.querySelector('.post-author');
  if (authorEl) authorEl.addEventListener('click', () => openProfile(authorEl.dataset.username));
  const likeBtn = card.querySelector('.like-btn');
  if (likeBtn) likeBtn.addEventListener('click', () => toggleLike(likeBtn));
  const commentBtn = card.querySelector('.comment-btn');
  if (commentBtn) commentBtn.addEventListener('click', () => openComments(commentBtn.dataset.postId));
  const deleteBtn = card.querySelector('.delete');
  if (deleteBtn) deleteBtn.addEventListener('click', () => deletePost(deleteBtn.dataset.postId));
}

async function deletePost(postId) {
  if (!confirm('Delete this post?')) return;
  try {
    await api(`/posts/${postId}`, { method: 'DELETE' });
    showToast('Post deleted');
    document.querySelectorAll(`.post-card[data-post-id="${postId}"]`).forEach((el) => el.remove());
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- feed ----------
async function loadFeed() {
  try {
    const data = await api('/posts');
    const list = document.getElementById('postList');
    const empty = document.getElementById('feedEmpty');
    if (!data.posts.length) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      list.innerHTML = data.posts.map(postCardHtml).join('');
      bindPostListEvents(list);
    }
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- profile view ----------
async function openProfile(username) {
  try {
    const [userData, postsData] = await Promise.all([
      api(`/users/${encodeURIComponent(username)}`),
      api(`/posts?username=${encodeURIComponent(username)}`),
    ]);
    renderProfileHeader(userData.user);
    const list = document.getElementById('profilePostList');
    const empty = document.getElementById('profileEmpty');
    if (!postsData.posts.length) {
      list.innerHTML = '';
      empty.classList.remove('hidden');
    } else {
      empty.classList.add('hidden');
      list.innerHTML = postsData.posts.map(postCardHtml).join('');
      bindPostListEvents(list);
    }
    showViewOnly('profile');
  } catch (err) {
    showToast(err.message, true);
  }
}

function showViewOnly(name) {
  ['auth', 'feed', 'profile'].forEach((v) => {
    document.getElementById(v + 'View').classList.toggle('hidden', v !== name);
  });
}

function renderProfileHeader(user) {
  const isMe = state.user && user.id === state.user.id;
  const el = document.getElementById('profileHeader');
  el.innerHTML = `
    <div class="avatar" style="background:${user.avatarColor}">${initials(user.username)}</div>
    <div class="profile-header-info">
      <h2>@${escapeHtml(user.username)}</h2>
      <p class="mini-bio">${escapeHtml(user.bio || 'No bio yet')}</p>
      <div class="profile-stats">
        <div><b>${user.followerCount}</b>followers</div>
        <div><b>${user.followingCount}</b>following</div>
      </div>
    </div>
    ${isMe ? '' : `<div class="follow-btn-wrap">
      <button class="btn ${user.isFollowedByViewer ? 'btn-ghost' : 'btn-primary'} btn-sm" id="followBtn" data-username="${escapeHtml(user.username)}" data-following="${user.isFollowedByViewer}">
        ${user.isFollowedByViewer ? 'Following' : 'Follow'}
      </button>
    </div>`}
  `;
  if (!isMe) {
    document.getElementById('followBtn').addEventListener('click', toggleFollow);
  }
}

async function toggleFollow(e) {
  const btn = e.target;
  const username = btn.dataset.username;
  const following = btn.dataset.following === 'true';
  try {
    const data = following
      ? await api(`/users/${encodeURIComponent(username)}/follow`, { method: 'DELETE' })
      : await api(`/users/${encodeURIComponent(username)}/follow`, { method: 'POST' });
    renderProfileHeader(data.user);
    showToast(following ? `Unfollowed @${username}` : `Following @${username}`);
  } catch (err) {
    showToast(err.message, true);
  }
}

// ---------- comments drawer ----------
const drawer = document.getElementById('commentDrawer');

async function openComments(postId) {
  state.activePostIdForComments = postId;
  drawer.classList.remove('hidden');
  document.getElementById('commentList').innerHTML = '<p class="rail-hint">Loading...</p>';
  try {
    const data = await api(`/posts/${postId}/comments`);
    renderComments(data.comments);
  } catch (err) {
    showToast(err.message, true);
  }
}

function renderComments(comments) {
  const list = document.getElementById('commentList');
  if (!comments.length) {
    list.innerHTML = '<p class="rail-hint">No comments yet. Say something.</p>';
    return;
  }
  list.innerHTML = comments.map((c) => `
    <div class="comment-item">
      <div class="post-head">
        <div class="post-avatar" style="background:${c.author.avatarColor}">${initials(c.author.username)}</div>
        <span class="post-author" data-username="${escapeHtml(c.author.username)}">@${escapeHtml(c.author.username)}</span>
        <span class="post-time">${timeAgo(c.createdAt)}</span>
      </div>
      <p>${escapeHtml(c.content)}</p>
    </div>
  `).join('');
  list.querySelectorAll('.post-author').forEach((el) => {
    el.addEventListener('click', () => {
      closeDrawer();
      openProfile(el.dataset.username);
    });
  });
}

function closeDrawer() {
  drawer.classList.add('hidden');
  state.activePostIdForComments = null;
}
document.getElementById('closeDrawer').addEventListener('click', closeDrawer);
document.getElementById('drawerBackdrop').addEventListener('click', closeDrawer);

document.getElementById('commentForm').addEventListener('submit', async (e) => {
  e.preventDefault();
  const input = document.getElementById('commentInput');
  const content = input.value.trim();
  if (!content || !state.activePostIdForComments) return;
  try {
    await api(`/posts/${state.activePostIdForComments}/comments`, { method: 'POST', body: { content } });
    input.value = '';
    const data = await api(`/posts/${state.activePostIdForComments}/comments`);
    renderComments(data.comments);
    // refresh comment count on the underlying card, wherever it's shown
    document.querySelectorAll(`.post-card[data-post-id="${state.activePostIdForComments}"] .comment-btn`).forEach((btn) => {
      btn.innerHTML = `💬 <span class="action-label">${data.comments.length} Comment${data.comments.length !== 1 ? 's' : ''}</span>`;
    });
  } catch (err) {
    showToast(err.message, true);
  }
});

// ---------- boot ----------
function boot() {
  renderAuthNav();
  if (state.user && state.token) {
    renderMiniProfile();
    showView('feed');
  } else {
    showViewOnly('auth');
  }
}
boot();
