<div dir="rtl">

<h1 align="center">تحدّي محافظات المملكة العربية السعودية</h1>

<p align="center">
لعبة تعليمية تفاعلية لاختبار معرفتك بمحافظات المملكة: اكتب اسم المحافظة لتظهر على الخريطة بلون منطقتها الإدارية.
</p>

<p align="center">
  <img src="https://img.shields.io/badge/React-18-61DAFB?logo=react&logoColor=black" alt="React 18">
  <img src="https://img.shields.io/badge/Leaflet-1.9-199900?logo=leaflet&logoColor=white" alt="Leaflet">
  <img src="https://img.shields.io/badge/Vite-PWA-646CFF?logo=vite&logoColor=white" alt="Vite PWA">
  <img src="https://img.shields.io/badge/محافظة-148-0f766e" alt="148 محافظة">
</p>

<p align="center">
  <a href="https://saleemalimohmmed.github.io/saudi-governorates-map/"><b>▶ العب الآن</b></a>
  &nbsp;·&nbsp;
  <a href="https://saleemalimohmmed.github.io/saudi-governorates-map/">saleemalimohmmed.github.io/saudi-governorates-map</a>
</p>

<p align="center">
  <a href="https://saleemalimohmmed.github.io/saudi-governorates-map/"><img src="./public/screenshot.png" alt="لقطة من اللعبة: خريطة المملكة وقد لُوّنت فيها ٦٦ محافظة بألوان مناطقها، مع لوحة الإدخال والمؤقت وتقدّم المناطق" width="900"></a>
</p>

## المزايا

- **١٤٨ محافظة** موزعة على **١٣ منطقة إدارية**، لكل منطقة لون مميز.
- **مدة التحدي قابلة للاختيار:** ١٠ أو ١٥ أو ٢٠ دقيقة، أو بدون وقت.
- **مطابقة مرنة للأسماء:** تتجاهل الفروق في الهمزات (أ/ا)، والتاء المربوطة (ة/ه)، والألف المقصورة (ى/ي)، و«ال» التعريف، والتشكيل، وكلمة «محافظة» في بداية الاسم.
- **حماية من القبول الخاطئ:** إذا كان الاسم بداية لاسم محافظة أخرى (مثل «بدر» و«بدر الجنوب») تنتظر اللعبة الضغط على Enter.
- **لوحة المناطق:** تعرض تقدّمك في كل منطقة، والضغط عليها يكبّر الخريطة على المنطقة ويعرض محافظاتها.
- **عرض الإجابات:** عند انتهاء الوقت أو إنهاء التحدي تظهر المحافظات الناقصة بالأحمر مع أسمائها.
- **حفظ التقدّم وأفضل نتيجة** لكل مدة في المتصفح.
- واجهة عربية متجاوبة تعمل على الكمبيوتر والجوال، وتدعم التثبيت كتطبيق (PWA).

## التشغيل

**١. تثبيت الحزم:**

```bash
npm install
```

**٢. تشغيل خادم التطوير:**

```bash
npm run dev
```

ثم افتح: `http://localhost:5173/saudi-governorates-map/`

**٣. بناء نسخة الإنتاج:**

```bash
npm run build
```

> المسار الأساسي للتطبيق (`base`) معرّف في `vite.config.js`. غيّره إذا نشرت التطبيق على مسار مختلف.

## هيكل المشروع

| المسار | الوصف |
| --- | --- |
| `src/App.jsx` | الصفحة الرئيسية وتخطيط الواجهة |
| `src/game/GameMap.jsx` | الخريطة وطبقات المحافظات والمناطق والأسماء |
| `src/game/Panels.jsx` | بطاقات البدء واللعب والنتيجة وقائمة المناطق |
| `src/game/useGame.js` | منطق اللعبة: المؤقت والمطابقة والحفظ |
| `src/game/arabic.js` | توحيد الكتابة العربية والأرقام والوقت |
| `public/data/governorates.json` | حدود المحافظات مع أسمائها العربية ومنطقتها |
| `public/data/regions.json` | حدود المناطق الإدارية |
| `public/data/country.json` | الحدود الخارجية للمملكة |
| `public/data/regions-meta.json` | أسماء المناطق وألوانها وعدد محافظاتها |

## البيانات

- حدود المحافظات والمناطق من [geoBoundaries](https://www.geoboundaries.org) (المستويان ADM1 وADM2)، وهي مبنية على بيانات [OpenStreetMap](https://www.openstreetmap.org/copyright) ومرخّصة بـ CC BY-SA.
- **الحدود تقريبية لأغراض تعليمية، وليست حدوداً رسمية.**
- محافظة الدمام غير موجودة في المصدر، فأُضيفت من الفراغ الذي تركته داخل المنطقة الشرقية.
- محافظتا البرك (عسير) وغامد الزناد (الباحة) نُقلتا إلى منطقتيهما الصحيحتين لأن المصدر وضعهما في منطقة خاطئة.
- حدود المناطق والمملكة ناتجة عن دمج حدود المحافظات باستخدام [mapshaper](https://github.com/mbloch/mapshaper)، لتتطابق الحدود تماماً.
- الخريطة الأساسية: Esri World Light Gray Base (بدون أسماء مدن حتى لا تكشف الإجابات).

> **تعديل أسماء المحافظات أو إضافة أسماء بديلة:** كل محافظة في `governorates.json` لها حقل `keys` يحتوي الصيغ المقبولة بعد التوحيد. يجب أن تُوحَّد أي صيغة جديدة بنفس الدالة `normalizeArabic` الموجودة في `src/game/arabic.js`.

## التقنيات المستخدمة

- [React](https://react.dev) و[Vite](https://vitejs.dev)
- [Leaflet](https://leafletjs.com) و[react-leaflet](https://react-leaflet.js.org) للخريطة
- [Tailwind CSS](https://tailwindcss.com) للتصميم
- [vite-plugin-pwa](https://vite-pwa-org.netlify.app) لميزات تطبيق الويب
- [react-confetti](https://www.npmjs.com/package/react-confetti) لاحتفال الفوز
- خط [IBM Plex Sans Arabic](https://fonts.google.com/specimen/IBM+Plex+Sans+Arabic)

## المطوّر

**Saleem Ali Mohammed Qaid**: Full-Stack Engineer & AI Researcher
[GitHub](https://github.com/SaleemAliMohmmed) · [Email](mailto:engsaleemali65@gmail.com)

</div>
