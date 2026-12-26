// ============================================
// PESTHREE-SMASA | app.js (Online-Only)
// ============================================

// Isi objek firebaseConfig jika sudah siap menghubungkan pesan ke database online (Firebase)
const firebaseConfig = {
  apiKey: "",
  authDomain: "",
  projectId: "",
  storageBucket: "",
  messagingSenderId: "",
  appId: "",
};

const MEMBER_STORAGE_KEY = "pesthree_member_v1";

const CHANNELS = {
  pengumuman: {
    title: "📢 Pengumuman-hangat",
    placeholder: "Tulis pengumuman hangat untuk kelas...",
    isMoments: false,
    initialMessages: [
      {
        sender: "🧑‍🍳 Sistem Bakehouse",
        time: "Hari ini",
        text: "Selamat datang di PESTHREE-SMASA! Pilih menu di sebelah kiri untuk berpindah channel atau melihat etalase momen kelas.",
      },
    ],
  },
  obrolan: {
    title: "☕ Meja-obrolan",
    placeholder: "Ngobrol santai bareng warga PESTHREE...",
    isMoments: false,
    initialMessages: [
      {
        sender: "🧑‍🍳 Sistem Bakehouse",
        time: "Hari ini",
        text: "Selamat datang di Meja-obrolan. Gunakan bahasa yang sopan dan hindari membagikan data pribadi sensitif ya.",
      },
    ],
  },
  pr: {
    title: "🧁 Pekerjaan Rumah-PR",
    placeholder: "Catat info PR atau tenggat tugas kelas...",
    isMoments: false,
    initialMessages: [
      {
        sender: "🧑‍🍳 Sistem Bakehouse",
        time: "Hari ini",
        text: "Bagian Pekerjaan Rumah-PR siap dipakai untuk saling mengingatkan jadwal dan tugas kelas.",
      },
    ],
  },
  momen: {
    title: "📸 Etalase-moment",
    placeholder: "Tambah catatan momen kelas...",
    isMoments: true,
    initialMessages: [],
  },
};

// Contoh momen cadangan jika moments.json belum dibuat/diunggah
const fallbackMoments = [
  {
    title: "Awal Semester Kelas 10",
    date: "2026",
    note: "Langkah pertama warga PESTHREE membangun ruang kelas digital bersama.",
  },
];

// Referensi Elemen DOM
const memberNameEl = document.getElementById("memberName");
const memberStatusEl = document.getElementById("memberStatus");
const menuButtons = document.querySelectorAll(".menu-btn");
const channelTitleEl = document.getElementById("channelTitle");
const feedContainer = document.getElementById("feedContainer");
const momentsSection = document.getElementById("momentsSection");
const momentsGrid = document.getElementById("momentsGrid");
const messageForm = document.getElementById("messageForm");
const messageInput = document.getElementById("messageInput");
const notifBtn = document.getElementById("notifBtn");
const registerModal = document.getElementById("registerModal");
const registerForm = document.getElementById("registerForm");

// Efek suara notifikasi dari folder assets/bell.mp3
const bellSound = new Audio("assets/bell.mp3");

let currentChannel = "pengumuman";
let currentMember = null;

// Menyimpan pesan per channel selama sesi berjalan
const channelMessages = {
  pengumuman: [...CHANNELS.pengumuman.initialMessages],
  obrolan: [...CHANNELS.obrolan.initialMessages],
  pr: [...CHANNELS.pr.initialMessages],
  momen: [],
};

// Catatan momen yang baru dikirim langsung dari form pada sesi ini
const sessionMoments = [];

// ---------- Utilitas ----------
function formatCurrentTime() {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function playBell() {
  bellSound.currentTime = 0;
  bellSound.play().catch(() => {
    // Abaikan jika browser membatasi autoplay suara
  });
}

// ---------- Registrasi Siswa (1 Kali) ----------
function applyMemberCard(member) {
  currentMember = member;
  memberNameEl.textContent = member.name;
  memberStatusEl.textContent = `Absen #${member.absen} • Terdaftar`;
}

function initMemberRegistration() {
  try {
    const saved = localStorage.getItem(MEMBER_STORAGE_KEY);
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.name && parsed.absen) {
        applyMemberCard(parsed);
        registerModal.classList.add("hidden");
        return;
      }
    }
  } catch (err) {
    console.warn("Gagal membaca data pendaftaran:", err);
  }

  registerModal.classList.remove("hidden");
}

registerForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const name = document.getElementById("regName").value.trim();
  const absen = document.getElementById("regAbsen").value.trim();
  if (!name || !absen) return;

  const member = { name, absen };
  try {
    localStorage.setItem(MEMBER_STORAGE_KEY, JSON.stringify(member));
  } catch (err) {
    console.warn("Gagal menyimpan status registrasi:", err);
  }

  applyMemberCard(member);
  registerModal.classList.add("hidden");
  playBell();
});

// ---------- Render Pesan & Momen ----------
function createCardElement(senderOrTitle, timeOrDate, bodyText) {
  const article = document.createElement("article");
  article.className = "message-card";

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const sender = document.createElement("span");
  sender.className = "sender-name";
  sender.textContent = senderOrTitle;

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = timeOrDate;

  const text = document.createElement("p");
  text.className = "message-text";
  text.textContent = bodyText;

  meta.appendChild(sender);
  meta.appendChild(time);
  article.appendChild(meta);
  article.appendChild(text);

  return article;
}

async function renderMoments() {
  momentsGrid.innerHTML = `<p class="message-text">Memuat momen kelas...</p>`;
  let fileMoments = [];

  try {
    const response = await fetch("moments.json", { cache: "no-store" });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    const data = await response.json();
    if (Array.isArray(data)) {
      fileMoments = data;
    }
  } catch (err) {
    console.warn("moments.json belum tersedia, memakai data cadangan:", err);
    fileMoments = fallbackMoments;
  }

  const allMoments = [...sessionMoments, ...fileMoments];
  momentsGrid.innerHTML = "";

  if (allMoments.length === 0) {
    momentsGrid.innerHTML = `<p class="message-text">Belum ada momen kelas yang ditampilkan.</p>`;
    return;
  }

  allMoments.forEach((moment) => {
    const card = createCardElement(
      `📸 ${moment.title}`,
      moment.date || "2026",
      moment.note
    );
    momentsGrid.appendChild(card);
  });
}

function renderCurrentChannel() {
  const config = CHANNELS[currentChannel] || CHANNELS.pengumuman;

  channelTitleEl.textContent = config.title;
  messageInput.placeholder = config.placeholder;

  menuButtons.forEach((btn) => {
    btn.classList.toggle("active", btn.dataset.channel === currentChannel);
  });

  if (config.isMoments) {
    feedContainer.classList.add("hidden");
    momentsSection.classList.remove("hidden");
    renderMoments();
  } else {
    momentsSection.classList.add("hidden");
    feedContainer.classList.remove("hidden");
    feedContainer.innerHTML = "";

    const list = channelMessages[currentChannel] || [];
    list.forEach((msg) => {
      feedContainer.appendChild(
        createCardElement(msg.sender, msg.time, msg.text)
      );
    });

    feedContainer.scrollTop = feedContainer.scrollHeight;
  }
}

menuButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    const targetChannel = btn.dataset.channel;
    if (!CHANNELS[targetChannel]) return;
    currentChannel = targetChannel;
    renderCurrentChannel();
  });
});

// ---------- Kirim Pesan / Catatan Momen ----------
messageForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const text = messageInput.value.trim();
  if (!text) return;

  if (!currentMember) {
    registerModal.classList.remove("hidden");
    return;
  }

  const senderLabel = `${currentMember.name} (Absen #${currentMember.absen})`;
  const timeLabel = formatCurrentTime();

  if (currentChannel === "momen") {
    sessionMoments.unshift({
      title: `Catatan dari ${currentMember.name}`,
      date: timeLabel,
      note: text,
    });
    renderMoments();
  } else {
    channelMessages[currentChannel].push({
      sender: senderLabel,
      time: timeLabel,
      text,
    });
    renderCurrentChannel();
  }

  playBell();

  if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    console.info("Firebase config terdeteksi; siap dihubungkan ke database online.");
  }

  messageInput.value = "";
  messageInput.focus();
});

notifBtn.addEventListener("click", () => {
  playBell();
  const activeTitle = CHANNELS[currentChannel]?.title || "PESTHREE-SMASA";
  alert(`Notifikasi aktif untuk channel: ${activeTitle}`);
});

// ---------- Inisialisasi ----------
initMemberRegistration();
renderCurrentChannel();
