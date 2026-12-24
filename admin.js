import { app, db } from "./firebase.js";
import { areaOf } from "./areas.js?v=3";
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import { collection, doc, onSnapshot, addDoc, updateDoc, deleteDoc, getDocs, query, orderBy } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

const auth = getAuth(app);
const $ = id => document.getElementById(id);
const keys = ["name", "area", "address", "internet", "food", "hours", "price"];
let editing = null, stop = null;

$("login").onsubmit = async e => {
  e.preventDefault();
  try { await signInWithEmailAndPassword(auth, $("email").value, $("password").value); }
  catch (err) { alert("ما قدرنا ندخّلك: " + err.code); }
};
$("logout").onclick = () => signOut(auth);

onAuthStateChanged(auth, user => {
  $("login").hidden = !!user;
  $("panel").hidden = !user;
  stop?.();
  if (user) stop = onSnapshot(query(collection(db, "places"), orderBy("name")), render);
});

function button(label, action) {
  const b = document.createElement("button");
  b.className = "light";
  b.textContent = label;
  b.onclick = async () => {
    try { await action(); } catch (err) { alert("ما زبطت: " + (err.code || err.message)); }
  };
  return b;
}

function render(snap) {
  $("places").replaceChildren(...snap.docs.map(d => {
    const box = document.createElement("div");
    box.className = "box";
    const title = document.createElement("b");
    title.textContent = d.data().name;
    const row = document.createElement("div");
    row.className = "row";
    const comments = document.createElement("div");
    row.append(
      button("تعديل", () => {
        editing = d.id;
        for (const k of keys) $(k).value = d.data()[k] || "";
        $("area").value = areaOf(d.data().area);
        $("photo").value = $("extra").value = "";
        showThumbs(d.id);
        $("formTitle").textContent = "تعديل: " + d.data().name;
        $("placeForm").scrollIntoView();
      }),
      button("التعليقات", () => showComments(d.id, comments)),
      button("حذف", async () => {
        if (!confirm("متأكد بدك تحذف " + d.data().name + "؟")) return;
        const all = await getDocs(collection(db, "places", d.id, "comments"));
        await Promise.all(all.docs.map(c => deleteDoc(c.ref)));
        const photos = await getDocs(collection(db, "places", d.id, "photos"));
        await Promise.all(photos.docs.map(x => deleteDoc(x.ref)));
        await deleteDoc(d.ref);
      })
    );
    box.append(title, row, comments);
    return box;
  }));
}

async function showThumbs(id) {
  $("thumbs").replaceChildren();
  const all = await getDocs(collection(db, "places", id, "photos"));
  if (editing !== id) return;
  $("thumbs").replaceChildren(...all.docs.map(x => {
    const fig = document.createElement("figure");
    const img = document.createElement("img");
    img.src = x.data().image;
    const del = button("حذف", async () => {
      await deleteDoc(x.ref);
      fig.remove();
      await updateDoc(doc(db, "places", id), { photoCount: $("thumbs").children.length });
    });
    del.type = "button";
    fig.append(img, del);
    return fig;
  }));
}

async function showComments(id, container) {
  const all = await getDocs(collection(db, "places", id, "comments"));
  container.replaceChildren(...all.docs.map(c => {
    const el = document.createElement("div");
    el.className = "box";
    el.textContent = `${c.data().name}: ${c.data().text} `;
    el.append(button("حذف التعليق", async () => { await deleteDoc(c.ref); el.remove(); }));
    return el;
  }));
  if (!all.size) container.textContent = "ما في تعليقات.";
}

// تصغير الصورة قبل الحفظ
async function shrink(file) {
  const url = URL.createObjectURL(file);
  const img = new Image();
  img.src = url;
  await img.decode();
  let size = 1000, quality = 0.75, out;
  do {
    const scale = Math.min(1, size / Math.max(img.width, img.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.round(img.width * scale);
    canvas.height = Math.round(img.height * scale);
    canvas.getContext("2d").drawImage(img, 0, 0, canvas.width, canvas.height);
    out = canvas.toDataURL("image/jpeg", quality);
    size *= 0.85;
  } while (out.length > 150000);
  URL.revokeObjectURL(url);
  return out;
}

function reset() {
  editing = null;
  $("placeForm").reset();
  $("thumbs").replaceChildren();
  $("formTitle").textContent = "إضافة مكان";
}
$("cancel").onclick = reset;

$("placeForm").onsubmit = async e => {
  e.preventDefault();
  $("save").disabled = true;
  try {
    const data = Object.fromEntries(keys.map(k => [k, $(k).value.trim()]));
    const file = $("photo").files[0];
    if (file) data.image = await shrink(file);
    const extra = [];
    for (const f of $("extra").files) extra.push(await shrink(f));
    let id = editing;
    if (id) await updateDoc(doc(db, "places", id), data);
    else id = (await addDoc(collection(db, "places"), data)).id;
    editing = id; // إذا فشلت صورة، الحفظ التاني ما بيكرر المكان
    if (extra.length) {
      for (const image of extra) await addDoc(collection(db, "places", id, "photos"), { image });
      const count = (await getDocs(collection(db, "places", id, "photos"))).size;
      await updateDoc(doc(db, "places", id), { photoCount: count });
    }
    reset();
    alert("انحفظ");
  } catch (err) {
    alert("ما انحفظ: " + (err.code || err.message));
  }
  $("save").disabled = false;
};
