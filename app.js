// ============================================
// PESTHREE-SMASA | app.js (Online-Only)
// ============================================

// Catatan: Jika ingin menghubungkan pesan ke Firebase secara online,
// isi objek firebaseConfig di bawah ini dengan konfigurasi proyek Firebase milikmu,
// lalu aktifkan integrasi Firestore/Realtime Database sesuai kebutuhan.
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
        text: "Selamat datang di Meja-obrolan. Tetap gunakan bahasa yang sopan dan hindari membagikan data pribadi sensitif ya.",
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
    placeholder: "Tambah catatan momen kelas (atau kelola via tools/auto_gallery.py)...",
    isMoments: true,
    initialMessages: [],
  },
};

// Contoh data momen kelas (bisa diperbarui melalui skrip Python tools/auto_gallery.py)
const sampleMoments = [
  {
    title: "Awal Semester Kelas 10",
    date: "2026",
    note: "Langkah pertama warga PESTHREE membangun ruang kelas digital bersama.",
  },
  {
    title: "Sesi Belajar & Praktik",
    date: "2026",
    note: "Kumpulan cerita kegiatan seru dan kerja sama tim di kelas.",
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

let currentChannel = "pengumuman";
let currentMember = null;

// Menyimpan pesan per channel di memori sesi halaman
const channelMessages = {
  pengumuman: [...CHANNELS.pengumuman.initialMessages],
  obrolan: [...CHANNELS.obrolan.initialMessages],
  pr: [...CHANNELS.pr.initialMessages],
  momen: [],
};

const momentsList = [...sampleMoments];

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

  const nameInput = document.getElementById("regName");
  const absenInput = document.getElementById("regAbsen");

  const name = nameInput.value.trim();
  const absen = absenInput.value.trim();

  if (!name || !absen) return;

  const member = { name, absen };

  try {
    localStorage.setItem(MEMBER_STORAGE_KEY, JSON.stringify(member));
  } catch (err) {
    console.warn("Gagal menyimpan status registrasi:", err);
  }

  applyMemberCard(member);
  registerModal.classList.add("hidden");
});

// ---------- Render Channel & Momen ----------
function formatCurrentTime() {
  return new Date().toLocaleTimeString("id-ID", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

function createMessageElement(msg) {
  const article = document.createElement("article");
  article.className = "message-card";

  const meta = document.createElement("div");
  meta.className = "message-meta";

  const sender = document.createElement("span");
  sender.className = "sender-name";
  sender.textContent = msg.sender;

  const time = document.createElement("span");
  time.className = "message-time";
  time.textContent = msg.time;

  const text = document.createElement("p");
  text.className = "message-text";
  text.textContent = msg.text;

  meta.appendChild(sender);
  meta.appendChild(time);
  article.appendChild(meta);
  article.appendChild(text);

  return article;
}

function renderMoments() {
  momentsGrid.innerHTML = "";

  momentsList.forEach((moment) => {
    const card = document.createElement("article");
    card.className = "message-card";

    const meta = document.createElement("div");
    meta.className = "message-meta";

    const title = document.createElement("span");
    title.className = "sender-name";
    title.textContent = `📸 ${moment.title}`;

    const date = document.createElement("span");
    date.className = "message-time";
    date.textContent = moment.date;

    const note = document.createElement("p");
    note.className = "message-text";
    note.textContent = moment.note;

    meta.appendChild(title);
    meta.appendChild(date);
    card.appendChild(meta);
    card.appendChild(note);

    momentsGrid.appendChild(card);
  });
}

function renderCurrentChannel() {
  const config = CHANNELS[currentChannel] || CHANNELS.pengumuman;

  channelTitleEl.textContent = config.title;
  messageInput.placeholder = config.placeholder;

  menuButtons.forEach((btn) => {
    const isActive = btn.dataset.channel === currentChannel;
    btn.classList.toggle("active", isActive);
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
      feedContainer.appendChild(createMessageElement(msg));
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
    momentsList.unshift({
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

  // Jika firebaseConfig sudah diisi, di sinilah tempat mengirim data ke cloud
  if (firebaseConfig.apiKey && firebaseConfig.projectId) {
    console.info("Firebase config terdeteksi; siap dihubungkan ke database online.");
  }

  messageInput.value = "";
  messageInput.focus();
});

notifBtn.addEventListener("click", () => {
  const activeTitle = CHANNELS[currentChannel]?.title || "PESTHREE-SMASA";
  alert(`Kamu sedang berada di channel: ${activeTitle}`);
});

// ---------- Inisialisasi ----------
initMemberRegistration();
renderCurrentChannel();
