/**
 * CampusX - Main Application Logic
 * Supports Firebase (if configured) or LocalStorage fallback (Dummy mode)
 */

// Replace these with your Firebase config step-by-step
const firebaseConfig = {
  apiKey: "AIzaSyDwh7Iv9n2g8Oo0xkX3eD9QZ3PAEFOqJtI",
  authDomain: "campusx-34e67.firebaseapp.com",
  projectId: "campusx-34e67",
  storageBucket: "campusx-34e67.firebasestorage.app",
  messagingSenderId: "757827635220",
  appId: "1:757827635220:web:d0626200b99fa7b05d3f01",
  measurementId: "G-9JFBXEF6P6"
};

let db = null;
let auth = null;
let isFirebaseActive = false;
let currentUser = null;

// ==========================================
// 1. INITIALIZATION & FALLBACK LOGIC
// ==========================================
try {
    if (firebaseConfig.apiKey !== "YOUR_API_KEY") {
        firebase.initializeApp(firebaseConfig);
        db = firebase.firestore();
        auth = firebase.auth();
        isFirebaseActive = true;
        console.log("🔥 Firebase initialized successfully.");
    } else {
        console.warn("⚠️ Firebase not configured. Using LocalStorage Fallback MVP Mode.");
        initDummyData();
    }
} catch (error) {
    console.error("Firebase init error:", error);
    console.warn("⚠️ Falling back to LocalStorage MVP Mode.");
    initDummyData();
}

// Dummy Database Setup
function initDummyData() {
    if (!localStorage.getItem('cx_users')) localStorage.setItem('cx_users', JSON.stringify([]));
    if (!localStorage.getItem('cx_clubs')) localStorage.setItem('cx_clubs', JSON.stringify([
        { id: 'club1', name: 'Tech Innovators', desc: 'Coding and Hardware projects' },
        { id: 'club2', name: 'Cultural Committee', desc: 'Organizing fests and cultural activities' }
    ]));
    if (!localStorage.getItem('cx_events')) localStorage.setItem('cx_events', JSON.stringify([
        { id: 'ev1', clubId: 'club1', title: 'Hackathon 2026', date: new Date(Date.now() + 86400000).toISOString(), max: 100, desc: '24-hour coding challenge!', fee: 0, credits: 1 },
        { id: 'ev2', clubId: 'club2', title: 'Spring Fest', date: new Date(Date.now() + 172800000).toISOString(), max: 500, desc: 'Annual cultural festival.', fee: 150, credits: 2 }
    ]));
    if (!localStorage.getItem('cx_registrations')) localStorage.setItem('cx_registrations', JSON.stringify([]));
    if (!localStorage.getItem('cx_attendance')) localStorage.setItem('cx_attendance', JSON.stringify([]));
}

