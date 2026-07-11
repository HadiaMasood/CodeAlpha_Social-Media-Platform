/**
 * seed.js — Populate db.json with fun dummy data
 * Run: node seed.js
 */

const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, 'data', 'db.json');

async function seed() {
  console.log('🌱 Seeding database...');

  // Keep existing Hadia user, add new ones
  const existingRaw = fs.readFileSync(DB_PATH, 'utf-8');
  const existing = JSON.parse(existingRaw);
  const hadiaUser = existing.users.find(u => u.username === 'Hadia Masood');

  const password = await bcrypt.hash('demo1234', 10);

  // ── Users ───────────────────────────────────────────────
  const ali     = { id: uuidv4(), username: 'AliRaza',     email: 'ali@demo.com',     passwordHash: password, bio: '🚀 Full-stack developer | Coffee addict ☕ | Lahore',       avatarColor: '#f97316', createdAt: ts(-20) };
  const sara    = { id: uuidv4(), username: 'SaraKhan',    email: 'sara@demo.com',    passwordHash: password, bio: '🎨 UI/UX Designer | Making things pretty since 2018',       avatarColor: '#ec4899', createdAt: ts(-18) };
  const zaid    = { id: uuidv4(), username: 'ZaidTech',    email: 'zaid@demo.com',    passwordHash: password, bio: '💻 CS Student @ FAST | Building stuff that breaks 😅',       avatarColor: '#3b82f6', createdAt: ts(-15) };
  const maryam  = { id: uuidv4(), username: 'MaryamBee',   email: 'maryam@demo.com',  passwordHash: password, bio: '📚 Book lover | Tea > Coffee | Sometimes writes code',      avatarColor: '#a855f7', createdAt: ts(-12) };
  const hamza   = { id: uuidv4(), username: 'HamzaCodes',  email: 'hamza@demo.com',   passwordHash: password, bio: '⚡ React & Node | Freelancer | Karachi 🌊',                 avatarColor: '#22c55e', createdAt: ts(-10) };
  const nida    = { id: uuidv4(), username: 'NidaSpeaks',  email: 'nida@demo.com',    passwordHash: password, bio: '🎤 Content creator | Tech talks | She/Her',                avatarColor: '#f43f5e', createdAt: ts(-8)  };
  const omar    = { id: uuidv4(), username: 'OmarDev',     email: 'omar@demo.com',    passwordHash: password, bio: '🔥 Backend wizard | Django + FastAPI | Sleep deprived 😴',  avatarColor: '#0ea5e9', createdAt: ts(-6)  };
  const fatima  = { id: uuidv4(), username: 'FatimaF',     email: 'fatima@demo.com',  passwordHash: password, bio: '🌸 Data Science student | Python lover | Islamabad',        avatarColor: '#d946ef', createdAt: ts(-4)  };

  const dummyUsers = [ali, sara, zaid, maryam, hamza, nida, omar, fatima];
  const hadia = hadiaUser || { id: uuidv4(), username: 'Hadia Masood', email: 'hadiamasood58@gmail.com', passwordHash: password, bio: '✨ Just joined Dispatch!', avatarColor: '#8095d4', createdAt: ts(-22) };

  const allUsers = [hadia, ...dummyUsers];

  // ── Posts ───────────────────────────────────────────────
  const posts = [
    post(ali,    ts(-19, -50), `Just deployed my first full-stack app at 3am 🎉\n\nBuilt with React + Node.js + MongoDB. Sleep is overrated anyway 😴\n\n#coding #developer #fullstack`),
    post(sara,   ts(-18, -40), `Hot take: 90% of bad UX is just bad empathy.\n\nIf you haven't done user interviews, you haven't done design. Period. 🎨`),
    post(zaid,   ts(-17, -30), `FAST NU ka assignment due kal hai aur main yahan social media pe hun 🙃\n\nAnyway here's a meme about merge sort 👇`),
    post(maryam, ts(-16, -20), "Just finished \"Atomic Habits\" for the 3rd time. Each time I find something new.\n\n\"You don't rise to the level of your goals, you fall to the level of your systems.\" 📚\n\nHighly recommend."),
    post(hamza,  ts(-15, -45), "Freelancing tip no one tells you:\n\n→ Your first 5 clients will be nightmares\n→ Your next 5 will be okay\n→ After 10, you start choosing\n\nStick through the beginning. It gets better. 💪"),
    post(ali,    ts(-14, -10), "Me: I'll just fix this one bug\n*2 hours later*\nMe: why is the entire authentication broken 😭"),
    post(nida,   ts(-13, -35), "Your LinkedIn post got 5 likes? Congratulations!\nYour tweet got 2 retweets? Amazing!\nYour code compiled? PHENOMENAL!\n\nWe celebrate every win here 🎊"),
    post(sara,   ts(-12, -25), "If your app isn't accessible, it's broken.\n\nAdd alt text. Use proper contrast. Support keyboard nav.\n\nAccessibility is not a feature, it's a requirement. 🌍"),
    post(omar,   ts(-11, -15), "Django REST Framework be like:\n\n```\nHTTP 200 OK\n{\n  \"detail\": \"Not found.\"\n}\n```\n\nBrilliant. Absolutely brilliant. 🙃"),
    post(fatima, ts(-10, -50), "Day 30 of learning Machine Learning:\n\n✅ Read the theory\n✅ Understood gradient descent\n✅ Built a model that predicts... nothing useful\n\nProgress! 🤖📊"),
    post(hadia,  ts(-9,  -20), "Hello everyone! Just joined Dispatch 👋\n\nLooking forward to connecting with developers and creators here!\n\nWhat's everyone working on? 🚀"),
    post(maryam, ts(-8,  -30), "Books that changed how I think:\n\n1. Thinking Fast & Slow — Kahneman\n2. The Design of Everyday Things — Norman\n3. Atomic Habits — Clear\n4. Deep Work — Newport\n\nAny other recs? 📖"),
    post(zaid,   ts(-7,  -20), "Bhai honestly CS degree mein jo nahi sikhaya:\n\n❌ Git properly\n❌ How to Google effectively\n❌ Reading documentation\n❌ Imposter syndrome is normal\n\nYe sab self-seekha 😅"),
    post(hamza,  ts(-6,  -40), "Client: \"Can you make it pop more?\"\nMe: *adds shadow and gradient*\nClient: \"Yes exactly that!\"\n\nThe secret to freelancing revealed 🎨✨"),
    post(nida,   ts(-5,  -15), `Reminder that it's okay to:\n\n→ Take breaks\n→ Not know everything\n→ Ask for help\n→ Start over\n→ Go slow\n\nYou're doing better than you think. 💙`),
    post(ali,    ts(-4,  -35), `Best VS Code extensions for web devs:\n\n1. Prettier — auto format\n2. GitLens — blame history\n3. Thunder Client — API testing\n4. Error Lens — inline errors\n\nWhat's in your setup? 👇`),
    post(omar,   ts(-3,  -25), `SQL JOIN explained with chai:\n\nINNER JOIN = you & friend both want chai ☕\nLEFT JOIN = you want chai, friend maybe\nRIGHT JOIN = friend definitely, you maybe\nFULL OUTER JOIN = everybody gets chai 🍵`),
    post(fatima, ts(-2,  -10), `Hot take: Python is the best language for beginners AND experts.\n\nChange my mind. 🐍`),
    post(sara,   ts(-1,  -20), `Design portfolio advice:\n\n✅ Show your process, not just the final result\n✅ 3 great case studies > 10 mediocre ones\n✅ Write about your decisions\n✅ Include metrics if you have them\n\nYour thinking matters more than your Figma skills 💡`),
    post(zaid,   ts(-0.5, -5), `yaar 4 bajay ho gaye hain aur mera code chal raha hai\n\nIS THIS WHAT HAPPINESS FEELS LIKE 😭🎉`),
  ];

  // ── Likes ───────────────────────────────────────────────
  const likes = [];
  function addLike(userId, postId) {
    likes.push({ postId, userId, createdAt: new Date().toISOString() });
  }

  // Post 0 - Ali's deploy post
  addLike(sara.id,   posts[0].id); addLike(zaid.id,   posts[0].id); addLike(hamza.id,  posts[0].id);
  addLike(nida.id,   posts[0].id); addLike(omar.id,   posts[0].id); addLike(hadia.id,  posts[0].id);
  // Post 1 - Sara's UX post
  addLike(ali.id,    posts[1].id); addLike(maryam.id, posts[1].id); addLike(nida.id,   posts[1].id);
  addLike(fatima.id, posts[1].id); addLike(hadia.id,  posts[1].id);
  // Post 2 - Zaid's assignment post
  addLike(ali.id,    posts[2].id); addLike(hamza.id,  posts[2].id); addLike(omar.id,   posts[2].id);
  addLike(fatima.id, posts[2].id); addLike(hadia.id,  posts[2].id); addLike(maryam.id, posts[2].id);
  // Post 3 - Maryam's book post
  addLike(sara.id,   posts[3].id); addLike(nida.id,   posts[3].id); addLike(fatima.id, posts[3].id);
  addLike(hadia.id,  posts[3].id); addLike(ali.id,    posts[3].id);
  // Post 4 - Hamza's freelancing post
  addLike(ali.id,    posts[4].id); addLike(zaid.id,   posts[4].id); addLike(omar.id,   posts[4].id);
  addLike(nida.id,   posts[4].id); addLike(hadia.id,  posts[4].id);
  // Post 5 - Ali's bug post
  addLike(sara.id,   posts[5].id); addLike(zaid.id,   posts[5].id); addLike(hamza.id,  posts[5].id);
  addLike(maryam.id, posts[5].id); addLike(nida.id,   posts[5].id); addLike(omar.id,   posts[5].id);
  addLike(fatima.id, posts[5].id); addLike(hadia.id,  posts[5].id);
  // Post 6 - Nida's motivation post
  addLike(ali.id,    posts[6].id); addLike(maryam.id, posts[6].id); addLike(hadia.id,  posts[6].id);
  addLike(fatima.id, posts[6].id); addLike(sara.id,   posts[6].id);
  // Post 7 - Sara's accessibility post
  addLike(ali.id,    posts[7].id); addLike(hamza.id,  posts[7].id); addLike(omar.id,   posts[7].id);
  // Post 8 - Omar's Django post
  addLike(ali.id,    posts[8].id); addLike(zaid.id,   posts[8].id); addLike(hamza.id,  posts[8].id);
  addLike(fatima.id, posts[8].id); addLike(hadia.id,  posts[8].id);
  // Post 9 - Fatima's ML post
  addLike(ali.id,    posts[9].id); addLike(sara.id,   posts[9].id); addLike(zaid.id,   posts[9].id);
  addLike(hamza.id,  posts[9].id); addLike(omar.id,   posts[9].id);
  // Post 10 - Hadia's hello post
  addLike(ali.id,    posts[10].id); addLike(sara.id,  posts[10].id); addLike(zaid.id,  posts[10].id);
  addLike(hamza.id,  posts[10].id); addLike(nida.id,  posts[10].id); addLike(omar.id,  posts[10].id);
  addLike(fatima.id, posts[10].id); addLike(maryam.id,posts[10].id);
  // Others
  addLike(hadia.id, posts[11].id); addLike(ali.id, posts[11].id); addLike(nida.id, posts[11].id);
  addLike(sara.id, posts[12].id); addLike(hadia.id, posts[12].id); addLike(hamza.id, posts[12].id);
  addLike(zaid.id, posts[13].id); addLike(hadia.id, posts[13].id); addLike(fatima.id, posts[13].id);
  addLike(ali.id, posts[14].id); addLike(sara.id, posts[14].id); addLike(hadia.id, posts[14].id); addLike(maryam.id, posts[14].id);
  addLike(sara.id, posts[15].id); addLike(zaid.id, posts[15].id); addLike(hamza.id, posts[15].id); addLike(hadia.id, posts[15].id);
  addLike(ali.id, posts[16].id); addLike(zaid.id, posts[16].id); addLike(hadia.id, posts[16].id); addLike(fatima.id, posts[16].id);
  addLike(sara.id, posts[17].id); addLike(ali.id, posts[17].id); addLike(hadia.id, posts[17].id);
  addLike(ali.id, posts[18].id); addLike(hadia.id, posts[18].id); addLike(zaid.id, posts[18].id);
  addLike(ali.id, posts[19].id); addLike(sara.id, posts[19].id); addLike(hamza.id, posts[19].id); addLike(hadia.id, posts[19].id);

  // ── Comments ─────────────────────────────────────────────
  const comments = [
    // On Ali's 3am deploy post
    comment(sara.id,   posts[0].id, ts(-19,-49), "Congratulations!! What stack did you use? 🎉"),
    comment(hamza.id,  posts[0].id, ts(-19,-48), "3am deploy is a rite of passage lmao 😂"),
    comment(zaid.id,   posts[0].id, ts(-19,-47), "bhai link share karo dekhte hain!"),
    comment(ali.id,    posts[0].id, ts(-19,-46), "@SaraKhan React + Node + MongoDB! Will share once I fix the auth bug 😅"),
    // On Sara's UX post
    comment(ali.id,    posts[1].id, ts(-18,-39), "100% agree. Too many devs skip user research entirely."),
    comment(nida.id,   posts[1].id, ts(-18,-38), "Pinning this. Sending to my entire team 📌"),
    comment(maryam.id, posts[1].id, ts(-18,-37), "Book rec: 'Don't Make Me Think' by Steve Krug. Perfect for this topic 📖"),
    // On Zaid's FAST post
    comment(hamza.id,  posts[2].id, ts(-17,-29), "hahaha been there bro 😭😭"),
    comment(ali.id,    posts[2].id, ts(-17,-28), "Dude same. OOP assignment due kal aur main yahan hun 💀"),
    comment(maryam.id, posts[2].id, ts(-17,-27), "Assignment kal tak submit nahi karoge to kya hoga? 😅"),
    comment(zaid.id,   posts[2].id, ts(-17,-26), "@MaryamBee fail hone ka experience milega 🙃"),
    // On Hamza's freelancing post
    comment(ali.id,    posts[4].id, ts(-15,-44), "This is exactly what nobody told me when I started. 🙌"),
    comment(nida.id,   posts[4].id, ts(-15,-43), "How long did it take you to get to client 10?"),
    comment(hamza.id,  posts[4].id, ts(-15,-42), "@NidaSpeaks About 8 months of consistent effort. Fiverr + LinkedIn both"),
    // On Ali's bug post
    comment(sara.id,   posts[5].id, ts(-14,-9),  "The classic developer experience 😂"),
    comment(zaid.id,   posts[5].id, ts(-14,-8),  "literally every day bhai"),
    comment(omar.id,   posts[5].id, ts(-14,-7),  "And then you realize you just needed to restart the server 🤦"),
    comment(ali.id,    posts[5].id, ts(-14,-6),  "@OmarDev IT WAS THE SERVER. HOW DID YOU KNOW 😭😭"),
    // On Hadia's hello post
    comment(ali.id,    posts[10].id, ts(-9,-19), "Welcome to Dispatch, Hadia! 👋 Great to have you here!"),
    comment(sara.id,   posts[10].id, ts(-9,-18), "Welcome! What do you work on? 🌸"),
    comment(nida.id,   posts[10].id, ts(-9,-17), "Yay! Follow me back 😊"),
    comment(hadia.id,  posts[10].id, ts(-9,-16), "Thank you everyone! So nice 🥹 @OmarDev @AliRaza following you both!"),
    // On Omar's SQL/chai post
    comment(ali.id,    posts[16].id, ts(-3,-24), "FINALLY an explanation that makes sense 😂☕"),
    comment(zaid.id,   posts[16].id, ts(-3,-23), "Bhai ye concept mujhe 3 saal mein nahi aaya, chai ne aaj samjha diya 🍵"),
    comment(fatima.id, posts[16].id, ts(-3,-22), "Using this in my next SQL lecture, hope you don't mind 😄"),
    comment(omar.id,   posts[16].id, ts(-3,-21), "@FatimaF Please do! Credit appreciated 😄"),
    // On Zaid's 4am post
    comment(ali.id,    posts[19].id, ts(-0.5,-4),  "4am victory is the sweetest victory 🏆"),
    comment(hamza.id,  posts[19].id, ts(-0.5,-3),  "Don't forget to push to git!! 😂"),
    comment(zaid.id,   posts[19].id, ts(-0.5,-2),  "@HamzaCodes MATLAB PUSH KARNA THA 😱😱😱"),
  ];

  // ── Follows ──────────────────────────────────────────────
  const follows = [
    fol(ali.id,    sara.id),   fol(ali.id,    hamza.id),  fol(ali.id,    zaid.id),
    fol(ali.id,    nida.id),   fol(ali.id,    omar.id),   fol(ali.id,    hadia.id),
    fol(sara.id,   ali.id),    fol(sara.id,   maryam.id), fol(sara.id,   nida.id),
    fol(sara.id,   fatima.id), fol(sara.id,   hadia.id),
    fol(zaid.id,   ali.id),    fol(zaid.id,   hamza.id),  fol(zaid.id,   omar.id),
    fol(maryam.id, sara.id),   fol(maryam.id, nida.id),   fol(maryam.id, fatima.id),
    fol(hamza.id,  ali.id),    fol(hamza.id,  zaid.id),   fol(hamza.id,  omar.id),
    fol(nida.id,   sara.id),   fol(nida.id,   maryam.id), fol(nida.id,   hadia.id),
    fol(omar.id,   ali.id),    fol(omar.id,   hamza.id),  fol(omar.id,   fatima.id),
    fol(fatima.id, ali.id),    fol(fatima.id, sara.id),   fol(fatima.id, omar.id),
    fol(hadia.id,  ali.id),    fol(hadia.id,  sara.id),   fol(hadia.id,  nida.id),
  ];

  const db = { users: allUsers, posts, comments, follows, likes };
  fs.writeFileSync(DB_PATH, JSON.stringify(db, null, 2));

  console.log(`✅ Done!`);
  console.log(`   👤 Users  : ${allUsers.length}`);
  console.log(`   📝 Posts  : ${posts.length}`);
  console.log(`   💬 Comments: ${comments.length}`);
  console.log(`   ❤️  Likes  : ${likes.length}`);
  console.log(`   👥 Follows : ${follows.length}`);
  console.log(`\n🔑 All dummy users password: demo1234`);
  console.log(`   (Hadia's password is unchanged)`);
}

// ── Helpers ──────────────────────────────────────────────────────────────────
function ts(hoursAgo, minutesAgo = 0) {
  const d = new Date();
  d.setHours(d.getHours() + hoursAgo);
  d.setMinutes(d.getMinutes() + minutesAgo);
  return d.toISOString();
}
function post(user, createdAt, content) {
  return { id: uuidv4(), authorId: user.id, content, createdAt };
}
function comment(authorId, postId, createdAt, content) {
  return { id: uuidv4(), postId, authorId, content, createdAt };
}
function fol(followerId, followingId) {
  return { followerId, followingId, createdAt: new Date().toISOString() };
}

seed().catch(console.error);
