import React, { useState, useEffect } from 'react';
import {
  X,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Layers,
  Settings,
  Sparkles,
  CheckCircle2,
  Volume2,
  Compass,
  ShieldCheck,
  GraduationCap,
} from 'lucide-react';

export type TabId = 'lesson' | 'flashcards' | 'voice' | 'preferences';

export interface TabTutorialModalProps {
  isOpen: boolean;
  onClose: () => void;
  language: 'english' | 'arabic';
  initialTab?: TabId;
}

interface Step {
  title: { en: string; ar: string };
  desc: { en: string; ar: string };
  icon: React.ReactNode;
  proTip?: { en: string; ar: string };
  bulletPoints?: { en: string; ar: string }[];
}

interface TabGuide {
  id: TabId;
  label: { en: string; ar: string };
  icon: React.ReactNode;
  badge: { en: string; ar: string };
  steps: Step[];
}

const TAB_GUIDES: Record<TabId, TabGuide> = {
  lesson: {
    id: 'lesson',
    label: { en: 'Learning Path', ar: 'المسار واللغات' },
    icon: <BookOpen className="w-4 h-4" />,
    badge: { en: '6 Full Offline Languages', ar: '٦ لغات كاملة بدون إنترنت' },
    steps: [
      {
        icon: <Compass className="w-6 h-6" />,
        title: { en: '1. Pick Your Language Anytime', ar: '١. اختار لغتك في أي وقت' },
        desc: {
          en: 'Tap the language button in the top bar to switch between English, French, German, Italian, Spanish, and Turkish—all with full beginner-to-advanced paths.',
          ar: 'اضغط على زرار اللغة في الشريط العلوي عشان تبدّل بين الإنجليزي والفرنساوي والألماني والإيطالي والإسباني والتركي — كلهم بمسارات كاملة من الصفر لحد الاحتراف.',
        },
        proTip: {
          en: 'Your progress in each language is saved separately on your device.',
          ar: 'تقدّمك في كل لغة بيتحفظ لوحده على جهازك من غير ما يضيع لما تبدّل لغة.',
        },
      },
      {
        icon: <Sparkles className="w-6 h-6" />,
        title: { en: '2. Think Directly, Not Word-for-Word', ar: '٢. فكّر بالمعنى مش بالترجمة الحرفية' },
        desc: {
          en: 'Each level walks you through four short steps: see how the language thinks, practice key cards & sentences, try a real-life mini dialogue, and pass a quick recall check.',
          ar: 'كل مستوى متقسم ٤ خطوات خفيفة: تفهم فكرة اللغة، تتدرب على الكلمات والجمل، تعيش حوار حقيقي قصير، وتختبر نفسك في الآخر.',
        },
        bulletPoints: [
          { en: 'Short 3-minute sessions that fit any day', ar: 'جلسات قصيرة ٣ دقايق تناسب أي وقت في يومك' },
          { en: 'Clear Arabic pronunciation hints for every word', ar: 'نطق واضح ومبسط لكل كلمة وجملة' },
        ],
      },
    ],
  },
  flashcards: {
    id: 'flashcards',
    label: { en: 'Cards & Practice', ar: 'البطاقات والمراجعة' },
    icon: <Layers className="w-4 h-4" />,
    badge: { en: 'Smart Review', ar: 'مراجعة ذكية وسريعة' },
    steps: [
      {
        icon: <Layers className="w-6 h-6" />,
        title: { en: '1. Flip & Recall Naturally', ar: '١. اقلب البطاقة واختبر ذاكرتك' },
        desc: {
          en: 'Look at the Arabic meaning, say the sentence out loud in your head, then tap the card to flip and listen to the pronunciation.',
          ar: 'اقرأ المعنى، حاول تفتكر الجملة في دماغك، وبعدين اضغط على البطاقة عشان تقلبها وتسمع النطق الصح.',
        },
      },
      {
        icon: <Volume2 className="w-6 h-6" />,
        title: { en: '2. Save Words to Your Word Bank', ar: '٢. احفظ كلماتك المهمة' },
        desc: {
          en: 'Any word you save stays in your Personal Word Bank so you can review it offline whenever you want.',
          ar: 'أي كلمة تحفظها بتفضل في «بنك الكلمات الشخصي» عشان تراجعها في أي وقت حتى من غير نت.',
        },
      },
    ],
  },
  voice: {
    id: 'voice',
    label: { en: 'Sections & Kids', ar: 'الأقسام والقرآن وكي جي' },
    icon: <GraduationCap className="w-4 h-4" />,
    badge: { en: 'One Calm Home for the Family', ar: 'مكان واحد هادي لكل العيلة' },
    steps: [
      {
        icon: <Compass className="w-6 h-6" />,
        title: { en: '1. Open "Sections" Anytime', ar: '١. زرار «الأقسام» في الشريط العلوي' },
        desc: {
          en: 'Tap "Sections" at the top corner to jump directly to Languages, Holy Quran, Sahih al-Bukhari, Arabic Grammar, Literacy & KG, or Science+.',
          ar: 'من زرار «الأقسام» فوق تقدر تنتقل بضغطة واحدة بين اللغات، القرآن الكريم، صحيح البخاري، النحو، محو الأمية وكي جي، وعلوم+.',
        },
      },
      {
        icon: <Volume2 className="w-6 h-6" />,
        title: { en: '2. Kids Tracing & Audio', ar: '٢. استوديو الأطفال ومحو الأمية' },
        desc: {
          en: 'In Literacy & KG, children can listen to clear Arabic letter sounds and trace letters directly on screen with gentle feedback.',
          ar: 'في قسم محو الأمية وكي جي، الأطفال يقدروا يسمعوا صوت الحرف والكلمة بوضوح ويرسموا الحرف بإيديهم على الشاشة خطوة بخطوة.',
        },
      },
    ],
  },
  preferences: {
    id: 'preferences',
    label: { en: 'Settings & Privacy', ar: 'الإعدادات والخصوصية' },
    icon: <Settings className="w-4 h-4" />,
    badge: { en: '100% Free, Ad-Free & Offline', ar: 'مجاني ١٠٠٪ · بدون إعلانات أو تتبّع' },
    steps: [
      {
        icon: <Settings className="w-6 h-6" />,
        title: { en: '1. Tune Voice Speed & Style', ar: '١. ظبط سرعة الصوت وأسلوب الشرح' },
        desc: {
          en: 'Open Settings from the gear icon to slow down audio, switch between Egyptian Arabic and Modern Standard Arabic, or export a backup of your progress.',
          ar: 'من علامة الترس فوق تقدر تبطّأ أو تسرّع الصوت، وتختار أسلوب الشرح اللي يريحك، أو تحفظ نسخة احتياطية من تقدّمك.',
        },
      },
      {
        icon: <ShieldCheck className="w-6 h-6" />,
        title: { en: '2. Everything Stays on Your Device', ar: '٢. كل بياناتك على جهازك وبس' },
        desc: {
          en: 'No accounts, no sign-ups, no ads, and no tracking. Your progress is stored locally on your phone or computer.',
          ar: 'من غير تسجيل حساب، من غير إعلانات، ومن غير أي تتبّع. تقدّمك كله محفوظ على جهازك إنت وبس.',
        },
      },
    ],
  },
};