// Simulate DB Calls
const AppDB = {
    async getClubs() {
        if (isFirebaseActive) {
            const snap = await db.collection('clubs').get();
            return snap.docs.map(d => ({id: d.id, ...d.data()}));
        }
        return JSON.parse(localStorage.getItem('cx_clubs'));
    },
    async addClub(club) {
        if (isFirebaseActive) {
            await db.collection('clubs').add(club);
            return;
        }
        const clubs = await this.getClubs();
        club.id = 'club_' + Date.now();
        clubs.push(club);
        localStorage.setItem('cx_clubs', JSON.stringify(clubs));
    },
    async getEvents() {
        if (isFirebaseActive) {
            const snap = await db.collection('events').orderBy('date').get();
            return snap.docs.map(d => ({id: d.id, ...d.data()}));
        }
        return JSON.parse(localStorage.getItem('cx_events'));
    },
    async addEvent(event) {
        if (isFirebaseActive) {
            await db.collection('events').add(event);
            return;
        }
        const events = await this.getEvents();
        event.id = 'ev_' + Date.now();
        events.push(event);
        localStorage.setItem('cx_events', JSON.stringify(events));
    },
    async registerForEvent(eventId, details) {
        if (isFirebaseActive) {
            await db.collection('registrations').add({ eventId, userId: currentUser.uid, ...details });
            return;
        }
        const regs = JSON.parse(localStorage.getItem('cx_registrations'));
        if (!regs.find(r => r.eventId === eventId && r.userId === currentUser.uid)) {
            regs.push({ eventId, userId: currentUser.uid, ...details });
            localStorage.setItem('cx_registrations', JSON.stringify(regs));
        }
    },
    async getRegistrations(userId = null) {
        if (isFirebaseActive) {
            let query = db.collection('registrations');
            if (userId) query = query.where('userId', '==', userId);
            const snap = await query.get();
            return snap.docs.map(d => ({id: d.id, ...d.data()}));
        }
        const regs = JSON.parse(localStorage.getItem('cx_registrations'));
        return userId ? regs.filter(r => r.userId === userId) : regs;
    },
    async markAttendance(eventId, userId) {
        if (isFirebaseActive) {
            const snap = await db.collection('attendance').where('eventId','==',eventId).where('userId','==',userId).get();
            if(!snap.empty) throw new Error("Already marked attendance!");
            await db.collection('attendance').add({ eventId, userId, time: new Date().toISOString() });
            return;
        }
        const att = JSON.parse(localStorage.getItem('cx_attendance'));
        if (att.find(a => a.eventId === eventId && a.userId === userId)) throw new Error("Already marked attendance!");
        att.push({ eventId, userId, time: new Date().toISOString() });
        localStorage.setItem('cx_attendance', JSON.stringify(att));
    },
    async getAttendance(eventId = null) {
        if(isFirebaseActive) {
            let query = db.collection('attendance');
            if(eventId) query = query.where('eventId', '==', eventId);
            const snap = await query.get();
            return snap.docs.map(d => ({id:d.id, ...d.data()}));
        }
        const att = JSON.parse(localStorage.getItem('cx_attendance'));
        return eventId ? att.filter(a => a.eventId === eventId) : att;
    },
    async getUserDetails(uid) {
        if (isFirebaseActive) {
            const doc = await db.collection('users').doc(uid).get();
            return doc.data();
        }
        const users = JSON.parse(localStorage.getItem('cx_users'));
        return users.find(u => u.uid === uid);
    }
};

// ==========================================
// 2. UTILS & EMAILJS SETTINGS
// ==========================================
const emailjsConfig = {
    serviceID: "service_ifzrjxk",
    templateID: "template_7lmd0rj",
    publicKey: "k8jowdAjK8yJCTLc-" 
};

if(typeof emailjs !== 'undefined' && emailjsConfig.publicKey !== "YOUR_PUBLIC_KEY") {
    emailjs.init(emailjsConfig.publicKey);
}

function sendEmailNotification(type, userEmail, userName) {
    if(emailjsConfig.serviceID === "YOUR_SERVICE_ID") {
        console.warn(`EmailJS not configured. Skipping ${type} email to ${userEmail}.`);
        return; 
    }
    
    emailjs.send(emailjsConfig.serviceID, emailjsConfig.templateID, {
        to_email: userEmail,
        to_name: userName,
        action_type: type // Will replace {{action_type}} in your email template
    }).then(
        () => console.log(`${type} email notification sent successfully to ${userEmail}!`),
        (err) => console.error(`Failed to send ${type} email:`, err)
    );
}

// ==========================================
// UI HELPERS
// ==========================================
const Toast = {
    show(message, type = 'success') {
        const t = document.getElementById('toast');
        if(!t) return;
        t.innerText = message;
        t.className = `toast show ${type}`;
        setTimeout(() => { t.className = 'toast hidden'; }, 3000);
    }
};

const formatDate = (isoString) => {
    return new Date(isoString).toLocaleString('en-US', {
        month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit'
    });
};

