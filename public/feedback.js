// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// CSP-compliant external script for /feedback (zero inline JS)

(function () {
  'use strict';

  var COPY = {
    ar: {
      dir: 'rtl',
      lang: 'ar',
      toggleLabel: 'English',
      backHome: '← العودة للتطبيق',
      badge: 'بوابة المختبرين · بدون تسجيل دخول',
      title: 'شاركنا ملاحظاتك عن جسر التفكير',
      subtitle: 'هل لاحظت خطأ أو لديك اقتراح لتحسين التطبيق على أندرويد أو الويب؟ أرسل ملاحظتك مباشرة لفريق التطوير بدون أي حساب.',
      catLabel: 'نوع الملاحظة',
      catBug: 'مشكلة تقنية / خطأ',
      catUx: 'تصميم أو سهولة استخدام',
      catQuran: 'القرآن الكريم / التلاوة',
      catLang: 'الدروس / القاموس / النطق',
      catIdea: 'اقتراح ميزة جديدة',
      platLabel: 'الجهاز / المنصة',
      platAndroidPlay: 'أندرويد (Google Play)',
      platAndroidWeb: 'أندرويد (متصفح / PWA)',
      platIos: 'آيفون / آيباد (iOS)',
      platDesktop: 'كمبيوتر (ويب)',
      screenLabel: 'الشاشة أو القسم (اختياري)',
      screenPlaceholder: 'مثال: القرآن الكريم، القاموس، الدروس...',
      msgLabel: 'اشرح الملاحظة أو المشكلة *',
      msgPlaceholder: 'اكتب ما حدث بالتفصيل أو اقتراحك...',
      nameLabel: 'اسمك أو لقبك (اختياري)',
      namePlaceholder: 'مثال: أحمد',
      optInLabel: 'اعرض اسمي في لوحة شرف المختبرين (اختياري)',
      submitBtn: 'إرسال الملاحظة',
      sendingBtn: 'جاري الإرسال...',
      privacyHint: 'نحن لا نجمع أي بيانات شخصية أو بريد إلكتروني — يتم تنقية الرسائل تلقائياً من أي معلومات خاصة قبل الحفظ.',
      privacyLink: 'سياسة الخصوصية',
      errEmpty: 'يرجى كتابة ملاحظتك (5 أحرف على الأقل) قبل الإرسال.',
      errOffline: '📡 لا يوجد اتصال بالإنترنت حالياً. أعد المحاولة عند عودة الاتصال.',
      errRateLimit: 'تم إرسال عدة ملاحظات مؤخراً. يرجى الانتظار قليلاً ثم المحاولة مرة أخرى.',
      errGeneric: 'تعذر إرسال الملاحظة حالياً. يرجى المحاولة مرة أخرى بعد لحظات.',
      okSent: '✅ شكراً لك! تم استلام ملاحظتك بنجاح. رقم المرجع: '
    },
    en: {
      dir: 'ltr',
      lang: 'en',
      toggleLabel: 'العربية',
      backHome: '← Back to App',
      badge: 'Tester Feedback · No Sign-In Required',
      title: 'Share Feedback on Thinking Bridge',
      subtitle: 'Spotted a bug or have an idea for Android or Web? Send it straight to the developer — zero account or login needed.',
      catLabel: 'Feedback Type',
      catBug: 'Bug / Technical Issue',
      catUx: 'Design or Usability',
      catQuran: 'Holy Quran / Recitation',
      catLang: 'Lessons / Dictionary / Audio',
      catIdea: 'Feature Suggestion',
      platLabel: 'Device / Platform',
      platAndroidPlay: 'Android (Google Play)',
      platAndroidWeb: 'Android (Browser / PWA)',
      platIos: 'iPhone / iPad (iOS)',
      platDesktop: 'Desktop (Web)',
      screenLabel: 'Screen or Section (optional)',
      screenPlaceholder: 'e.g. Quran, Dictionary, Learning Path...',
      msgLabel: 'Describe your feedback or issue *',
      msgPlaceholder: 'Tell us what happened or what we can improve...',
      nameLabel: 'Your name or nickname (optional)',
      namePlaceholder: 'e.g. Omar',
      optInLabel: 'Show my name on the Bug Hunters honor board (optional)',
      submitBtn: 'Send Feedback',
      sendingBtn: 'Sending...',
      privacyHint: 'We collect zero personal data or emails — messages are automatically scrubbed for private info before saving.',
      privacyLink: 'Privacy Policy',
      errEmpty: 'Please write at least 5 characters before submitting.',
      errOffline: '📡 You are currently offline. Please try again once connected.',
      errRateLimit: 'Too many submissions recently. Please wait a few minutes and try again.',
      errGeneric: 'Could not send feedback right now. Please try again shortly.',
      okSent: '✅ Thank you! Your feedback has been received. Reference ID: '
    }
  };

  var currentLang = 'ar';
  try {
    var navLang = (navigator.language || '').toLowerCase();
    if (navLang && !navLang.startsWith('ar')) {
      currentLang = 'en';
    }
  } catch (e) {}

  var form = document.getElementById('feedbackForm');
  var langToggle = document.getElementById('langToggle');
  var submitBtn = document.getElementById('submitBtn');
  var statusBox = document.getElementById('statusBox');
  var screenInput = document.getElementById('screen');
  var messageInput = document.getElementById('message');
  var hunterNameInput = document.getElementById('hunterName');
  var optInCheckbox = document.getElementById('optInLeaderboard');
  var categorySelect = document.getElementById('category');
  var platformSelect = document.getElementById('platform');

  function applyLanguage(lang) {
    currentLang = lang === 'en' ? 'en' : 'ar';
    var dict = COPY[currentLang];
    document.documentElement.lang = dict.lang;
    document.documentElement.dir = dict.dir;

    var nodes = document.querySelectorAll('[data-i18n]');
    for (var i = 0; i < nodes.length; i += 1) {
      var key = nodes[i].getAttribute('data-i18n');
      if (key && dict[key]) {
        nodes[i].textContent = dict[key];
      }
    }

    if (langToggle) langToggle.textContent = dict.toggleLabel;
    if (screenInput) screenInput.placeholder = dict.screenPlaceholder;
    if (messageInput) messageInput.placeholder = dict.msgPlaceholder;
    if (hunterNameInput) hunterNameInput.placeholder = dict.namePlaceholder;
  }

  function showStatus(kind, text) {
    if (!statusBox) return;
    statusBox.className = 'status ' + kind;
    statusBox.textContent = text;
  }

  if (langToggle) {
    langToggle.addEventListener('click', function () {
      applyLanguage(currentLang === 'ar' ? 'en' : 'ar');
    });
  }

  applyLanguage(currentLang);

  if (form) {
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      var dict = COPY[currentLang];

      var msg = messageInput ? messageInput.value.trim() : '';
      if (msg.length < 5) {
        showStatus('err', dict.errEmpty);
        return;
      }

      if (typeof navigator !== 'undefined' && navigator.onLine === false) {
        showStatus('err', dict.errOffline);
        return;
      }

      var category = categorySelect ? categorySelect.value : 'bug';
      var platform = platformSelect ? platformSelect.value : 'web';
      var screen = screenInput ? screenInput.value.trim() : '';
      var hunterName = hunterNameInput ? hunterNameInput.value.trim() : '';
      var optIn = Boolean(optInCheckbox && optInCheckbox.checked && hunterName.length >= 2);
      var darkScheme = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;

      var payload = {
        appVersion: '17.3.0',
        platform: platform,
        viewportWidth: window.innerWidth || 0,
        route: screen ? '/feedback/' + screen.slice(0, 60) : '/feedback',
        theme: darkScheme ? 'dark' : 'light',
        perfMode: 'feedback-form',
        hunterName: optIn ? hunterName : undefined,
        optInLeaderboard: optIn,
        errors: [
          {
            source: 'manual',
            message: '[' + category + '] ' + msg.slice(0, 220),
            stack: msg.length > 220 ? msg.slice(0, 750) : (screen ? 'Section: ' + screen : ''),
            route: screen ? '/feedback/' + screen.slice(0, 60) : '/feedback',
            timestamp: new Date().toISOString()
          }
        ]
      };

      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = dict.sendingBtn;
      }

      fetch('/api/report-error', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      })
        .then(function (res) {
          return res.json().catch(function () { return null; }).then(function (data) {
            return { status: res.status, ok: res.ok, data: data };
          });
        })
        .then(function (result) {
          if (result.status === 429) {
            showStatus('err', dict.errRateLimit);
            return;
          }
          if (!result.ok || !result.data || !result.data.ok) {
            showStatus('err', dict.errGeneric);
            return;
          }
          showStatus('ok', dict.okSent + (result.data.reportId || 'OK'));
          if (messageInput) messageInput.value = '';
          if (screenInput) screenInput.value = '';
        })
        .catch(function () {
          showStatus('err', dict.errOffline);
        })
        .finally(function () {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = COPY[currentLang].submitBtn;
          }
        });
    });
  }
})();
