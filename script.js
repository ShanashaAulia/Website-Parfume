// Data produk contoh (nanti bisa diganti dengan data dari PrestaShop)
// notes = [nada atas, nada tengah, nada dasar]; c1 dan c2 = warna cairan (terang ke gelap)
const PRODUCTS = [
  { id: 1, name: "Noir Cèdre", cat: "Woody", size: "50 ml", price: 459000, notes: ["Lada hitam", "Cedar, vetiver", "Tembakau"], c1: "#c8924f", c2: "#5a3418" },
  { id: 2, name: "Oud Sovrano", cat: "Oriental", size: "50 ml", price: 489000, notes: ["Kapulaga", "Oud, kayu manis", "Amber"], c1: "#b83a5c", c2: "#4a0f24" },
  { id: 3, name: "Bleu Marin", cat: "Fresh", size: "100 ml", price: 349000, notes: ["Bergamot", "Garam laut, mint", "Kayu apung"], c1: "#58b4e6", c2: "#1a4a7c" },
  { id: 4, name: "Vétiver Royal", cat: "Woody", size: "100 ml", price: 429000, notes: ["Jeruk bali", "Vetiver, geranium", "Musk"], c1: "#4f9a6c", c2: "#143626" },
  { id: 5, name: "Citrus Nobile", cat: "Fresh", size: "50 ml", price: 299000, notes: ["Lemon, jeruk bali", "Teh hijau", "Musk bersih"], c1: "#f0cf55", c2: "#c08a14" },
  { id: 6, name: "Ambre Soir", cat: "Oriental", size: "30 ml", price: 279000, notes: ["Jahe", "Cengkeh, pala", "Vanila"], c1: "#e8943a", c2: "#8c3f0c" },
  { id: 7, name: "Lavande Noire", cat: "Aromatik", size: "50 ml", price: 369000, notes: ["Lavender, rosemary", "Geranium", "Tonka"], c1: "#8f7fd8", c2: "#2e2262" },
  { id: 8, name: "Sauge Clair", cat: "Aromatik", size: "30 ml", price: 259000, notes: ["Sage, jeruk", "Lavender", "Kayu ambar"], c1: "#9dbd8a", c2: "#3e6238" }
];

const rupiah = (n) => "Rp " + n.toLocaleString("id-ID");
const $ = (s) => document.querySelector(s);
const nomor = (n) => String(n).padStart(2, "0");

let kategori = "Semua";
let cari = "";
let urut = "default";
let cart = [];
let uid = 0;

try { cart = JSON.parse(localStorage.getItem("valore-cart") || "[]"); } catch (e) { cart = []; }
function simpan() { try { localStorage.setItem("valore-cart", JSON.stringify(cart)); } catch (e) {} }

// Bentuk botol berbeda tiap kategori, digambar dengan SVG supaya tidak perlu file gambar
function botol(cat, c1, c2, opt) {
  const line = (opt && opt.line) || "var(--ink)";
  const paper = (opt && opt.label) || "var(--surface)";
  const gid = "cair" + (++uid);
  const fill = `url(#${gid})`;
  const st = `style="stroke:${line};stroke-width:1.6;stroke-linejoin:round"`;
  const gold = "#c9a35a";
  const defs = `<defs><linearGradient id="${gid}" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${c1}"/><stop offset="1" stop-color="${c2}"/></linearGradient></defs>`;
  const label = (x, y, w, h) =>
    `<rect x="${x}" y="${y}" width="${w}" height="${h}" style="fill:${paper};stroke:${gold};stroke-width:1.2"/>
     <text x="${x + w / 2}" y="${y + h / 2 + 3}" text-anchor="middle" style="font:italic 600 10px Georgia,serif;fill:${line};stroke:none">L’V</text>`;
  const shadow = `<ellipse cx="60" cy="151" rx="34" ry="4" fill="#000" opacity=".2"/>`;
  let body = "";
  if (cat === "Woody") {
    body = `<rect x="48" y="38" width="24" height="16" fill="${gold}" ${st}/>
      <rect x="40" y="14" width="40" height="26" fill="${gold}" ${st}/>
      <rect x="28" y="54" width="64" height="92" fill="${fill}" ${st}/>
      ${label(38, 90, 44, 30)}
      <rect x="33" y="60" width="5" height="34" fill="#fff" fill-opacity=".35"/>`;
  } else if (cat === "Fresh") {
    body = `<rect x="52" y="26" width="16" height="14" fill="${gold}" ${st}/>
      <rect x="44" y="16" width="32" height="12" rx="2" fill="${gold}" ${st}/>
      <rect x="36" y="40" width="48" height="106" rx="10" fill="${fill}" ${st}/>
      ${label(42, 84, 36, 34)}
      <rect x="42" y="48" width="4" height="28" rx="2" fill="#fff" fill-opacity=".4"/>`;
  } else if (cat === "Oriental") {
    body = `<rect x="50" y="36" width="20" height="14" fill="${gold}" ${st}/>
      <rect x="44" y="18" width="32" height="20" rx="2" fill="${gold}" ${st}/>
      <path d="M50 50 H70 L98 70 V138 Q98 146 90 146 H30 Q22 146 22 138 V70 Z" fill="${fill}" ${st}/>
      ${label(36, 86, 48, 34)}
      <path d="M30 76 L50 58" style="stroke:#fff;stroke-opacity:.45;stroke-width:3;stroke-linecap:round"/>`;
  } else {
    body = `<circle cx="60" cy="22" r="11" fill="${gold}" ${st}/>
      <rect x="52" y="32" width="16" height="16" fill="${gold}" ${st}/>
      <rect x="40" y="48" width="40" height="98" rx="4" fill="${fill}" ${st}/>
      ${label(45, 88, 30, 34)}
      <rect x="45" y="55" width="4" height="26" fill="#fff" fill-opacity=".35"/>`;
  }
  return `<svg viewBox="0 0 120 160" aria-hidden="true">${defs}${shadow}${body}</svg>`;
}