export function TabTutorialModal({
  isOpen,
  onClose,
  language,
  initialTab = 'lesson',
}: TabTutorialModalProps) {
  const [activeTab, setActiveTab] = useState<TabId>(initialTab);
  const [stepIndex, setStepIndex] = useState(0);

  const isArabic = language === 'arabic';

  useEffect(() => {
    if (isOpen) {
      setActiveTab(initialTab);
      setStepIndex(0);
    }
  }, [isOpen, initialTab]);

  const guide = TAB_GUIDES[activeTab] || TAB_GUIDES.lesson;
  const currentStep = guide.steps[stepIndex] || guide.steps[0];
  const isLastStep = stepIndex === guide.steps.length - 1;

  const handleNext = () => {
    if (isLastStep) {
      onClose();
    } else {
      setStepIndex((prev) => Math.min(prev + 1, guide.steps.length - 1));
    }
  };

  const handlePrev = () => {
    setStepIndex((prev) => Math.max(prev - 1, 0));
  };

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      else if (e.key === 'ArrowRight') {
        if (isArabic) handlePrev();
        else handleNext();
      } else if (e.key === 'ArrowLeft') {
        if (isArabic) handleNext();
        else handlePrev();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, stepIndex, activeTab, isArabic]);

  if (!isOpen) return null;

  const handleTabChange = (tabId: TabId) => {
    setActiveTab(tabId);
    setStepIndex(0);
  };

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="tab-tutorial-title"
      data-testid="arabic-manual-modal"
      className="fixed inset-0 z-[9999] flex items-center justify-center p-3 sm:p-4 bg-black/40 backdrop-blur-sm overflow-y-auto"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      dir={isArabic ? 'rtl' : 'ltr'}
    >
      <div
        className="relative w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-3xl border shadow-2xl p-5 sm:p-6 space-y-4 my-auto"
        style={{ backgroundColor: 'var(--surface)', borderColor: 'var(--border)', color: 'var(--ink)' }}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={onClose}
          aria-label={isArabic ? 'إغلاق دليل الاستخدام' : 'Close guide'}
          className="absolute top-4 end-4 min-h-[48px] min-w-[48px] p-2 rounded-2xl border flex items-center justify-center cursor-pointer transition-transform active:scale-95"
          style={{ backgroundColor: 'var(--surface-2)', borderColor: 'var(--border)', color: 'var(--ink)' }}
        >
          <X className="w-5 h-5" />
        </button>

        {/* Header */}
        <div className="pe-14 space-y-3">
          <div className="flex items-center gap-2 text-sm font-black" style={{ color: 'var(--accent)' }}>
            <BookOpen className="w-4 h-4 shrink-0" />
            <span>{isArabic ? 'دليل الاستخدام' : 'User Guide'}</span>
          </div>

          <div
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1 rounded-2xl border"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
          >
            {(Object.keys(TAB_GUIDES) as TabId[]).map((tId) => {
              const item = TAB_GUIDES[tId];
              const isActive = activeTab === tId;
              return (
                <button
                  key={tId}
                  type="button"
                  onClick={() => handleTabChange(tId)}
                  className="min-h-[44px] py-1.5 px-2 rounded-xl text-[11px] font-black flex items-center justify-center gap-1.5 cursor-pointer transition-[transform,background-color,color] duration-150 active:scale-[0.97]"
                  style={
                    isActive
                      ? { backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }
                      : { backgroundColor: 'transparent', color: 'var(--ink)' }
                  }
                >
                  {item.icon}
                  <span className="truncate">{isArabic ? item.label.ar : item.label.en}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Section Subtitle & Dots */}
        <div className="flex items-center justify-between border-b pb-3" style={{ borderColor: 'var(--border)' }}>
          <div className="text-xs font-bold" style={{ color: 'var(--ink-muted)' }}>
            {isArabic ? guide.badge.ar : guide.badge.en}
          </div>
          <div className="flex items-center gap-1.5">
            {guide.steps.map((_, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => setStepIndex(idx)}
                aria-label={isArabic ? `الخطوة ${idx + 1}` : `Step ${idx + 1}`}
                className="h-2 rounded-full transition-[width,opacity] duration-150 cursor-pointer"
                style={{
                  width: idx === stepIndex ? '1.5rem' : '0.5rem',
                  backgroundColor: idx === stepIndex ? 'var(--accent)' : 'var(--ink-muted)',
                  opacity: idx === stepIndex ? 1 : 0.35,
                }}
              />
            ))}
          </div>
        </div>

        {/* Step Content */}
        <div className="space-y-4 min-h-[180px]">
          <div className="flex items-start gap-3">
            <span
              className="p-2.5 rounded-2xl border shrink-0"
              style={{ backgroundColor: 'var(--accent-soft)', borderColor: 'var(--border)', color: 'var(--accent)' }}
            >
              {currentStep.icon}
            </span>
            <div className="flex-1 min-w-0 text-start">
              <h3
                id="tab-tutorial-title"
                className="text-base sm:text-lg font-black leading-snug"
                style={{ color: 'var(--ink)' }}
              >
                {isArabic ? currentStep.title.ar : currentStep.title.en}
              </h3>
              <p className="text-xs sm:text-sm mt-1.5 leading-relaxed" style={{ color: 'var(--ink-muted)' }}>
                {isArabic ? currentStep.desc.ar : currentStep.desc.en}
              </p>
            </div>
          </div>

          {currentStep.bulletPoints && currentStep.bulletPoints.length > 0 && (
            <div
              className="space-y-1.5 p-3 rounded-2xl border"
              style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)' }}
            >
              {currentStep.bulletPoints.map((bp, i) => (
                <div key={i} className="flex items-center gap-2 text-xs font-semibold" style={{ color: 'var(--ink)' }}>
                  <CheckCircle2 className="w-4 h-4 shrink-0" style={{ color: 'var(--accent)' }} />
                  <span>{isArabic ? bp.ar : bp.en}</span>
                </div>
              ))}
            </div>
          )}

          {currentStep.proTip && (
            <div
              className="p-3 rounded-2xl border text-xs flex items-start gap-2"
              style={{ backgroundColor: 'var(--gold-soft)', borderColor: 'var(--gold)', color: 'var(--ink)' }}
            >
              <Sparkles className="w-4 h-4 shrink-0 mt-0.5" style={{ color: 'var(--gold)' }} />
              <p className="font-semibold leading-relaxed">
                {isArabic ? currentStep.proTip.ar : currentStep.proTip.en}
              </p>
            </div>
          )}
        </div>

        {/* Footer Controls */}
        <div className="flex items-center justify-between gap-2 pt-3 border-t" style={{ borderColor: 'var(--border)' }}>
          <button
            type="button"
            onClick={handlePrev}
            disabled={stepIndex === 0}
            className="min-h-[48px] px-4 rounded-2xl border text-xs font-black flex items-center gap-1.5 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--bg)', borderColor: 'var(--border)', color: 'var(--ink)' }}
          >
            {isArabic ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            <span>{isArabic ? 'السابق' : 'Back'}</span>
          </button>

          <button
            type="button"
            onClick={handleNext}
            className="min-h-[48px] px-5 rounded-2xl text-xs font-black flex items-center gap-1.5 cursor-pointer transition-transform active:scale-95"
            style={{ backgroundColor: 'var(--accent)', color: 'var(--accent-ink)' }}
          >
            <span>{isLastStep ? (isArabic ? 'فهمت، يلا نبدأ' : 'Got it') : isArabic ? 'التالي' : 'Next'}</span>
            {!isLastStep && (isArabic ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />)}
          </button>
        </div>
      </div>
    </div>
  );
}
