# جسر التفكير — Thinking Bridge v14.1.0 (Android Native & Neural Voice Release)

**التحميل المباشر / Live Web PWA:** https://tb-eg.vercel.app
**Android APK:** `ThinkingBridge-v14.1.0.apk` (42.18 MB / `versionCode 14001`)
**Download URL:** https://github.com/AmrSherifCodes/Arabic-English-Thinking-Bridge/releases/download/v14.1.0/ThinkingBridge-v14.1.0.apk
**SHA-256:** `5A8961ECA0B9E546BB15BFEF5E9D9BE52E2D1B425FE41F025C24A03482B3CCF9`

## أبرز التحديثات (v14.1.0)
- **249 مقطع صوتي عصبي أوفلاين (عامية مصرية + إنجليزي):** دمج حزمة الصوت العصبي الكاملة (`public/audio/` + `manifest.json`) داخل ملف الـ APK للعمل 100% بدون إنترنت.
- **تجربة أندرويد أصلية (Bottom Sheets & Haptics):** قوائم سفلية سلسة واستجابات لمسية أصلية على أجهزة أندرويد.
- **تصفح المصحف بالسحب (Mushaf RTL Swipe):** تقليب طبيعي لصفحات مصحف المدينة بالسحب يميناً ويساراً بما يتوافق مع اتجاه القراءة العربي.
- **زر الخروج لكروم من تيك توك (TikTok Chrome Escape Hatch):** حل فوري للخروج من متصفح تيك توك الداخلي وفتح التطبيق بسلاسة في Chrome.
- **تعافي تلقائي من الكاش القديم (Stale-Chunk Auto-Recovery):** إعادة تحميل ذكية وآمنة تلقائياً عند تحديث الملفات بعد النشر لمنع أخطاء الشاشة البيضاء.

## English Highlights (v14.1.0)
- **249 Bundled Offline Neural Voice MP3 Clips:** Egyptian Arabic & English neural audio pack bundled directly inside the APK for 100% offline playback.
- **Native Android Bottom Sheets & Haptics:** Smooth native-feel bottom sheets and tactile haptic feedback across Android interactions.
- **Mushaf RTL Swipe:** Natural right-to-left touch swipe pagination for the Madani Mushaf.
- **TikTok Chrome Escape Hatch:** Seamless prompt and deep-link escape out of TikTok's in-app WebView into Chrome.
- **Stale-Chunk Auto-Recovery:** Automatic recovery from stale lazy-loaded chunk errors after deployments.

---

# جسر التفكير — Thinking Bridge v13.0.0

**التحميل المباشر / Live Web PWA:** https://tb-eg.vercel.app
**Android APK:** `ThinkingBridge-v13.0.0.apk` (38.48 MB)
**SHA-256:** `D6D5BA3BFABD82F03188203A55439333C82CB843C75D582FEFF3D88DC85A1E4B`

---

## أبرز التحديثات (بالعربي)

### 1. تطبيق على مقاسك — بدون زحمة (Personalized Modular Home)
- شاشة بداية هادئة تختار منها الأقسام اللي تهمك فقط (**اللغات**، **القرآن الكريم**، **صحيح البخاري**، **النحو**، **محو الأمية**) مع فتح مباشر لو اخترت قسم واحد.
- زر **+ الأقسام** موحّد في كل الصفحات للتبديل أو إضافة أقسام في أي وقت، مع تحميل كسول (React.lazy) لكل قسم عشان التطبيق يفضل خفيف وسريع.
- توحيد الهيدر وسهم الرجوع الصحيح للعربي (→) في كل الأقسام الخمسة وإزالة التكرار والزحمة البصرية.

### 2. محراب القرآن الكريم — مصحف بالصفحة ومقرئ حتمي بدون ذكاء اصطناعي
- **تصفح بالصفحة (مصحف المدينة):** وداعاً للتعليق عند فتح السور الطويلة مثل البقرة وآل عمران، مع كاش فوري للصور والصفحات.
- **المقرئ الحتمي (صفر ذكاء اصطناعي / صفر هلوسة):** حلقة تحفيظ مبرمجة بدقة (قراءة الشيخ مرتين ← فجوة صمت تلقائية محسوبة من مدة الآية للتسميع مع عداد و+3 ثواني وتخطي ← قراءة ثالثة للتصحيح الفوري) + ربط الآيات التلقائي.
- **خط Amiri Quran مدمج أوفلاين + علامات الوقف:** اختفاء مربعات ▯ تماماً مع دليل مبسط لـ **علامات الوقف** (م، لا، قلى، صلى، ج، ۛ) بالمصري، ومُظلّل تجويد اختياري (قلقلة، نون ساكنة وتنوين، مد)، وحارس المتشابهات، وجدول المراجعة الثلاثي (جديد / ربط / مراجعة).
- **وضع القراءة النهاري الدافئ (60fps):** تحسين التباين في إعدادات المصحف، منع تداخل مشغل الصوت المصغّر مع أزرار التنقل، وتثبيت زر رقم الصفحة في سطر واحد.

### 3. ستوديو الكتابة بملء الشاشة (محو الأمية)
- تحويل المرحلة الأولى (الحروف وأصواتها) إلى لوحة رسم كاملة تملأ الشاشة (100dvh) بدون سكرول، مع أزرار تراجع ومسح وحجم القلم واختيار الحرف.
- إصلاح تحميل خط الحروف قبل الرسم (بدون مربعات □)، عرض الحركات على دائرة منقوطة (◌َ / ◌ِ / ◌ْ)، وتصحيح مثال السكون إلى **قَلْب**.

### 4. إصلاحات شاملة (صحيح البخاري واللغات)
- إصلاح استخراج اسم الصحابي في **حديث اليوم** بحيث لا يقتطع بداية متن الحديث.
- القضاء على جميع مربعات الخطوط المفقودة (□) في الإعدادات ومسار اللغات، وإزالة البطاقات المكررة.

---

## English Release Notes (v13.0.0)

- **User-Owned Modular Launcher:** First-launch module picker (	b.selectedModules.v1), single-module auto-open, unified RTL headers with + الأقسام switcher, and React.lazy per-module code splitting.
- **Zero-AI Deterministic Quran Engine (/quran):** Authentic page-by-page Madinah Mushaf pagination, instant in-memory + IndexedDB surah caching, hardcoded 2-play → auto-duration silent gap → 3rd confirmation Muqri loop with auto-chaining, bundled offline Amiri Quran woff2 fonts (zero ▯ boxes), interactive علامات الوقف guide, optional Unicode Tajweed highlights, Mutashabihat side-by-side diff, 3-bucket Hifz tracker, and 60fps flat Light Mode with fixed modal contrast and mini-player clearance.
- **Full-Screen 100dvh Literacy Studio (/literacy):** Edge-to-edge tracing canvas with document.fonts.ready draw guard, Undo/Clear/Brush controls, dotted-circle diacritics (◌َ / ◌ِ / ◌ْ), and fixed Sukun example (قَلْب).
- **Global Polish:** Eliminated all missing-glyph □ boxes, fixed Bukhari الصحابي: narrator parsing, removed duplicated /languages cards, and verified clean TypeScript + Vite production builds.