// ==========================================
// 3. AUTHENTICATION ROUTING
// ==========================================
const checkAuth = async () => {
    const isDashboard = window.location.pathname.includes('dashboard');
    
    // Abstract auth check
    const resolveUser = async (userObj) => {
        if (userObj) {
            const details = await AppDB.getUserDetails(userObj.uid);
            if (!details) return; // Wait for creation
            currentUser = { ...userObj, ...details };
            localStorage.setItem('cx_active_user', JSON.stringify(currentUser));
            if (!isDashboard) window.location.href = 'dashboard.html';
            else initDashboard();
        } else {
            localStorage.removeItem('cx_active_user');
            if (isDashboard) window.location.href = 'index.html';
        }
    };

    if (isFirebaseActive) {
        auth.onAuthStateChanged(user => resolveUser(user));
    } else {
        const stored = localStorage.getItem('cx_active_user');
        if (stored) {
            const parsed = JSON.parse(stored);
            await resolveUser(parsed);
        } else {
            await resolveUser(null);
        }
    }
};

// Initial run
window.addEventListener('DOMContentLoaded', checkAuth);

// ==========================================
// 4. INDEX.HTML - LOGIN & SIGNUP EVENTS
// ==========================================
if (document.getElementById('login-form')) {
    const showSignup = document.getElementById('show-signup');
    const showLogin = document.getElementById('show-login');
    const lForm = document.getElementById('login-form-container');
    const sForm = document.getElementById('signup-form-container');

    showSignup.onclick = (e) => { e.preventDefault(); lForm.classList.add('hidden'); sForm.classList.remove('hidden'); };
    showLogin.onclick = (e) => { e.preventDefault(); sForm.classList.add('hidden'); lForm.classList.remove('hidden'); };

    // Signup form
    document.getElementById('signup-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('signup-email').value;
        const pass = document.getElementById('signup-password').value;
        const name = document.getElementById('signup-name').value;
        const role = document.getElementById('signup-role').value;

        try {
            if (isFirebaseActive) {
                const cred = await auth.createUserWithEmailAndPassword(email, pass);
                await db.collection('users').doc(cred.user.uid).set({ name, role, email });
                sessionStorage.setItem('pendingToast', 'Account created successfully! Welcome to CampusX.');
                sessionStorage.setItem('sendSignupEmail', 'true');
            } else {
                const users = JSON.parse(localStorage.getItem('cx_users'));
                if (users.find(u => u.email === email)) throw new Error("Email already registered in LocalStorage!");
                const uid = 'user_' + Date.now();
                users.push({ uid, email, name, role, pass }); // Warning: Storing pass in plaintext ONLY for local MVP
                localStorage.setItem('cx_users', JSON.stringify(users));
                localStorage.setItem('cx_active_user', JSON.stringify({ uid, email, name, role }));
                sessionStorage.setItem('pendingToast', 'Account created successfully! Welcome to CampusX.');
                window.location.href = 'dashboard.html';
            }
        } catch (err) { Toast.show(err.message, 'error'); }
    });

    // Login form
    document.getElementById('login-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const email = document.getElementById('login-email').value;
        const pass = document.getElementById('login-password').value;

        try {
            if (isFirebaseActive) {
                await auth.signInWithEmailAndPassword(email, pass);
                
                sessionStorage.setItem('sendLoginEmail', 'true');
                sessionStorage.setItem('pendingToast', 'Successfully logged in!');
            } else {
                const users = JSON.parse(localStorage.getItem('cx_users'));
                const matched = users.find(u => u.email === email && u.pass === pass);
                if (!matched) throw new Error("Invalid credentials!");
                localStorage.setItem('cx_active_user', JSON.stringify(matched));
                sessionStorage.setItem('pendingToast', 'Successfully logged in!');
                window.location.href = 'dashboard.html';
            }
        } catch (err) { Toast.show(err.message, 'error'); }
    });
}

