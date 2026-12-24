import { db } from "./firebase.js";
import { areaOf } from "./areas.js?v=3";
import { collection, doc, onSnapshot, getDocs, addDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
const fields = { area: "المنطقة", address: "العنوان", internet: "الإنترنت", food: "الأكل والشرب", hours: "الدوام", price: "السعر" };
let places = new Map(), current = null, stopComments = null, filter = "all";

// المفضلة محفوظة على جهاز الزائر فقط
let favs = new Set();
try { favs = new Set(JSON.parse(localStorage.getItem("favs") || "[]")); } catch {}
function toggleFav(id) {
  favs.has(id) ? favs.delete(id) : favs.add(id);
  try { localStorage.setItem("favs", JSON.stringify([...favs])); } catch {}
  renderList();
  if (current) renderDetails();
}

function show(section) {
  for (const s of ["home", "list", "details"]) $(s).hidden = s !== section;
  window.scrollTo(0, 0);
}
$("more").onclick = () => show("list");
$("back").onclick = () => { stopComments?.(); current = null; show("list"); };

function renderDetails() {
  const p = places.get(current);
  if (!p) return $("back").click();
  $("dName").textContent = p.name;
  $("dFav").textContent = favs.has(current) ? "♥ بالمفضلة (إزالة)" : "♡ أضف للمفضلة";
  $("dImg").hidden = !p.image;
  if (p.image) $("dImg").src = p.image;
  $("dInfo").replaceChildren(...Object.entries(fields).map(([key, label]) => {
    const line = document.createElement("div");
    line.className = "line";
    const title = document.createElement("b");
    title.textContent = label + ": ";
    line.append(title, p[key] || "—");
    return line;
  }));
}

// الصور الإضافية ما بتنزل إلا إذا الزائر طلبها
async function loadPhotos(id) {
  $("gallery").replaceChildren();
  $("morePhotos").hidden = !places.get(id)?.photoCount;
  $("morePhotos").onclick = async () => {
    try {
      const all = await getDocs(collection(db, "places", id, "photos"));
      if (current !== id) return;
      $("gallery").replaceChildren(...all.docs.map(d => {
        const img = document.createElement("img");
        img.src = d.data().image;
        img.alt = places.get(id)?.name || "";
        return img;
      }));
      $("morePhotos").hidden = true;
    } catch { alert("ما فتحت الصور، جرّب مرة تانية."); }
  };
}

$("dFav").onclick = () => toggleFav(current);

function open(id) {
  stopComments?.();
  current = id;
  renderDetails();
  show("details");
  loadPhotos(id);
  $("comments").replaceChildren();
  const q = query(collection(db, "places", id, "comments"), orderBy("createdAt", "desc"));
  stopComments = onSnapshot(q, snap => {
    $("comments").replaceChildren(...snap.docs.map(d => {
      const el = document.createElement("div");
      el.className = "box";
      el.textContent = `${d.data().name}: ${d.data().text}`;
      return el;
    }));
  });
}

function matches(id, p) {
  if (filter === "all") return true;
  if (filter === "fav") return favs.has(id);
  return areaOf(p.area) === filter;
}

function renderList() {
  $("places").replaceChildren(...[...places].filter(([id, p]) => matches(id, p)).map(([id, p]) => {
    const card = document.createElement("div");
    card.className = "card";
    if (p.image) {
      const img = document.createElement("img");
      img.src = p.image;
      img.alt = p.name;
      card.append(img);
    }
    const name = document.createElement("p");
    name.textContent = p.name;
    card.append(name);
    const heart = document.createElement("button");
    heart.className = "fav";
    heart.textContent = favs.has(id) ? "♥" : "♡";
    heart.setAttribute("aria-label", "المفضلة");
    heart.onclick = e => { e.stopPropagation(); toggleFav(id); };
    card.append(heart);
    card.onclick = () => open(id);
    return card;
  }));
  $("status").textContent = $("places").children.length ? "" : (places.size ? "ما في أماكن بهالقسم." : "لسا ما في أماكن.");
}

for (const b of $("tabs").children) b.onclick = () => {
  filter = b.dataset.f;
  for (const x of $("tabs").children) x.classList.toggle("on", x === b);
  renderList();
};

onSnapshot(query(collection(db, "places"), orderBy("name")), snap => {
  places = new Map(snap.docs.map(d => [d.id, d.data()]));
  renderList();
  if (current) renderDetails();
}, () => { $("status").textContent = "تعذّر التحميل، جرّب مرة تانية."; });

$("commentForm").onsubmit = async e => {
  e.preventDefault();
  const form = e.target;
  const name = form.elements.namedItem("name").value.trim();
  const text = form.elements.text.value.trim();
  if (!name || !text) return;
  try {
    await addDoc(collection(db, "places", current, "comments"), { name, text, createdAt: serverTimestamp() });
    form.reset();
  } catch {
    alert("ما انبعت التعليق، جرّب مرة تانية.");
  }
};
