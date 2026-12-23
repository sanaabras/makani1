import { db } from "./firebase.js";
import { collection, doc, onSnapshot, addDoc, query, orderBy, serverTimestamp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const $ = id => document.getElementById(id);
const fields = { area: "المنطقة", address: "العنوان", internet: "الإنترنت", food: "الأكل والشرب", hours: "الدوام", price: "السعر" };
let places = new Map(), current = null, stopComments = null;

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
  $("dImg").hidden = !p.image;
  if (p.image) $("dImg").src = p.image;
  $("dInfo").textContent = Object.entries(fields)
    .map(([key, label]) => `${label}: ${p[key] || "—"}`).join("\n");
}

function open(id) {
  stopComments?.();
  current = id;
  renderDetails();
  show("details");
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

onSnapshot(query(collection(db, "places"), orderBy("name")), snap => {
  places = new Map(snap.docs.map(d => [d.id, d.data()]));
  $("status").textContent = places.size ? "" : "لسا ما في أماكن.";
  $("places").replaceChildren(...[...places].map(([id, p]) => {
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
    card.onclick = () => open(id);
    return card;
  }));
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
