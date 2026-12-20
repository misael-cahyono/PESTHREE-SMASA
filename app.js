// =======================================================
// 1. KONFIGURASI FIREBASE (UNTUK CHAT & DATA ANGGOTA)
// =======================================================
import { initializeApp } from "https://gstatic.com";
import { getDatabase, ref, push, onChildAdded } from "https://gstatic.com";

const firebaseConfig = {
    apiKey: "AIzaSyBe40-Ya6XuCoMtaavveS1YQXdbX97cF50",
    authDomain: "https://firebaseapp.com",
    databaseURL: "https://firebasedatabase.app",
    projectId: "pesthree-smasa",
    storageBucket: "pesthree-smasa.firebasestorage.app",
    messagingSenderId: "185821182047",
    appId: "1:185821182047:web:8bdec2bda34f5a92cd43ea",
    measurementId: "G-RF2FKBT71Y"
};

let db = null;
const isFirebaseConfigured = firebaseConfig.apiKey !== "TEMPEL_API_KEY_KAMU_DI_SINI";

if (isFirebaseConfigured) {
    const app = initializeApp(firebaseConfig);
    db = getDatabase(app);
}

// =======================================================
// 2. SISTEM REGISTRASI SEKALI PAKAI (PERMANEN DI HP/WEB)
// =======================================================
const STORAGE_KEY = "pesthree_smasa_user_v1";
const registerOverlay = document.getElementById("registerOverlay");
const registerForm = document.getElementById("registerForm");
const displayUserName = document.getElementById("displayUserName");
const displayUserDetail = document.getElementById("displayUserDetail");

let currentUser = null;

function checkUserRegistration() {
    const savedData = localStorage.getItem(STORAGE_KEY);
    if (savedData) {
        // Pengguna sudah pernah daftar: sembunyikan modal & tampilkan kartu profil
        currentUser = JSON.parse(savedData);
        updateProfileCard(currentUser);
        registerOverlay.style.display = "none";
    } else {
        // Pengguna baru pertama kali masuk: tampilkan modal registrasi
        registerOverlay.style.display = "flex";
    }
}

function updateProfileCard(user) {
    if (!user) return;
    displayUserName.textContent = user.name;
    displayUserDetail.textContent = `Kelas ${user.kelas} • Absen ${user.absen}`;
}

registerForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const name = document.getElementById("regName").value.trim();
    const kelas = document.getElementById("regClass").value.trim().toUpperCase();
    const absen = document.getElementById("regAbsen").value.trim();

    if (!name || !kelas || !absen) return;

    currentUser = {
        name: name,
        kelas: kelas,
        absen: absen,
        registeredAt: Date.now()
    };

    // Simpan permanen di memori perangkat agar tidak perlu daftar lagi
    localStorage.setItem(STORAGE_KEY, JSON.stringify(currentUser));

    // Kirim data anggota baru ke database Firebase kelas
    if (isFirebaseConfigured) {
        const membersRef = ref(db, "members");
        push(membersRef, currentUser);
    }

    updateProfileCard(currentUser);
    registerOverlay.style.display = "none";
});

// Jalankan pengecekan registrasi saat halaman pertama kali dibuka
checkUserRegistration();

// =======================================================
// 3. VARIABEL ELEMEN & NAVIGASI CHANNEL
// =======================================================
let currentChannel = "pengumuman";
const channelTitles = {
    pengumuman: "📢 Pengumuman-hangat",
    obrolan: "☕ Meja-obrolan",
    tugas: "🧁 Pekerjaan Rumah-PR",
    momen: "📸 Etalase-moment"
};

const chatDisplay = document.getElementById("chatDisplay");
const galleryDisplay = document.getElementById("galleryDisplay");
const chatForm = document.getElementById("chatForm");
const currentChannelTitle = document.getElementById("currentChannelTitle");
const sidebarLeft = document.getElementById("sidebarLeft");
const notifSound = document.getElementById("notifSound");

const channelButtons = document.querySelectorAll(".channel-btn");

channelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        channelButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        currentChannel = btn.dataset.channel;
        currentChannelTitle.textContent = channelTitles[currentChannel];

        const dot = document.getElementById(`dot-${currentChannel}`);
        if (dot) dot.style.display = "none";

        sidebarLeft.classList.remove("open");

        if (currentChannel === "momen") {
            chatDisplay.style.display = "none";
            chatForm.style.display = "none";
            galleryDisplay.style.display = "grid";
        } else {
            galleryDisplay.style.display = "none";
            chatDisplay.style.display = "flex";
            chatForm.style.display = "flex";
            loadFirebaseChannel(currentChannel);
        }
    });
});

