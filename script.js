const db =
  SUPABASE_URL && window.supabase
    ? supabase.createClient(SUPABASE_URL, SUPABASE_KEY)
    : null;
const $ = (s) => document.querySelector(s),
  $$ = (s) => document.querySelectorAll(s);
KEGIATAN.forEach(([f, j, d], i) => {
  const k = document.createElement("button");
  k.className = "kartu r";
  k.style.setProperty("--i", i % 3);
  k.innerHTML = `<img src="img/${f}.jpg" alt="${j}" loading="lazy"><h3>${j}</h3><p>${d}</p>`;
  k.onclick = () => {
    const g = k.querySelector("img"),
      m = $("dialog img");
    g.style.viewTransitionName = "foto";
    ubah(() => {
      g.style.viewTransitionName = "";
      m.style.viewTransitionName = "foto";
      m.src = g.src;
      m.alt = j;
      $("dialog h3").textContent = j;
      $("dialog p").textContent = d;
      $("dialog").showModal();
    });
    $("dialog").onclose = () => (m.style.viewTransitionName = "");
  };
  $(".galeri").append(k);
});
function ubah(fn) {
  document.startViewTransition ? document.startViewTransition(fn) : fn();
}
$("#tutup").onclick = () => ubah(() => $("dialog").close());
// judul per huruf
let n = 0;
$$("h1 span").forEach(
  (s) =>
    (s.innerHTML = s.textContent
      .split(" ")
      .map(
        (w) =>
          "<b>" +
          [...w].map((c) => `<i style="--n:${n++}">${c}</i>`).join("") +
          "</b>",
      )
      .join(" ")),
);
// animasi masuk & keluar, dua arah scroll
const io = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting)
        e.target.style.setProperty(
          "--y",
          e.boundingClientRect.top < 0 ? "-50px" : "50px",
        );
      e.target.classList.toggle("tampil", e.isIntersecting);
    }),
  { threshold: 0.08 },
);
$$(".r,h1").forEach((e) => io.observe(e));
// pil menu yang morph mengikuti bagian aktif
const pil = $(".pil");
const nav = new IntersectionObserver(
  (es) =>
    es.forEach((e) => {
      if (!e.isIntersecting) return;
      const a = $(`.menu a[href="#${e.target.id}"]`);
      pil.style.width = a ? a.offsetWidth + "px" : "0";
      if (a) pil.style.left = a.offsetLeft + "px";
    }),
  { rootMargin: "-50% 0px -50%" },
);
$$("header,section").forEach((s) => nav.observe(s));
$("#buka").onclick = () => $(".menu").classList.toggle("buka");
$$(".menu a").forEach(
  (a) => (a.onclick = () => $(".menu").classList.remove("buka")),
);
// komentar
let total = 0;
function tampilkan(c, baru) {
  const li = document.createElement("li");
  if (baru) li.className = "baru";
  const a = document.createElement(c.foto ? "img" : "span");
  a.className = "ava";
  c.foto
    ? ((a.src = c.foto), (a.alt = ""))
    : (a.textContent = c.nama[0].toUpperCase());
  const t = document.createElement("div"),
    b = document.createElement("b"),
    w = document.createElement("small"),
    p = document.createElement("p");
  b.textContent = c.nama + " ";
  w.textContent = new Date(c.created_at).toLocaleDateString("id-ID");
  p.textContent = c.isi;
  t.append(b, w, p);
  li.append(a, t);
  $("#daftar").prepend(li);
  $("#jml").textContent = `(${++total})`;
}
if (db)
  db.from("komentar")
    .select("*")
    .order("created_at", { ascending: false })
    .limit(100)
    .then(({ data, error }) =>
      error
        ? ($("#fk [role=status]").textContent = "Komentar gagal dimuat.")
        : data.reverse().forEach((c) => tampilkan(c)),
    );
function kirim(id, aksi) {
  const f = $(id);
  f.onsubmit = async (e) => {
    e.preventDefault();
    const s = f.querySelector("[role=status]"),
      b = f.querySelector(".btn");
    if (!db) {
      s.textContent = "Supabase belum disambungkan, jadi belum terkirim.";
      return;
    }
    b.disabled = true;
    s.textContent = "Mengirim…";
    try {
      await aksi(Object.fromEntries(new FormData(f)));
      f.reset();
      s.textContent = "Terkirim ✓";
    } catch (x) {
      s.textContent =
        "Gagal terkirim. Periksa koneksi atau ukuran foto, lalu coba lagi.";
    }
    b.disabled = false;
  };
}
kirim("#fp", async ({ nama, email, pesan }) => {
  const { error } = await db.from("pesan").insert({ nama, email, pesan });
  if (error) throw error;
});
kirim("#fk", async ({ nama, isi, foto }) => {
  let url = null;
  if (foto.size) {
    const path = crypto.randomUUID() + "." + foto.type.split("/")[1];
    const { error } = await db.storage.from("avatar").upload(path, foto);
    if (error) throw error;
    url = db.storage.from("avatar").getPublicUrl(path).data.publicUrl;
  }
  const { data, error } = await db
    .from("komentar")
    .insert({ nama, isi, foto: url })
    .select()
    .single();
  if (error) throw error;
  tampilkan(data, true);
});
// animasi keluar halaman
$$("a[target]").forEach((a) =>
  a.addEventListener("click", () => {
    document.body.classList.add("pergi");
    setTimeout(() => document.body.classList.remove("pergi"), 700);
  }),
);
