<!doctype html>
<html lang="ar" dir="rtl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex">
<title>لوحة تحكم مكاني</title>
<link rel="stylesheet" href="style.css?v=2">
</head>
<body>
<main>
  <h2>لوحة التحكم</h2>
  <form id="login">
    <input id="email" type="email" placeholder="الإيميل" required>
    <input id="password" type="password" placeholder="كلمة السر" required>
    <button>دخول</button>
  </form>

  <section id="panel" hidden>
    <button id="logout" class="light">خروج</button>
    <form id="placeForm">
      <h3 id="formTitle">إضافة مكان</h3>
      <input id="name" placeholder="اسم المكان" required>
      <input id="area" placeholder="المنطقة">
      <input id="address" placeholder="العنوان">
      <input id="internet" placeholder="الإنترنت">
      <input id="food" placeholder="سياسة الأكل والشرب">
      <input id="hours" placeholder="أوقات الدوام">
      <input id="price" placeholder="السعر">
      <label>قسم السعر
        <select id="priceType" required>
          <option value="">اختاري…</option>
          <option value="free">مجاني</option>
          <option value="low">أقل من 50</option>
          <option value="high">50 وأكثر</option>
        </select>
      </label>
      <label class="check"><input id="foodOk" type="checkbox"> مسموح الأكل</label>
      <label>صورة المكان <input id="photo" type="file" accept="image/*"></label>
      <div class="row">
        <button id="save">حفظ</button>
        <button type="button" id="cancel" class="light">إلغاء</button>
      </div>
    </form>
    <h3>الأماكن</h3>
    <div id="places"></div>
  </section>
</main>
<script type="module" src="admin.js?v=2"></script>
</body>
</html>