// ==========================================
// 5. DASHBOARD.HTML - MAIN LOGIC
// ==========================================
async function initDashboard() {
    if(!currentUser) return;
    
    // Check for pending notifications
    const pToast = sessionStorage.getItem('pendingToast');
    if (pToast) {
        Toast.show(pToast, 'success');
        sessionStorage.removeItem('pendingToast');
    }

    // Trigger EmailJS pending notifications
    if (sessionStorage.getItem('sendSignupEmail')) {
        sendEmailNotification('Sign Up', currentUser.email, currentUser.name);
        sessionStorage.removeItem('sendSignupEmail');
    }
    if (sessionStorage.getItem('sendLoginEmail')) {
        sendEmailNotification('Login', currentUser.email, currentUser.name);
        sessionStorage.removeItem('sendLoginEmail');
    }

    // UI Setup
    document.getElementById('user-name').innerText = currentUser.name;
    document.getElementById('user-initial').innerText = currentUser.name.charAt(0).toUpperCase();
    
    const roleBadge = document.getElementById('role-badge');
    roleBadge.innerText = currentUser.role === 'admin' ? "👑 Administrator" : "🎓 Student";
    
    // Show correct sidebar links
    document.getElementById(`${currentUser.role}-links`).classList.remove('hidden');
    
    // Navigation logic
    const links = document.querySelectorAll('.nav-link');
    links.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const target = link.getAttribute('data-target');
            if(!target || !document.getElementById(target)) return;
            
            // UI active states
            document.querySelectorAll('.nav-link').forEach(l => l.classList.remove('active'));
            link.classList.add('active');
            
            // Section toggling
            document.querySelectorAll('.section-content').forEach(s => s.classList.add('hidden'));
            document.getElementById(target).classList.remove('hidden');
            
            if(window.innerWidth <= 900) {
                document.getElementById('sidebar').classList.remove('active');
            }
        });
    });

    // Logout
    document.getElementById('logout-btn').addEventListener('click', () => {
        if(isFirebaseActive) auth.signOut();
        else {
            localStorage.removeItem('cx_active_user');
            window.location.href = 'index.html';
        }
    });

    // Mobile Menu
    document.getElementById('menu-toggle')?.addEventListener('click', () => {
        document.getElementById('sidebar').classList.toggle('active');
    });

    // Initialize specific roles
    if(currentUser.role === 'admin') {
        document.getElementById('admin-dash').classList.remove('hidden');
        await loadAdminDashboard();
        setupAdminModals();
    } else {
        document.getElementById('student-dash').classList.remove('hidden');
        await loadStudentDashboard();
        setupStudentFeatures();
    }
}

// --- ADMIN FUNCTIONS ---
async function loadAdminDashboard() {
    const clubs = await AppDB.getClubs();
    const events = await AppDB.getEvents();
    const regs = await AppDB.getRegistrations();
    
    // Stats
    document.getElementById('stat-total-clubs').innerText = clubs.length;
    document.getElementById('stat-total-events').innerText = events.length;
    document.getElementById('stat-total-attendance').innerText = regs.length;

    // Leaderboard logic
    const clubEventCount = {};
    events.forEach(e => { clubEventCount[e.clubId] = (clubEventCount[e.clubId] || 0) + 1; });
    
    const sortedClubs = clubs.map(c => ({
        ...c, count: clubEventCount[c.id] || 0
    })).sort((a,b) => b.count - a.count).slice(0, 5);

    const leaderHTML = sortedClubs.map((c, i) => `
        <div class="leaderboard-item">
            <div style="display:flex; align-items:center;">
                <div class="rank rank-${i+1}">${i+1}</div>
                <div><strong>${c.name}</strong></div>
            </div>
            <div class="club-score">${c.count} Events</div>
        </div>
    `).join('') || '<div class="empty-state"><p>No clubs active yet.</p></div>';
    
    document.getElementById('club-leaderboard').innerHTML = leaderHTML;

    // Load lists
    renderAdminClubs(clubs);
    renderAdminEvents(events, clubs, regs);
    
    // Setup Attendance dropdown
    const filter = document.getElementById('attendance-event-filter');
    filter.innerHTML = '<option value="">Select Event...</option>' + events.map(e => `<option value="${e.id}">${e.title}</option>`).join('');
    
    filter.onchange = async (e) => {
        if(!e.target.value) return;
        const atts = await AppDB.getAttendance(e.target.value);
        // Simple mock render
        const attHTML = atts.length === 0 ? '<p>No attendance recorded yet.</p>' : 
            atts.map(a => `<div style="padding:10px; border-bottom:1px solid #ddd;">User ID: ${a.userId} - Attended at: ${formatDate(a.time)}</div>`).join('');
        document.getElementById('attendance-list').innerHTML = attHTML;
    };
}