document.getElementById("menuToggle").addEventListener("click", () => {
    sidebarLeft.classList.add("open");
});

document.getElementById("closeSidebarBtn").addEventListener("click", () => {
    sidebarLeft.classList.remove("open");
});

// =======================================================
// 4. SISTEM KIRIM & TAMPILKAN PESAN CHAT
// =======================================================
const cachedFirebaseMessages = {
    pengumuman: [],
    obrolan: [],
    tugas: []
};

function createMessageElement(sender, text, time, channelType) {
    const card = document.createElement("div");
    card.className = "message-card";
    if (channelType === "pengumuman") {
        card.classList.add("announcement");
    }

    card.innerHTML = `
        <div class="msg-header">
            <span class="sender">${escapeHTML(sender)}</span>
            <span class="time">${escapeHTML(time)}</span>
        </div>
        <p>${escapeHTML(text)}</p>
    `;
    return card;
}

function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function loadFirebaseChannel(ch) {
    chatDisplay.innerHTML = "";
    const msgs = cachedFirebaseMessages[ch] || [];
    msgs.forEach((m) => {
        const el = createMessageElement(m.sender, m.text, m.time, ch);
        chatDisplay.appendChild(el);
    });
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
}

chatForm.addEventListener("submit", (e) => {
    e.preventDefault();

    // Pastikan user sudah registrasi sebelum mengirim pesan
    if (!currentUser) {
        registerOverlay.style.display = "flex";
        return;
    }

    const messageInput = document.getElementById("messageInput");
    const text = messageInput.value.trim();
    if (!text) return;

    // Format pengirim otomatis dari data registrasi
    const formattedSender = `${currentUser.name} (${currentUser.kelas} / Absen ${currentUser.absen})`;
    const now = new Date();
    const timeString = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

    if (isFirebaseConfigured) {
        const channelRef = ref(db, `channels/${currentChannel}`);
        push(channelRef, {
            sender: formattedSender,
            text: text,
            time: timeString,
            timestamp: Date.now()
        });
    }

    messageInput.value = "";
});

// =======================================================
// 5. LISTENER REAL-TIME FIREBASE (CHAT & DAFTAR ANGGOTA)
// =======================================================
if (isFirebaseConfigured) {
    // Mendengarkan pesan masuk di setiap channel
    ["pengumuman", "obrolan", "tugas"].forEach((ch) => {
        const channelRef = ref(db, `channels/${ch}`);
        onChildAdded(channelRef, (snapshot) => {
            const data = snapshot.val();
            if (!data) return;

            cachedFirebaseMessages[ch].push(data);

            if (ch === currentChannel) {
                const el = createMessageElement(data.sender, data.text, data.time, ch);
                chatDisplay.appendChild(el);
                chatDisplay.scrollTop = chatDisplay.scrollHeight;
            } else {
                const dot = document.getElementById(`dot-${ch}`);
                if (dot) dot.style.display = "inline-block";
            }

            const myFormattedName = currentUser 
                ? `${currentUser.name} (${currentUser.kelas} / Absen ${currentUser.absen})` 
                : "";

            if (data.sender !== myFormattedName) {
                triggerNotification(ch, data.sender, data.text);
            }
        });
    });

    // Mendengarkan anggota baru yang registrasi agar tampil di Sidebar Kanan
    const memberListEl = document.getElementById("memberList");
    const registeredCache = new Set();
    const membersRef = ref(db, "members");

    onChildAdded(membersRef, (snapshot) => {
        const member = snapshot.val();
        if (!member || !memberListEl) return;

        // Cegah duplikasi nama yang sama persis di daftar anggota
        const uniqueKey = `${member.name}-${member.kelas}-${member.absen}`;
        if (registeredCache.has(uniqueKey)) return;
        registeredCache.add(uniqueKey);

        const li = document.createElement("li");
        li.innerHTML = `
            <span class="badge-member">${escapeHTML(member.kelas)} • Absen ${escapeHTML(String(member.absen))}</span>
            ${escapeHTML(member.name)}
        `;
        memberListEl.appendChild(li);
    });
}

// =======================================================
// 6. SISTEM NOTIFIKASI LONCENG & INSTALL PWA HP
// =======================================================
const enableNotifBtn = document.getElementById("enableNotifBtn");

enableNotifBtn.addEventListener("click", () => {
    if (!("Notification" in window)) {
        alert("Browser ini tidak mendukung notifikasi HP.");
        return;
    }
    Notification.requestPermission().then((permission) => {
        if (permission === "granted") {
