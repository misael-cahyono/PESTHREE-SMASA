// =======================================================
// 1. KONFIGURASI FIREBASE (UNTUK CHAT REAL-TIME ONLINE)
// =======================================================
import { initializeApp } from "https://gstatic.com";
import { getDatabase, ref, push, onChildAdded } from "https://gstatic.com";

const firebaseConfig = {
    apiKey: "AIzaSyBe40-Ya6XuCoMtaavveS1YQXdbX97cF50",
    authDomain: "://firebaseapp.com",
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
// 2. VARIABEL ELEMEN & STATE APLIKASI
// =======================================================
let currentChannel = "pengumuman";
const channelTitles = {
    pengumuman: "📢 pengumuman-hangat",
    obrolan: "☕ meja-obrolan",
    tugas: "🧁 resep-pr",
    momen: "📸 etalase-momen"
};

const chatDisplay = document.getElementById("chatDisplay");
const galleryDisplay = document.getElementById("galleryDisplay");
const chatForm = document.getElementById("chatForm");
const currentChannelTitle = document.getElementById("currentChannelTitle");
const sidebarLeft = document.getElementById("sidebarLeft");
const notifSound = document.getElementById("notifSound");

const localMessages = {
    pengumuman: [
        {
            sender: "👨‍🍳 Sistem Bakehouse",
            text: "Selamat datang di PESTHREE-SMASA!",
            time: "Hari ini"
        }
    ],
    obrolan: [],
    tugas: []
};

// =======================================================
// 3. NAVIGASI PINDAH CHANNEL & MENU HP
// =======================================================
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
            if (isFirebaseConfigured) {
                loadFirebaseChannel(currentChannel);
            } else {
                renderLocalMessages();
            }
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
// 4. SISTEM KIRIM & TAMPILKAN PESAN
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

function renderLocalMessages() {
    chatDisplay.innerHTML = "";
    const msgs = localMessages[currentChannel] || [];
    msgs.forEach((m) => {
        const el = createMessageElement(m.sender, m.text, m.time, currentChannel);
        chatDisplay.appendChild(el);
    });
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
}

chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const senderInput = document.getElementById("senderName");
    const messageInput = document.getElementById("messageInput");

    const sender = senderInput.value.trim();
    const text = messageInput.value.trim();
    if (!sender || !text) return;

    localStorage.setItem("pesthree_username", sender);

    const now = new Date();
    const timeString = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

    if (isFirebaseConfigured) {
        const channelRef = ref(db, `channels/${currentChannel}`);
        push(channelRef, {
            sender: sender,
            text: text,
            time: timeString,
            timestamp: Date.now()
        });
    } else {
        localMessages[currentChannel].push({ sender, text, time: timeString });
        renderLocalMessages();
    }

    messageInput.value = "";
});

const savedName = localStorage.getItem("pesthree_username");
if (savedName) {
    document.getElementById("senderName").value = savedName;
}

// =======================================================
// 5. LISTENER REAL-TIME FIREBASE & NOTIFIKASI HP
// =======================================================
if (isFirebaseConfigured) {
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

            const myName = localStorage.getItem("pesthree_username");
            if (data.sender !== myName) {
                triggerNotification(ch, data.sender, data.text);
            }
        });
    });
} else {
    renderLocalMessages();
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
            alert("🔔 Notifikasi PESTHREE-SMASA aktif! Kamu akan mendapat info saat ada pesan atau tugas baru.");
            enableNotifBtn.style.backgroundColor = "#F4A261";
        }
    });
});

function triggerNotification(channel, sender, text) {
    if (notifSound) {
        notifSound.play().catch(() => {});
    }

    if ("Notification" in window && Notification.permission === "granted") {
        new Notification(`🥐 PESTHREE-SMASA (${channelTitles[channel]})`, {
            body: `${sender}: ${text}`,
            icon: "assets/icon-192.png"
        });
    }
}

if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("service-worker.js").catch((err) => {
            console.log("Service Worker belum aktif:", err);
        });
    });
}

let deferredPrompt;
const installAppBtn = document.getElementById("installAppBtn");

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installAppBtn.style.display = "block";
});

installAppBtn.addEventListener("click", async () => {
    if (!deferredPrompt) return;
    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    if (outcome === "accepted") {
        installAppBtn.style.display = "none";
    }
    deferredPrompt = null;
});