function renderAdminClubs(clubs) {
    const html = clubs.map(c => `
        <div style="padding: 15px; border-bottom: 1px solid var(--border); display:flex; justify-content:space-between;">
            <div><strong>${c.name}</strong><p style="font-size:0.85rem;color:var(--text-secondary);">${c.desc}</p></div>
        </div>
    `).join('') || '<p>No clubs found.</p>';
    document.getElementById('clubs-list').innerHTML = html;
}

function renderAdminEvents(events, clubs, regs) {
    const html = events.map(e => {
        const club = clubs.find(c => c.id === e.clubId);
        const regCount = regs.filter(r => r.eventId === e.id).length;
        return `
        <div class="event-card">
            <div class="event-banner">
                <div class="event-date-badge"><span>${new Date(e.date).getDate()}</span>${new Date(e.date).toLocaleString('default', { month: 'short' })}</div>
            </div>
            <div class="event-details">
                <div class="event-club">${club ? club.name : 'Unknown Club'}</div>
                <h3 class="event-title">${e.title}</h3>
                <div class="event-meta">
                    <div><i class="fa-solid fa-clock"></i> ${formatDate(e.date)}</div>
                </div>
                <div class="slots-info" style="margin-top:10px;">${regCount} / ${e.max} Registered</div>
            </div>
            <div class="event-footer">
                <button class="btn-primary btn-sm show-qr-btn" data-id="${e.id}" data-title="${e.title}"><i class="fa-solid fa-qrcode"></i> Show QR</button>
            </div>
        </div>
    `}).join('') || '<p>No events found.</p>';
    document.getElementById('admin-events-list').innerHTML = html;

    // Attach QR Listeners
    document.querySelectorAll('.show-qr-btn').forEach(btn => {
        btn.onclick = () => {
            const id = btn.getAttribute('data-id');
            const title = btn.getAttribute('data-title');
            document.getElementById('qr-event-title').innerText = title;
            document.getElementById('qr-event-id').innerText = id;
            
            const container = document.getElementById('qr-container');
            container.innerHTML = '';
            new QRCode(container, {
                text: JSON.stringify({ eventId: id, action: 'attendance', timestamp: Date.now() }),
                width: 200,
                height: 200
            });
            document.getElementById('modal-qr').classList.add('active');
        };
    });
}

function setupAdminModals() {
    // Close handles
    document.querySelectorAll('.close-modal').forEach(btn => {
        btn.onclick = (e) => { e.target.closest('.modal').classList.remove('active'); };
    });

    // Create Club
    document.getElementById('btn-create-club').onclick = () => document.getElementById('modal-club').classList.add('active');
    document.getElementById('form-club').onsubmit = async (e) => {
        e.preventDefault();
        await AppDB.addClub({
            name: document.getElementById('club-name').value,
            desc: document.getElementById('club-desc').value
        });
        document.getElementById('modal-club').classList.remove('active');
        Toast.show("Club created!");
        loadAdminDashboard();
    };

    // Create Event
    document.getElementById('btn-create-event').onclick = async () => {
        const clubs = await AppDB.getClubs();
        document.getElementById('event-club').innerHTML = clubs.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
        document.getElementById('modal-event').classList.add('active');
    };
    document.getElementById('form-event').onsubmit = async (e) => {
        e.preventDefault();
        await AppDB.addEvent({
            title: document.getElementById('event-title').value,
            clubId: document.getElementById('event-club').value,
            date: new Date(document.getElementById('event-date').value).toISOString(),
            max: parseInt(document.getElementById('event-max').value),
            desc: document.getElementById('event-desc').value,
            fee: Number(document.getElementById('event-fee').value) || 0,
            credits: Number(document.getElementById('event-credits').value) || 0
        });
        document.getElementById('modal-event').classList.remove('active');
        Toast.show("Event created!");
        loadAdminDashboard();
    };
}


