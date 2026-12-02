import os
import re

# Menentukan lokasi folder proyek secara otomatis
BASE_DIR = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
MOMENTS_DIR = os.path.join(BASE_DIR, "assets", "moments")
INDEX_FILE = os.path.join(BASE_DIR, "index.html")

# Ekstensi file gambar yang didukung
VALID_EXTENSIONS = (".jpg", ".jpeg", ".png", ".webp", ".gif")

def format_caption(filename):
    # Menghapus ekstensi file (misal: .jpg)
    name_without_ext = os.path.splitext(filename)[0]
    # Mengubah tanda hubung (-) atau garis bawah (_) menjadi spasi dan huruf kapital di awal kata
    clean_title = name_without_ext.replace("-", " ").replace("_", " ").title()
    return clean_title

def generate_gallery():
    # Pastikan folder assets/moments tersedia
    if not os.path.exists(MOMENTS_DIR):
        os.makedirs(MOMENTS_DIR)
        print(f"📁 Folder baru dibuat: {MOMENTS_DIR}")
        print("⚠️ Silakan masukkan foto-foto kelas ke folder tersebut, lalu jalankan skrip ini lagi.")
        return

    # Membaca semua file foto di dalam folder assets/moments
    files = sorted(os.listdir(MOMENTS_DIR))
    image_files = [f for f in files if f.lower().endswith(VALID_EXTENSIONS)]

    if not image_files:
        print("⚠️ Belum ada foto di dalam folder 'assets/moments/'.")
        print("Masukkan minimal 1 file foto (.jpg/.png), lalu jalankan ulang skrip ini.")
        return

    # Menyusun kartu Polaroid HTML untuk setiap foto
    cards_html = []
    for img in image_files:
        caption = format_caption(img)
        card = f'''                <div class="polaroid-card">
                    <img src="assets/moments/{img}" alt="{caption}" loading="lazy">
                    <p class="polaroid-caption">{caption}</p>
                </div>'''
        cards_html.append(card)

    gallery_inner_html = "\n".join(cards_html)

    # Membaca isi file index.html
    with open(INDEX_FILE, "r", encoding="utf-8") as file:
        html_content = file.read()

    # Mengganti isi di dalam <div class="gallery-display" id="galleryDisplay" ...>...</div>
    pattern = r'(<div class="gallery-display" id="galleryDisplay"[^>]*>)(.*?)(</div>\s*<!-- Kotak Ketik Pesan -->)'
    replacement = f'\\1\n{gallery_inner_html}\n            \\3'

    new_html_content, count = re.subn(pattern, replacement, html_content, flags=re.DOTALL)

    if count > 0:
        with open(INDEX_FILE, "w", encoding="utf-8") as file:
            file.write(new_html_content)
        print(f"✅ Berhasil memperbarui Etalase Momen dengan {len(image_files)} foto!")
        for img in image_files:
            print(f"   📸 {img} -> Caption: \"{format_caption(img)}\"")
    else:
        print("❌ Gagal menemukan bagian 'galleryDisplay' di dalam index.html. Pastikan struktur HTML tidak berubah.")

if __name__ == "__main__":
    print("🥐 Menjalankan Asisten Galeri PESTHREE-SMASA...")
    generate_gallery()
