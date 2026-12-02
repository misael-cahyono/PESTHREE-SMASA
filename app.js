// =======================================================
// 1. KONFIGURASI FIREBASE (UNTUK CHAT REAL-TIME ONLINE)
// =======================================================
// Nanti saat kita masuk tahap pengaturan Firebase, kamu cukup
// mengganti isi firebaseConfig di bawah ini dengan milikmu sendiri.
import { initializeApp } from "https://gstatic.com";
import { getDatabase, ref, push, onChildAdded } from "https://gstatic.com";

const firebaseConfig = {
    apiKey: "TEMPEL_API_KEY_KAMU_DI_SINI",
    authDomain: "TEMPEL_AUTH_DOMAIN_DI_SINI",
    databaseURL: "TEMPEL_DATABASE_URL_DI_SINI",
    projectId: "TEMPEL_PROJECT_ID_DI_SINI",
    storageBucket: "TEMPEL_STORAGE_BUCKET_DI_SINI",
    messagingSenderId: "TEMPEL_SENDER_ID_DI_SINI",
    appId: "TEMPEL_APP_ID_DI_SINI"
};

// Cek apakah Firebase sudah diisi atau masih mode lokal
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

// Menyimpan riwayat chat sementara di memori browser (jika belum pakai Firebase)
const localMessages = {
    pengumuman: [
        {
            sender: "👨‍🍳 Sistem Bakehouse",
            text: "Selamat datang di PESTHREE-SMASA! Mode lokal aktif. Isi konfigurasi Firebase di app.js nanti agar chat tersambung ke semua teman kelas.",
            time: "Hari ini"
        }
    ],
    obrolan: [
        {
            sender: "🥐 Admin PESTHREE",
            text: "Halo semua! Selamat datang di meja obrolan kelas.",
            time: "Hari ini"
        }
    ],
    tugas: [
        {
            sender: "🧁 Sekretaris",
            text: "Gunakan ruangan ini untuk tanya jawab PR dan info tugas kelompok ya!",
            time: "Hari ini"
        }
    ]
};

// =======================================================
// 3. NAVIGASI PINDAH CHANNEL & MENU HP
// =======================================================
const channelButtons = document.querySelectorAll(".channel-btn");

channelButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
        // Hapus status aktif dari semua tombol
        channelButtons.forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");

        // Ubah channel aktif
        currentChannel = btn.dataset.channel;
        currentChannelTitle.textContent = channelTitles[currentChannel];

        // Sembunyikan titik merah notifikasi pada channel yang dibuka
        const dot = document.getElementById(`dot-${currentChannel}`);
        if (dot) dot.style.display = "none";

        // Tutup sidebar otomatis jika di layar HP
        sidebarLeft.classList.remove("open");

        // Atur tampilan: Galeri Momen atau Ruang Chat
        if (currentChannel === "momen") {
            chatDisplay.style.display = "none";
            chatForm.style.display = "none";
            galleryDisplay.style.display = "grid";
        } else {
            galleryDisplay.style.display = "none";
            chatDisplay.style.display = "flex";
            chatForm.style.display = "flex";
            renderLocalMessages();
        }
    });
});

// Buka & Tutup Sidebar di HP
document.getElementById("menuToggle").addEventListener("click", () => {
    sidebarLeft.classList.add("open");
});

document.getElementById("closeSidebarBtn").addEventListener("click", () => {
    sidebarLeft.classList.remove("open");
});

// =======================================================
// 4. SISTEM KIRIM & TAMPILKAN PESAN
// =======================================================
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

// Mencegah kode berbahaya masuk lewat kotak chat
function escapeHTML(str) {
    const div = document.createElement("div");
    div.textContent = str;
    return div.innerHTML;
}

function renderLocalMessages() {
    if (isFirebaseConfigured) return; // Jika Firebase aktif, pakai listener Firebase
    chatDisplay.innerHTML = "";
    const msgs = localMessages[currentChannel] || [];
    msgs.forEach((m) => {
        const el = createMessageElement(m.sender, m.text, m.time, currentChannel);
        chatDisplay.appendChild(el);
    });
    chatDisplay.scrollTop = chatDisplay.scrollHeight;
}

// Saat tombol Kirim ditekan
chatForm.addEventListener("submit", (e) => {
    e.preventDefault();
    const senderInput = document.getElementById("senderName");
    const messageInput = document.getElementById("messageInput");

    const sender = senderInput.value.trim();
    const text = messageInput.value.trim();
    if (!sender || !text) return;

    // Simpan nama pengirim agar tidak perlu mengetik ulang terus
    localStorage.setItem("pesthree_username", sender);

    const now = new Date();
    const timeString = now.toLocaleTimeString("id-ID", { hour: "2-digit", minute: "2-digit" });

    if (isFirebaseConfigured) {
        // Kirim ke server Firebase
        const channelRef = ref(db, `channels/${currentChannel}`);
        push(channelRef, {
            sender: sender,
            text: text,
            time: timeString,
            timestamp: Date.now()
        });
    } else {
        // Simpan di mode lokal browser
        localMessages[currentChannel].push({ sender, text, time: timeString });
        renderLocalMessages();
    }

    messageInput.value = "";
});

// Mengisi otomatis nama yang pernah diketik sebelumnya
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

            // Jika pesan masuk di channel yang sedang dibuka, langsung tampilkan
            if (ch === currentChannel) {
                const el = createMessageElement(data.sender, data.text, data.time, ch);
                chatDisplay.appendChild(el);
                chatDisplay.scrollTop = chatDisplay.scrollHeight;
            } else {
                // Munculkan titik merah di channel lain
                const dot = document.getElementById(`dot-${ch}`);
                if (dot) dot.style.display = "inline-block";
            }

            // Bunyikan lonceng & kirim notifikasi HP jika bukan pesan sendiri
            const myName = localStorage.getItem("pesthree_username");
            if (data.sender !== myName) {
                triggerNotification(ch, data.sender, data.text);
            }
        });
    });
} else {
    // Tampilkan pesan awal mode lokal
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
    // Putar suara lonceng lembut jika file bell.mp3 tersedia
    if (notifSound) {
        notifSound.play().catch(() => {});
    }

    // Munculkan notifikasi di bar atas HP jika izin sudah diberikan
    if ("Notification" in window && Notification.permission === "granted") {
        new Notification(`🥐 PESTHREE-SMASA (${channelTitles[channel]})`, {
            body: `${sender}: ${text}`,
            icon: "assets/icon-192.png"
        });
    }
}

// Mendaftarkan Service Worker untuk Aplikasi HP (PWA)
if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
        navigator.serviceWorker.register("service-worker.js").catch((err) => {
            console.log("Service Worker belum aktif:", err);
        });
    });
}

// Menangkap tombol Install Aplikasi ke Layar Utama HP
let deferredPrompt;
const installAppBtn = document.getElementById("installAppBtn");

window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    deferredPrompt = e;
    installAppBtn.style.display = "block";
});

installAppBtn.addEventListener("click", async () => {