// --- STUDENT FUNCTIONS ---
async function loadStudentDashboard() {
    const events = await AppDB.getEvents();
    const clubs = await AppDB.getClubs();
    const myRegs = await AppDB.getRegistrations(currentUser.uid);
    const myAtts = await AppDB.getAttendance(); // Simplified filter in real impl

    const regEventIds = myRegs.map(r => r.eventId);
    const myEventsObj = events.filter(e => regEventIds.includes(e.id));
    
    // Credits calculation
    const myAttendedEvents = myAtts.filter(a => a.userId === currentUser.uid);
    const score = myAttendedEvents.reduce((total, att) => {
        const ev = events.find(e => e.id === att.eventId);
        return total + (ev ? (ev.credits || 0) : 0);
    }, 0);
    
    // Render Stats
    document.getElementById('stat-student-regs').innerText = myRegs.length;
    document.getElementById('stat-student-atts').innerText = myAttendedEvents.length;
    
    // Animation trick for credits score
    let currentScore = 0;
    const scoreEl = document.getElementById('growth-score');
    if (score === 0) scoreEl.innerText = 0;
    else {
        const interval = setInterval(() => {
            currentScore += Math.ceil(score / 20) || 1;
            if(currentScore >= score) {
                currentScore = score;
                clearInterval(interval);
            }
            scoreEl.innerText = currentScore;
        }, 50);
    }

    // Smart Recommendations (Fake AI logic: Suggest events from clubs student already joined)
    let recommendIds = [];
    if(myEventsObj.length > 0) {
        const favClubs = [...new Set(myEventsObj.map(e => e.clubId))];
        recommendIds = events.filter(e => favClubs.includes(e.clubId) && !regEventIds.includes(e.id)).slice(0,3);
    }
    if(recommendIds.length === 0 && events.length > 0) {
        // Fallback to latest unused
        recommendIds = events.filter(e => !regEventIds.includes(e.id)).slice(0,3);
    }

    renderStudentEventCards('recommended-events', recommendIds, clubs, regEventIds);
    renderStudentEventCards('student-events-list', events, clubs, regEventIds);
    renderStudentEventCards('my-events-list', myEventsObj, clubs, regEventIds, true);
    
    // Certificates
    const attendedEvents = myEventsObj.filter(e => myAtts.find(a => a.userId === currentUser.uid && a.eventId === e.id));
    renderCertificates(attendedEvents);
}