function tampilkanProduk() {
  const list = PRODUCTS.filter((p) =>
    (kategori === "Semua" || p.cat === kategori) &&
    (p.name + " " + p.notes.join(" ")).toLowerCase().includes(cari.toLowerCase())
  );
  if (urut === "murah") list.sort((a, b) => a.price - b.price);
  if (urut === "mahal") list.sort((a, b) => b.price - a.price);
  const grid = $("#grid");
  if (!list.length) { grid.innerHTML = '<p class="empty">Belum ada aroma yang cocok. Coba kata kunci lain.</p>'; return; }
  grid.innerHTML = list.map((p) => `
    <article class="card">
      <div class="art" style="--c:${p.c1}">
        <span class="no label">N° ${nomor(p.id)}</span>
        ${botol(p.cat, p.c1, p.c2)}
      </div>
      <div class="info">
        <span class="cat label">${p.cat} · ${p.size}</span>
        <h3>${p.name}</h3>
        <dl class="pyramid">
          <div><dt>Atas</dt><dd>${p.notes[0]}</dd></div>
          <div><dt>Tengah</dt><dd>${p.notes[1]}</dd></div>
          <div><dt>Dasar</dt><dd>${p.notes[2]}</dd></div>
        </dl>
        <div class="buy">
          <span class="price">${rupiah(p.price)}</span>
          <button class="add" data-id="${p.id}" type="button">Tambah</button>
        </div>
      </div>
    </article>`).join("");
}

function setKategori(k) {
  kategori = k;
  document.querySelectorAll(".chip").forEach((c) => c.setAttribute("aria-pressed", c.dataset.cat === k ? "true" : "false"));
  tampilkanProduk();
}

function tampilkanKeranjang() {
  const count = cart.reduce((s, i) => s + i.qty, 0);
  $("#cart-count").textContent = count;
  const total = cart.reduce((s, i) => s + i.qty * PRODUCTS.find((p) => p.id === i.id).price, 0);
  $("#total").textContent = rupiah(total);
  $("#checkout").hidden = cart.length === 0;
  $("#items").innerHTML = cart.length ? cart.map((i) => {
    const p = PRODUCTS.find((x) => x.id === i.id);
    return `<div class="item">
      <b>${p.name}</b><span class="p">${rupiah(p.price * i.qty)}</span>
      <span class="qty"><button data-dec="${p.id}" aria-label="Kurangi">−</button>${i.qty}<button data-inc="${p.id}" aria-label="Tambah">+</button></span>
      <button class="remove" data-del="${p.id}">Hapus</button>
    </div>`;
  }).join("") : '<p class="empty">Keranjang masih kosong.</p>';
  simpan();
}

function ubah(id, delta) {
  const item = cart.find((i) => i.id === id);
  if (!item) { if (delta > 0) cart.push({ id, qty: 1 }); }
  else { item.qty += delta; if (item.qty <= 0) cart = cart.filter((i) => i.id !== id); }
  tampilkanKeranjang();
}

function bukaLaci(buka) {
  $("#drawer").hidden = !buka;
  $("#scrim").hidden = !buka;
  if (buka) $("#close-cart").focus();
}

// Event
$("#chips").addEventListener("click", (e) => {
  const b = e.target.closest(".chip"); if (!b) return;
  setKategori(b.dataset.cat);
});
document.querySelectorAll(".mood").forEach((m) => m.addEventListener("click", () => {
  setKategori(m.dataset.cat);
  $("#katalog").scrollIntoView({ behavior: "smooth", block: "start" });
}));
$("#search").addEventListener("input", (e) => { cari = e.target.value; tampilkanProduk(); });
$("#sort").addEventListener("change", (e) => { urut = e.target.value; tampilkanProduk(); });
$("#grid").addEventListener("click", (e) => {
  const b = e.target.closest(".add"); if (!b) return;
  ubah(Number(b.dataset.id), 1);
  b.textContent = "Ditambahkan";
  setTimeout(() => { b.textContent = "Tambah"; }, 900);
});
$("#items").addEventListener("click", (e) => {
  const t = e.target;
  if (t.dataset.inc) ubah(Number(t.dataset.inc), 1);
  if (t.dataset.dec) ubah(Number(t.dataset.dec), -1);
  if (t.dataset.del) { cart = cart.filter((i) => i.id !== Number(t.dataset.del)); tampilkanKeranjang(); }
});
$("#open-cart").addEventListener("click", () => bukaLaci(true));
$("#close-cart").addEventListener("click", () => bukaLaci(false));
$("#scrim").addEventListener("click", () => bukaLaci(false));
document.addEventListener("keydown", (e) => { if (e.key === "Escape") bukaLaci(false); });

$("#checkout").addEventListener("submit", (e) => {
  e.preventDefault();
  const nama = $("#nama").value.trim().replace(/[<>&]/g, "");
  cart = [];
  tampilkanKeranjang();
  $("#checkout").reset();
  $("#items").innerHTML = `<p class="msg">Terima kasih, ${nama}. Pesananmu sudah kami terima.</p>`;
});
$("#contact-form").addEventListener("submit", (e) => {
  e.preventDefault();
  $("#contact-msg").textContent = "Pesanmu sudah kami terima. Kami balas dalam 1 hari kerja.";
  e.target.reset();
});

// Botol utama di hero: garis emas di atas panel biru malam
$("#hero-bottle").innerHTML = botol("Woody", "#5b8bd6", "#1b3877", { line: "#e2c27e", label: "#0e1a33" });
tampilkanProduk();
tampilkanKeranjang();