function renderStudentEventCards(containerId, eventsList, clubs, regEventIds, isMyEvents = false) {
    const html = eventsList.map(e => {
        const club = clubs.find(c => c.id === e.clubId);
        const isReg = regEventIds.includes(e.id);
        
        return `
        <div class="event-card">
            <div class="event-banner">
                <div class="event-date-badge"><span>${new Date(e.date).getDate()}</span>${new Date(e.date).toLocaleString('default', { month: 'short' })}</div>
            </div>
            <div class="event-details">
                <div class="event-club">${club ? club.name : ''}</div>
                <h3 class="event-title">${e.title} ${e.fee > 0 ? `<span class="ai-badge" style="background:var(--danger)">₹${e.fee}</span>` : '<span class="ai-badge" style="background:var(--success)">Free</span>'}</h3>
                <div class="event-desc">${e.desc}</div>
                <div class="event-meta">
                    <div><i class="fa-solid fa-clock"></i> ${formatDate(e.date)}</div>
                </div>
            </div>
            <div class="event-footer">
                ${isMyEvents 
                    ? `<span class="slots-info" style="color:var(--success)">Registered <i class="fa-solid fa-check"></i></span>`
                    : isReg 
                        ? `<button class="btn-outline btn-sm" disabled>Already Registered</button>`
                        : `<button class="btn-primary btn-sm register-btn" data-id="${e.id}">Register Now</button>`
                }
            </div>
        </div>
    `}).join('') || `<div class="empty-state" style="grid-column: 1/-1"><p>No events found.</p></div>`;
    
    document.getElementById(containerId).innerHTML = html;

    // Attach Listeners
    if(!isMyEvents) {
        document.getElementById(containerId).querySelectorAll('.register-btn').forEach(btn => {
            btn.onclick = () => {
                const evId = btn.getAttribute('data-id');
                const ev = eventsList.find(e => e.id === evId);
                
                document.getElementById('modal-payment').classList.add('active');
                document.getElementById('payment-event-title').innerText = ev.title;
                document.getElementById('pay-event-id').value = ev.id;
                document.getElementById('pay-event-fee').value = ev.fee || 0;
                document.getElementById('pay-amount-display').innerText = (ev.fee > 0) ? `₹${ev.fee}` : 'Free';
                
                document.getElementById('pay-name').value = currentUser.name || '';
                document.getElementById('pay-email').value = currentUser.email || '';
                document.getElementById('pay-regno').value = '';
                document.getElementById('pay-phone').value = '';
                
                if (ev.fee > 0) {
                    document.getElementById('btn-proceed-pay').innerHTML = `Register via Razorpay <i class="fa-solid fa-arrow-right"></i>`;
                    document.getElementById('btn-sim-pay').classList.remove('hidden');
                } else {
                    document.getElementById('btn-proceed-pay').innerHTML = `Register Now (Free) <i class="fa-solid fa-check"></i>`;
                    document.getElementById('btn-sim-pay').classList.add('hidden');
                }
            };
        });
    }
}

function renderCertificates(events) {
    const html = events.map(e => `
        <div class="cert-card">
            <div class="cert-icon"><i class="fa-solid fa-award"></i></div>
            <div class="cert-info">
                <h4>${e.title}</h4>
                <p>Issued on: ${formatDate(new Date().toISOString())}</p>
            </div>
            <div class="cert-action">
                <button class="btn-outline btn-sm dl-cert" data-title="${e.title}" data-date="${formatDate(e.date)}"><i class="fa-solid fa-download"></i> PDF</button>
            </div>
        </div>
    `).join('') || '<div class="empty-state"><p>Attend events to earn certificates!</p></div>';
    
    document.getElementById('certificates-list').innerHTML = html;

    // jsPDF Generation
    document.querySelectorAll('.dl-cert').forEach(btn => {
        btn.onclick = () => {
            const { jsPDF } = window.jspdf;
            const doc = new jsPDF({ orientation: 'landscape' });
            
            // Design Certificate
            doc.setFillColor(128, 0, 0); // Maroon border
            doc.rect(10, 10, 277, 190, 'F');
            doc.setFillColor(255, 255, 255);
            doc.rect(12, 12, 273, 186, 'F');
            
            doc.setFontSize(40);
            doc.setTextColor(128, 0, 0);
            doc.text("CERTIFICATE OF PARTICIPATION", 148, 50, { align: 'center' });
            
            doc.setFontSize(16);
            doc.setTextColor(100, 100, 100);
            doc.text("This is proudly presented to", 148, 80, { align: 'center' });
            
            doc.setFontSize(30);
            doc.setTextColor(30, 30, 30);
            doc.text(currentUser.name, 148, 100, { align: 'center' });
            
            doc.setFontSize(16);
            doc.setTextColor(100, 100, 100);
            doc.text("for active participation in", 148, 120, { align: 'center' });
            
            doc.setFontSize(24);
            doc.setTextColor(128, 0, 0);
            doc.text(btn.getAttribute('data-title'), 148, 140, { align: 'center' });
            
            doc.setFontSize(12);
            doc.setTextColor(50, 50, 50);
            doc.text(`Date: ${btn.getAttribute('data-date')}`, 148, 160, { align: 'center' });
            
            doc.save(`${btn.getAttribute('data-title').replace(/\s/g, '_')}_Certificate.pdf`);
        };
    });
}

function setupStudentFeatures() {
    let ht5qrcode = null;

    document.getElementById('btn-scan-qr').onclick = () => {
        document.getElementById('modal-scan').classList.add('active');
        
        ht5qrcode = new Html5Qrcode("reader");
        ht5qrcode.start({ facingMode: "environment" }, { fps: 10, qrbox: { width: 250, height: 250 } }, async (text) => {
            ht5qrcode.stop();
            document.getElementById('modal-scan').classList.remove('active');
            try {
                const data = JSON.parse(text);
                if(data.action !== 'attendance' || !data.eventId) throw new Error("Invalid format");
                
                await AppDB.markAttendance(data.eventId, currentUser.uid);
                Toast.show("Attendance marked successfully! Credits awarded.");
                loadStudentDashboard();
            } catch(e) {
                Toast.show(e.message || "Invalid QR Code", "error");
            }
        }, (err) => { /* Ignore scan errors */ });
    };

    document.getElementById('btn-stop-scan').onclick = () => {
        if(ht5qrcode) ht5qrcode.stop();
        document.getElementById('modal-scan').classList.remove('active');
    };
    
    // Close modal handle for QR scanner
    document.getElementById('modal-scan').querySelector('.close-modal').onclick = () => {
        if(ht5qrcode) ht5qrcode.stop();
        document.getElementById('modal-scan').classList.remove('active');
    }

    // --- PAYMENT FLOW LOGIC ---
    document.getElementById('form-payment').onsubmit = async (e) => {
        e.preventDefault();
        await processRegistrationPayment();
    };

    document.getElementById('btn-sim-pay').onclick = async (e) => {
        e.preventDefault();
        await processRegistrationPayment(true); // Simulate
    };
}

// Payment Processing Helper
async function processRegistrationPayment(isSimulated = false) {
    if(!document.getElementById('form-payment').checkValidity()) return Toast.show("Please fill all form details!", "error");
    
    const eventId = document.getElementById('pay-event-id').value;
    const fee = Number(document.getElementById('pay-event-fee').value);
    
    const regDetails = {
        fullName: document.getElementById('pay-name').value,
        regNo: document.getElementById('pay-regno').value,
        phone: document.getElementById('pay-phone').value,
        email: document.getElementById('pay-email').value,
        paymentStatus: fee > 0 ? (isSimulated ? 'Paid (Simulated)' : 'Pending') : 'Free',
        amountPaid: fee,
        date: new Date().toISOString()
    };

    if (fee === 0 || isSimulated) {
        if (isSimulated && fee > 0) Toast.show("Mocking payment gateway success...");
        await finalizeRegistration(eventId, regDetails);
    } else {
        // Real Razorpay Initiation (Test Mode)
        var options = {
            key: "rzp_test_mockkey123", // Using test key works perfectly for UI flow
            amount: fee * 100, 
            currency: "INR",
            name: "CampusX Events",
            description: "Event Registration Fee",
            handler: async function (response) {
                regDetails.paymentStatus = 'Paid';
                regDetails.razorpay_payment_id = response.razorpay_payment_id;
                await finalizeRegistration(eventId, regDetails);
            },
            prefill: {
                name: regDetails.fullName,
                email: regDetails.email,
                contact: regDetails.phone
            },
            theme: { color: "#800000" }
        };
        try {
            var rzp = new Razorpay(options);
            rzp.on('payment.failed', function () { Toast.show("Payment Failed. Registration aborted.", "error"); });
            rzp.open();
        } catch (err) {
            Toast.show("Razorpay locked without proper server order_id. Click 'Simulate Payment Success' button.", "error");
        }
    }
}

async function finalizeRegistration(eventId, details) {
    document.getElementById('modal-payment').classList.remove('active');
    try {
        await AppDB.registerForEvent(eventId, details);
        Toast.show('Successfully Registered for the event!', 'success');
        loadStudentDashboard();
        document.getElementById('form-payment').reset();
    } catch (err) {
        Toast.show(err.message || 'Error registering', 'error');
    }
}
