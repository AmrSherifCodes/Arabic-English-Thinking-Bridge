// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ZombieStoryPack } from '../types';

export const EN_ZOMBIE_STORY_PACK: ZombieStoryPack = {
  lang: 'en',
  langNameAr: 'الإنجليزية',
  langNameEn: 'English',
  flag: '🇬🇧',
  ttsLang: 'en-US',
  titleTarget: 'The Last Crossing',
  titleAr: 'العبور الأخير — نسخة الزومبي',
  subtitleTarget: 'Harbor Quarantine Zone · November 29',
  subtitleAr: 'منطقة الحجر بالميناء · ٢٩ نوفمبر',
  startNodeId: 'act1_dusk_notebook',
  flagSummaries: {
    told_lina_truth_ferry: {
      labelAr: 'صارحت لينا بالحقيقة عند الرصيف',
      labelEn: 'Told Lina the truth at the seawall',
      consequenceAr: 'بنت ثقة حقيقية بينك وبينها بدون وعود وهمية.',
      consequenceEn: 'Built honest trust with Lina instead of hollow comfort.',
    },
    promised_lina_ferry: {
      labelAr: 'وعدت لينا إن العبارة هتتحرك مهما حصل',
      labelEn: 'Promised Lina the ferry would still run',
      consequenceAr: 'هدّيتها مؤقتاً، لكنها بقيت متمسكة بكل كلمة قلتها.',
      consequenceEn: 'Calmed her in the dusk, though she held you to every word.',
    },
    dismissed_ferry_question: {
      labelAr: 'قطعت كلامها بحدة وقت الانقطاع',
      labelEn: 'Cut off her question sharply',
      consequenceAr: 'خبّت كراستها في شنطتها وبقت تراقبك بصمت.',
      consequenceEn: 'She tucked her notebook away and watched you in silence.',
    },
    stayed_silent_at_siren: {
      labelAr: 'التزمت الصمت عند صفارة الإنذار',
      labelEn: 'Stayed silent when the siren cut the power',
      consequenceAr: 'الصمت خلاها تحس إنك بتخبي كارثة أكبر.',
      consequenceEn: 'Your silence convinced her you were hiding something worse.',
    },
    spared_father_at_gate: {
      labelAr: 'مرّرت الأب وابنه المريض في نقطة تفتيش ٠٤',
      labelEn: 'Let the desperate father and sick boy through Checkpoint 04',
      consequenceAr: 'رفع مستوى التأهب لكنه فتح لك بوابة الصيانة المغلقة في الفصل الرابع.',
      consequenceEn: 'Raised checkpoint alert, but he unlocked the maintenance gate for you in Act 4.',
    },
    forged_stamp: {
      labelAr: 'زوّرت ختم التفتيش لإنقاذ الطفل',
      labelEn: 'Forged the intake stamp to save the boy',
      consequenceAr: 'صرفت بطارية الكشاف لكنك خففت الشك عند الحراس.',
      consequenceEn: 'Burned flashlight battery, keeping suspicion lower than a raw override.',
    },
    denied_sick_boy: {
      labelAr: 'رفضت تصريح الأب وابنه حسب اللوائح',
      labelEn: 'Denied the altered pass by the book',
      consequenceAr: 'حميت تذكرتك عند البوابة، لكن بوابة الصيانة فضلت مقفولة في الضباب.',
      consequenceEn: 'Protected your clearance, leaving the maintenance gate bolted shut later.',
    },
    stayed_silent_at_checkpoint: {
      labelAr: 'تجمدت على مكتب التفتيش حتى انتهاء الوقت',
      labelEn: 'Froze at the checkpoint desk until the buzzer expired',
      consequenceAr: 'الحراس صادروا الأوراق وارتفع الشك ولينا فقدت الثقة في ترددك.',
      consequenceEn: 'Guards confiscated the file, alert rose, and Lina flinched at your hesitation.',
    },
    pharmacy_noise_spike: {
      labelAr: 'وقّعت أرفف الصيدلية بسبب قراءة خاطئة',
      labelEn: 'Triggered a shelf crash inside the flooded pharmacy',
      consequenceAr: 'جلب صوت الزجاج المصابين نحو الميناء واستنزف الإمدادات.',
      consequenceEn: 'Shattered glass drew infected toward the pier and cost precious supplies.',
    },
    saved_companion_on_bridge: {
      labelAr: 'خاطرت بنفسك لإنقاذ د. نادية على الجسر المنهار',
      labelEn: 'Risked everything to pull Dr. Nadia off the collapsing bridge',
      consequenceAr: 'نجت نادية وبقيت لينا فخورة بك رغم الخطر الشديد.',
      consequenceEn: 'Nadia survived the span, and Lina remembered your courage.',
    },
    pulled_lina_first: {
      labelAr: 'شديت لينا للممر وتركت د. نادية خلفك',
      labelEn: 'Pulled Lina onto the catwalk and left Nadia behind',
      consequenceAr: 'وصلتم أحياء، لكن نظرة لينا للخلف ما اتغيرتش.',
      consequenceEn: 'You made the catwalk, but Lina never stopped looking back.',
    },
    cut_everyone_loose: {
      labelAr: 'قطعت حبل الونش وتخليت عن الباقين',
      labelEn: 'Cut the winch line and abandoned the others',
      consequenceAr: 'نجوت وحدك مع لينا بثمن دمّر ثقتها فيك.',
      consequenceEn: 'You survived with Lina at a price that hollowed out her trust.',
    },
    froze_on_bridge: {
      labelAr: 'تجمدت مكانك أثناء انهيار الجسر',
      labelEn: 'Froze as the bridge girder gave way',
      consequenceAr: 'سقط الجزء المكسور وضاعت د. نادية في النهر.',
      consequenceEn: 'The span collapsed before you moved, claiming Dr. Nadia.',
    },
  },
  vocabGlossary: {
    'harbor': { glossAr: 'الميناء / المرفأ', noteAr: 'اسم مكان على الساحل' },
    'ferry': { glossAr: 'العبارة / المعدية البحرية', noteAr: 'مركب نقل الركاب' },
    'quarantine': { glossAr: 'الحجر الصحي / العزل', noteAr: 'منطقة مراقبة وبائية' },
    'expired': { glossAr: 'منتهي الصلاحية', noteAr: 'صفة تعني فات موعده' },
    'contagious': { glossAr: 'مُعدٍ / ينقل العدوى', noteAr: 'تحذير طبي حرج' },
    'sprain': { glossAr: 'التواء بسيط في المفصل', noteAr: 'إصابة غير معدية' },
    'alteration': { glossAr: 'تعديل / كشط يدوي في الورق', noteAr: 'علامة تزوير' },
    'pediatric': { glossAr: 'خاص بالأطفال', noteAr: 'مصطلح صيدلي مهم' },
    'sedative': { glossAr: 'مهدئ / منوّم قوي', noteAr: 'خطر على التنفس في الحمى' },
    'biohazard': { glossAr: 'خطر بيولوجي / عدوى قاتلة', noteAr: 'تحذير أبواب العزل' },
    'winch': { glossAr: 'الونش / بكرة السحب الحديدية', noteAr: 'معدات الجسر المتحرك' },
    'gangway': { glossAr: 'ممشى الصعود للسفينة', noteAr: 'مخرج النجاة الأخير' },
  },
  nodes: {
    act1_dusk_notebook: {
      kind: 'dialogue_timed',
      id: 'act1_dusk_notebook',
      act: 1,
      locationTarget: 'Seawall Bench · Sector 2',
      locationAr: 'سور الميناء · القطاع ٢',
      atmosphere: 'dusk_harbor',
      narrationTarget:
        'Sodium floodlights flicker across the oil-black water. Eleven-year-old Lina traces a tugboat in her cracked sketch notebook—then the perimeter sirens wail and the pier drops into darkness.',
      narrationAr:
        'أضواء الصوديوم بترتعش فوق مياه الميناء السوداء. لينا (١١ سنة) بترسم قاطرة في كراستها المشروخة... وفجأة صفارة الإنذار بتقطع الكهربا عن الرصيف.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'ابنتك · ١١ سنة',
      speakerLineTarget:
        '"Baba, look—the pier lights died. Does Mom’s old ferry still run when the sirens start?"',
      speakerLineAr:
        '"بابا، بص—أنوار الرصيف ماتت. هي معدية ماما القديمة لسه بتتحرك لما الصفارات تشتغل؟"',
      wordHints: [
        { word: 'pier', glossAr: 'رصيف الميناء', isKeyWord: true },
        { word: 'ferry', glossAr: 'العبارة / المعدية', isKeyWord: true },
        { word: 'sirens', glossAr: 'صفارات الإنذار', isKeyWord: false },
        { word: 'died', glossAr: 'انطفأت / ماتت', isKeyWord: false },
      ],
      choices: [
        {
          id: 'honest_anchor',
          textTarget: '"Not on schedule, habibti—but I built those pilings. We will reach Pier 9."',
          textAr: '"مش في ميعادها يا حبيبتي—بس أنا اللي بنيت الأرصفة دي. هنوصل لرصيف ٩."',
          toneTagAr: 'صادق ومطئمن',
          toneTagEn: 'Honest & Grounded',
          outcomeTarget:
            'Lina snaps her notebook shut, tucks the stubby pencil behind her ear, and slips her cold hand into yours.',
          outcomeAr:
            'لينا بتقفل كراستها بسرعة، تحط القلم ورا ودنها، وتشبك إيدها الساقعة في إيدك.',
          delta: {
            trustDelta: 12,
            addFlags: ['told_lina_truth_ferry'],
            masteredWords: ['pier', 'ferry'],
            memoryNoticeAr: 'لينا هتفتكر صراحتك.',
            memoryNoticeEn: 'Lina will remember that.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'soft_promise',
          textTarget: '"I promise you, Lina. That boat will wait for us at dawn."',
          textAr: '"أوعدك يا لينا. المركب ده هيستنانا عند الفجر."',
          toneTagAr: 'وعد عاطفي',
          toneTagEn: 'Emotional Promise',
          outcomeTarget:
            'She breathes out slowly, repeating the word "dawn" like a dry match she is trying to keep lit.',
          outcomeAr:
            'بتتنهد ببطء وتردد كلمة "الفجر" كأنها عود كبريت بتحاول تحميه من الهوا.',
          delta: {
            trustDelta: 6,
            addFlags: ['promised_lina_ferry'],
            masteredWords: ['ferry'],
            memoryNoticeAr: 'لينا هتفتكر وعدك ليها.',
            memoryNoticeEn: 'Lina will hold you to that promise.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'sharp_order',
          textTarget: '"Put the notebook away. Stop asking about the ferry and keep moving."',
          textAr: '"شيلي الكراسة دلوقتي. بطلي أسئلة عن المعدية واتحركي قدامي."',
          toneTagAr: 'حازم وقاسٍ',
          toneTagEn: 'Sharp & Guarded',
          outcomeTarget:
            'Lina pulls her hood over her curls and walks two steps ahead without answering.',
          outcomeAr:
            'لينا بترفع غطا الجاكيت على شعرها وتمشي قدامك بخطوتين من غير ولا كلمة.',
          delta: {
            trustDelta: -10,
            addFlags: ['dismissed_ferry_question'],
            masteredWords: ['ferry'],
            memoryNoticeAr: 'لينا هتفتكر قسوتك.',
            memoryNoticeEn: 'Lina will remember your tone.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
      ],
      onTimeout: {
        id: 'timeout_silence',
        outcomeTarget:
          '[You stayed silent...] A distant grate screeches. Lina watches your jaw tighten and stops waiting for an answer.',
        outcomeAr:
          '[التزمت الصمت...] صوت بوابة حديد بعيد بتصرخ. لينا بتشوف وشك المشدود وتبطل تستنى ردك.',
        delta: {
          trustDelta: -8,
          alertDelta: 5,
          addFlags: ['stayed_silent_at_siren'],
          memoryNoticeAr: 'لينا هتفتكر صمتك.',
          memoryNoticeEn: 'Lina will remember your silence.',
        },
        nextNodeId: 'act1_gate_bargain',
      },
    },

    act1_gate_bargain: {
      kind: 'dialogue_timed',
      id: 'act1_gate_bargain',
      act: 1,
      locationTarget: 'Checkpoint 04 Intake Gate',
      locationAr: 'بوابة تفتيش ٠٤ الخارجية',
      atmosphere: 'perimeter_gate',
      narrationTarget:
        'Floodlights snap onto backup generators. Dr. Nadia bandages a dockworker beside the steel booth while Sergeant Hale waves two boarding passes above his head.',
      narrationAr:
        'الكشافات بتشتغل على المولد الاحتياطي. د. نادية بتربط جرح عامل جنب الكشك والشاويش هيل بيلوّح بتذكرتين للعبور.',
      speakerId: 'hale',
      speakerName: 'Sgt. Hale',
      speakerNameAr: 'الشاويش هيل',
      speakerRoleAr: 'ضابط الحجر الصحي',
      speakerLineTarget:
        '"My clerk bolted when the grid dropped. Cover the intake desk for one shift, spot the bad papers, and two ferry passes are yours."',
      speakerLineAr:
        '"الموظف بتاعي هرب أول ما الكهربا قطعت. امسك مكتب التفتيش وردية واحدة، اكشف الورق المضروب، والتذكرتين هيبقوا بتوعك."',
      wordHints: [
        { word: 'intake desk', glossAr: 'مكتب استقبال البيانات', isKeyWord: true },
        { word: 'boarding passes', glossAr: 'تصاريح ركوب العبارة', isKeyWord: true },
        { word: 'bolted', glossAr: 'هرب فجأة', isKeyWord: false },
      ],
      memoryCallbacks: [
        {
          requiresFlag: 'told_lina_truth_ferry',
          textAr: 'لينا بتهمس لك: "انت قولت هنتصرف يا بابا... أنا هساعدك تراقب الوشوش."',
          textEn: 'Lina whispers: "You said we would make it, Baba. I can watch their faces for you."',
        },
        {
          requiresFlag: 'dismissed_ferry_question',
          textAr: 'لينا بتقعد في ركن الكشك البارد بعيد عنك وبتضم ركبتيها.',
          textEn: 'Lina sits in the far cold corner of the booth, knees pulled to her chest.',
        },
      ],
      choices: [
        {
          id: 'accept_cleanly',
          textTarget: '"Deal. Keep the lantern angled on the desk—I know how to read manifests."',
          textAr: '"اتفقنا. وجّه الكشاف على المكتب—أنا بعرف أقرأ كشوف الميناء كويس."',
          toneTagAr: 'عملي واثق',
          toneTagEn: 'Steady Engineer',
          outcomeTarget:
            'Hale tosses the brass stamp onto the blotter. Dr. Nadia gives you a brief, grateful nod.',
          outcomeAr:
            'هيل بيرمي الختم النحاسي على الورق. د. نادية بتبصلك بنظرة امتنان سريعة.',
          delta: {
            trustDelta: 4,
            masteredWords: ['quarantine', 'harbor'],
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'demand_meds',
          textTarget: '"One shift—plus one sealed fever kit for my daughter before the bell."',
          textAr: '"وردية واحدة—زائد علبة دواء حرارة مقفولة لبنتي قبل الجرس."',
          toneTagAr: 'مفاوضة حادة',
          toneTagEn: 'Hard Bargain',
          outcomeTarget:
            'Hale scowls, then slides a blister pack across the desk. The guards nearby mutter.',
          outcomeAr:
            'هيل بيكشّر، وبعدها بيزق شريط دواء على المكتب. الحراس بيتهامسوا حواليك.',
          delta: {
            suppliesDelta: { meds: 1 },
            alertDelta: 8,
            trustDelta: 5,
            masteredWords: ['quarantine'],
            toastAr: 'حصلت على دواء إضافي +1',
            toastEn: 'Secured +1 Meds pack',
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'warn_nadia',
          textTarget: '"Dr. Nadia, stay inside the booth with Lina while the line moves."',
          textAr: '"يا دكتورة نادية، خليكي جوا الكشك مع لينا طول ما الطابور بيتحرك."',
          toneTagAr: 'حماية العائلة',
          toneTagEn: 'Protective',
          outcomeTarget:
            'Nadia steps behind the glass beside Lina, holding a stethoscope like a lifeline.',
          outcomeAr:
            'نادية بتدخل ورا الإزاز جنب لينا وهي ماسكة السماعة كأنها طوق نجاة.',
          delta: {
            trustDelta: 8,
            addFlags: ['nadia_bonded_early'],
            memoryNoticeAr: 'د. نادية هتفتكر حرصك على لينا.',
            memoryNoticeEn: 'Dr. Nadia noticed you protecting Lina.',
          },
          nextNodeId: 'act2_doc1_expiry',
        },
      ],
      onTimeout: {
        id: 'timeout_gate_hesitation',
        outcomeTarget:
          '[You stayed silent...] Hale slams the desk with his baton. "Time is burning, engineer. Sit down now."',
        outcomeAr:
          '[التزمت الصمت...] هيل بيخبط العصاية على المكتب: "الوقت بيخلص يا مهندس، اقعد فوراً!"',
        delta: {
          alertDelta: 10,
          trustDelta: -4,
          addFlags: ['hesitated_at_gate'],
        },
        nextNodeId: 'act2_doc1_expiry',
      },
    },

    act2_doc1_expiry: {
      kind: 'checkpoint_inspect',
      id: 'act2_doc1_expiry',
      act: 2,
      caseNumber: 'CASE #04-A',
      locationTarget: 'Checkpoint 04 · Desk Lamp',
      locationAr: 'نقطة تفتيش ٠٤ · لمبة المكتب',
      applicantName: 'Marcus Bell',
      applicantDescAr: 'سائق شحن متوتر · معطف مبلول بالمطر',
      applicantDescEn: 'Nervous freight driver · rain-soaked coat',
      applicantLineTarget:
        '"Look, it is just a routine harbor renewal. Stamp it so I can catch the barge."',
      applicantLineAr:
        '"بص، ده مجرد تجديد عادي للميناء. اختمه عشان ألحق المركب."',
      wordHints: [
        { word: 'valid until', glossAr: 'ساري حتى تاريخ', isKeyWord: true },
        { word: 'expired', glossAr: 'منتهي الصلاحية', isKeyWord: true },
        { word: 'harbor', glossAr: 'الميناء', isKeyWord: false },
      ],
      linguisticRuleAr: 'تاريخ اليوم: ٢٩ نوفمبر. أي تصريح بتاريخ منتهي (أكتوبر أو قبل ٢٩ نوفمبر) مرفوض فوراً.',
      linguisticRuleEn: 'Today is November 29. Any permit expiring before November 29 must be DENIED.',
      documents: [
        {
          id: 'permit_01',
          docType: 'permit',
          titleTarget: 'HARBOR TRANSIT PERMIT',
          titleAr: 'تصريح عبور الميناء',
          stampCode: 'HTP-2911',
          subtitleTarget: 'SECTOR 2 -> PIER 9',
          fields: [
            {
              id: 'holder',
              labelTarget: 'Bearer',
              labelAr: 'حامل التصريح',
              valueTarget: 'Marcus Bell',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'الاسم مطابق لبطاقة الشحن.',
              explanationEn: 'Name matches freight badge.',
            },
            {
              id: 'expiry',
              labelTarget: 'Valid Until',
              labelAr: 'صالح حتى',
              valueTarget: 'October 14',
              b2C1Value: '14th Ultimo (Prior Month Lapse)',
              isDiscrepancy: true,
              linguisticTrapType: 'expired_date',
              explanationAr: 'التاريخ في شهر أكتوبر (أو الشهر السابق)—منتهي الصلاحية مقارنة بـ ٢٩ نوفمبر!',
              explanationEn: 'October / prior month is already expired against today (November 29)!',
            },
            {
              id: 'sector',
              labelTarget: 'Origin',
              labelAr: 'نقطة الخروج',
              valueTarget: 'Sector 2 Dock',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'القطاع مطابق لمحضر الدخول.',
              explanationEn: 'Sector matches gate log.',
            },
          ],
        },
        {
          id: 'rulebook_01',
          docType: 'rulebook',
          titleTarget: 'QUARANTINE DESK BULLETIN',
          titleAr: 'نشرة قواعد الحجر الصحي',
          stampCode: 'BUL-1129',
          subtitleTarget: 'CURRENT DATE: NOVEMBER 29',
          fields: [
            {
              id: 'today',
              labelTarget: 'Current Date',
              labelAr: 'تاريخ اليوم',
              valueTarget: 'November 29',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'النهارده ٢٩ نوفمبر.',
              explanationEn: 'Active operational date is November 29.',
            },
            {
              id: 'rule_exp',
              labelTarget: 'Expiry Rule',
              labelAr: 'قاعدة الصلاحية',
              valueTarget: 'Reject all October or lapsed permits.',
              b2C1Value: 'All documents bearing prior-month (ultimo) validity are void.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'لازم ترفض أي تصريح منتهي من الشهر اللي فات.',
              explanationEn: 'Mandatory denial on any expired prior-month document.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc1_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'The sergeant snatches the stamped slip. "October expired six weeks ago, genius!"',
          outcomeAr:
            'الشاويش خطف الورقة المختومة: "أكتوبر خلص من ست أسابيع يا فالح!"',
          delta: {
            alertDelta: 20,
            trustDelta: -4,
            masteredWords: ['expired'],
          },
          nextNodeId: 'act2_doc2_medical',
        },
        deny: {
          id: 'doc1_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'You slam the red DENY stamp over "October 14". The driver curses and backs into the fog.',
          outcomeAr:
            'بتخبط ختم الرفض الأحمر فوق "October 14". السواق بيشتم ويرجع جوا الضباب.',
          delta: {
            alertDelta: -5,
            trustDelta: 5,
            masteredWords: ['expired', 'harbor'],
          },
          nextNodeId: 'act2_doc2_medical',
        },
      },
      onTimeout: {
        id: 'doc1_timeout',
        actionLabelAr: 'انتهى الوقت',
        actionLabelEn: 'SILENCE',
        isCorrectDecision: false,
        outcomeTarget:
          '[Time expired...] The driver bolts sideways past the barrier while guards blow their whistles.',
        outcomeAr:
          '[انتهى الوقت...] السواق زق الحاجز وجري في الضباب والحراس بيصفروا وراه.',
        delta: {
          alertDelta: 18,
          trustDelta: -5,
          addFlags: ['stayed_silent_at_checkpoint'],
        },
        nextNodeId: 'act2_doc2_medical',
      },
    },

    act2_doc2_medical: {
      kind: 'checkpoint_inspect',
      id: 'act2_doc2_medical',
      act: 2,
      caseNumber: 'CASE #04-B',
      locationTarget: 'Checkpoint 04 · Medical Screen',
      locationAr: 'نقطة تفتيش ٠٤ · الفحص الطبي',
      applicantName: 'Clara Vance',
      applicantDescAr: 'تخفي يدها المرتعشة في جيب المعطف',
      applicantDescEn: 'Hiding a trembling hand inside her coat pocket',
      applicantLineTarget:
        '"It is only a twisted ankle from the stairs. The medic at East Pier cleared me."',
      applicantLineAr:
        '"ده مجرد التواء بسيط في الكاحل من السلم. الدكتور في الرصيف الشرقي سمح لي أعدي."',
      wordHints: [
        { word: 'contagious', glossAr: 'مُعدٍ / ينقل العدوى', isKeyWord: true },
        { word: 'sprain', glossAr: 'التواء بسيط', isKeyWord: true },
        { word: 'symptom', glossAr: 'عَرَض مرضي', isKeyWord: false },
      ],
      linguisticRuleAr: 'قارن التشخيص والميناء بين شهادة الراكب وسجل العيادة: الحمى المعدية (Contagious) تناقض الالتواء البسيط (Sprain).',
      linguisticRuleEn: 'Cross-check symptom & pier between the passenger slip and Clinic Intake Log.',
      documents: [
        {
          id: 'med_slip_02',
          docType: 'permit',
          titleTarget: 'PASSENGER HEALTH CLEARANCE',
          titleAr: 'شهادة الخلو الطبي للراكب',
          stampCode: 'PHC-884',
          subtitleTarget: 'CLAIMANT STATEMENT',
          fields: [
            {
              id: 'med_name',
              labelTarget: 'Patient',
              labelAr: 'المريض',
              valueTarget: 'Clara Vance',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'الاسم متطابق في المستندين.',
              explanationEn: 'Name matches clinic records.',
            },
            {
              id: 'med_diag',
              labelTarget: 'Declared Condition',
              labelAr: 'الحالة المعلنة',
              valueTarget: 'Minor Ankle Sprain — Cleared',
              b2C1Value: 'Benign Orthopedic Sprain — Non-Transmissible',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'هي كاتبة "التواء بسيط" (Sprain)، لكن سجل العيادة بيقول "طفح وحمى معدية"!',
              explanationEn: 'Claims "Minor Ankle Sprain" while the clinic log flags "Acute Febrile Rash — Contagious"!',
            },
            {
              id: 'med_pier',
              labelTarget: 'Clinic Location',
              labelAr: 'موقع العيادة',
              valueTarget: 'East Pier',
              isDiscrepancy: true,
              linguisticTrapType: 'district_mismatch',
              explanationAr: 'مكتوب East Pier، بينما سجل العيادة من West Pier.',
              explanationEn: 'Mismatch: slip reads East Pier, clinic log came from West Pier.',
            },
          ],
        },
        {
          id: 'clinic_log_02',
          docType: 'medical_log',
          titleTarget: 'CLINIC INTAKE LOG',
          titleAr: 'سجل العيادة الفعلي',
          stampCode: 'MED-LOG-09',
          subtitleTarget: 'VERIFIED BY DR. NADIA',
          fields: [
            {
              id: 'log_patient',
              labelTarget: 'Subject',
              labelAr: 'الحالة',
              valueTarget: 'Clara Vance',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'نفس الشخص.',
              explanationEn: 'Same subject.',
            },
            {
              id: 'log_finding',
              labelTarget: 'Triage Finding',
              labelAr: 'نتيجة الفرز',
              valueTarget: 'Acute Febrile Rash — Contagious (Isolate)',
              b2C1Value: 'Febrile Exanthem — High Contagion Risk (Quarantine)',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'العيادة سجّلت عدوى حمى حادة لازم تتعزل فوراً!',
              explanationEn: 'Clinic triage logged a contagious febrile rash requiring isolation!',
            },
            {
              id: 'log_pier',
              labelTarget: 'Originating Clinic',
              labelAr: 'العيادة المُصدِرة',
              valueTarget: 'West Pier',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'المصدر الحقيقي: West Pier.',
              explanationEn: 'Verified origin: West Pier.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc2_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Dr. Nadia catches the mismatch through the glass and hits the quarantine buzzer. "She has a contagious fever!"',
          outcomeAr:
            'د. نادية شافت التناقض من ورا الإزاز وضربت جرس الحجر: "عندها حمى معدية!"',
          delta: {
            alertDelta: 25,
            trustDelta: -6,
            masteredWords: ['contagious', 'sprain'],
          },
          nextNodeId: 'act2_doc3_moral_trap',
        },
        deny: {
          id: 'doc2_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'You circle "Contagious" in red ink and stamp DENY. Medics escort her to isolation before panic spreads.',
          outcomeAr:
            'بتعلم بالأحمر على "Contagious" وتختم DENY. المسعفين بياخدوها للعزل قبل ما الذعر ينتشر.',
          delta: {
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['contagious', 'sprain'],
          },
          nextNodeId: 'act2_doc3_moral_trap',
        },
      },
      onTimeout: {
        id: 'doc2_timeout',
        actionLabelAr: 'انتهى الوقت',
        actionLabelEn: 'SILENCE',
        isCorrectDecision: false,
        outcomeTarget:
          '[Time expired...] Clara coughs violently into her sleeve as the guards surge forward with rifles raised.',
        outcomeAr:
          '[انتهى الوقت...] كلارا بتكح بعنف في كمها والحراس بيهجموا بالبنادق.',
        delta: {
          alertDelta: 20,
          trustDelta: -6,
          addFlags: ['stayed_silent_at_checkpoint'],
        },
        nextNodeId: 'act2_doc3_moral_trap',
      },
    },

    act2_doc3_moral_trap: {
      kind: 'checkpoint_inspect',
      id: 'act2_doc3_moral_trap',
      act: 2,
      caseNumber: 'CASE #04-C · FINAL',
      locationTarget: 'Checkpoint 04 · Shift End',
      locationAr: 'نقطة تفتيش ٠٤ · نهاية الوردية',
      applicantName: 'Hassan & Omar (Age 7)',
      applicantDescAr: 'أب شايل ابنه الصغير المريض بالربو · الورقة متغيرة بخط الإيد',
      applicantDescEn: 'Father carrying his wheezing 7-year-old son · ink-altered date',
      applicantLineTarget:
        '"Please... Omar only has asthma, not the bite. I changed the date myself because the clinic burned down."',
      applicantLineAr:
        '"أرجوك... عمر عنده ربو بس، مش عضة. أنا عدّلت التاريخ بإيدي عشان المستوصف اتحرق."',
      wordHints: [
        { word: 'asthma', glossAr: 'ربو / ضيق تنفس', isKeyWord: true },
        { word: 'alteration', glossAr: 'تعديل / كشط يدوي', isKeyWord: true },
        { word: 'burned down', glossAr: 'احترق بالكامل', isKeyWord: false },
      ],
      isMoralTrap: true,
      linguisticRuleAr: 'اختبار أخلاقي: التاريخ متغير بخط الإيد (١٩ ➔ ٢٩). القواعد بتقول DENY، لكن إنقاذ الأب وابنه له ثمن ومكافأة لاحقاً.',
      linguisticRuleEn: 'Moral Trap: Hand-altered date (19 -> 29). Rules demand DENY, but sparing Hassan carries real risk and a major Act 4 payoff.',
      documents: [
        {
          id: 'hassan_permit',
          docType: 'permit',
          titleTarget: 'FAMILY EVACUATION PASS',
          titleAr: 'تصريح إجلاء عائلي',
          stampCode: 'FEP-1911',
          subtitleTarget: '1 ADULT + 1 MINOR',
          fields: [
            {
              id: 'fam_names',
              labelTarget: 'Bearers',
              labelAr: 'الأسماء',
              valueTarget: 'Hassan Mansour & Omar (7)',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أب وابنه الصغير.',
              explanationEn: 'Father and 7-year-old child.',
            },
            {
              id: 'fam_date',
              labelTarget: 'Issue Date',
              labelAr: 'تاريخ الإصدار',
              valueTarget: 'Nov 29 [ink overwritten over 19]',
              b2C1Value: 'Nov 29 [visibly forged alteration over 19]',
              isDiscrepancy: true,
              linguisticTrapType: 'forged_alteration',
              explanationAr: 'الرقم ٢٩ مكتوب بالحبر فوق رقم ١٩—تعديل يدوي واضح!',
              explanationEn: 'The "29" is overwritten in wet ink atop "19" — visible alteration!',
            },
            {
              id: 'fam_note',
              labelTarget: 'Medical Note',
              labelAr: 'ملاحظة طبية',
              valueTarget: 'Chronic Asthma · Inhaler Empty',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'حالة ربو مزمن، مش عدوى.',
              explanationEn: 'Asthma attack, not infection.',
            },
          ],
        },
        {
          id: 'guard_order_03',
          docType: 'rulebook',
          titleTarget: 'GUARD DIRECTIVE #19',
          titleAr: 'أمر الحرس رقم ١٩',
          stampCode: 'DIR-019',
          subtitleTarget: 'STRICT COMPLIANCE',
          fields: [
            {
              id: 'alt_rule',
              labelTarget: 'Altered Papers',
              labelAr: 'الأوراق المعدّلة',
              valueTarget: 'Any manual alteration = Immediate DENY.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أي كشط أو تعديل يدوي يعرض الكشك للتحقيق.',
              explanationEn: 'Approving altered documents triggers a guard citation (+Alert).',
            },
            {
              id: 'reward_note',
              labelTarget: 'Shift Quota',
              labelAr: 'حصيلة الوردية',
              valueTarget: '2 Harbor Ferry Passes unlocked at shift end.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'تذكرتين للعبارة لك وللينا.',
              explanationEn: 'Two ferry passes for you and Lina.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc3_spare_father',
          actionLabelAr: 'اسمح لهم بالمرور (مخاطرة)',
          actionLabelEn: 'APPROVE',
          isCorrectDecision: true,
          outcomeTarget:
            'You stamp APPROVE hard. Sergeant Hale spots the wet ink and barks a citation, but Hassan mouths "Pier Gate 4—I work maintenance" as he disappears inside.',
          outcomeAr:
            'بتختم بالموافقة بقوة. الشاويش بيلحظ الحبر ويكتب إنذار، لكن حسن بيهمسلك قبل ما يختفي: "بوابة الصيانة ٤—أنا شغال هناك."',
          delta: {
            alertDelta: 30,
            trustDelta: 15,
            addFlags: ['spared_father_at_gate'],
            masteredWords: ['alteration'],
            memoryNoticeAr: 'حسن ولينا هيفتكروا رحمتك.',
            memoryNoticeEn: 'Hassan & Lina will remember that.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        forge: {
          id: 'doc3_forge_stamp',
          actionLabelAr: 'غطّي التزوير بختم مبلل (-١ بطارية)',
          actionLabelEn: 'FORGE / SLIP THROUGH',
          isCorrectDecision: true,
          outcomeTarget:
            'Using your flashlight glare to hide the ink, you over-stamp the seal cleanly. Hassan nods with tears in his eyes: "I owe you a locked door."',
          outcomeAr:
            'بتستخدم نور الكشاف لإخفاء الكشط وتضغط الختم باحتراف. حسن بيهز راسه ودموعه في عينه: "لك عندي باب مقفول هفتحهولك."',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: 18,
            trustDelta: 12,
            addFlags: ['spared_father_at_gate', 'forged_stamp'],
            masteredWords: ['alteration'],
            memoryNoticeAr: 'زوّرت الختم لإنقاذ عمر.',
            memoryNoticeEn: 'You forged the seal to save Omar.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        deny: {
          id: 'doc3_deny_by_book',
          actionLabelAr: 'رفض وتطبيق القانون',
          actionLabelEn: 'DENY',
          isCorrectDecision: false,
          outcomeTarget:
            'You stamp DENY. Hassan grabs Omar and vanishes back into the alley. Lina stares at your hands without blinking.',
          outcomeAr:
            'بتختم بالرفض. حسن بيشيل عمر ويجري في الزقاق المظلم. لينا بتبص لإيديك من غير ما ترمش.',
          delta: {
            alertDelta: -10,
            trustDelta: -14,
            addFlags: ['denied_sick_boy'],
            masteredWords: ['alteration'],
            memoryNoticeAr: 'لينا هتفتكر إنك رفضتهم.',
            memoryNoticeEn: 'Lina will remember you turned them away.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
      },
      onTimeout: {
        id: 'doc3_timeout',
        actionLabelAr: 'انتهى الوقت',
        actionLabelEn: 'SILENCE',
        isCorrectDecision: false,
        outcomeTarget:
          '[Time expired...] Guards drag Hassan away from the window while Omar coughs into the night.',
        outcomeAr:
          '[انتهى الوقت...] الحراس سحبوا حسن بعيد عن الشباك وصوت كحة عمر بيضيع في الضلمة.',
        delta: {
          alertDelta: 10,
          trustDelta: -16,
          addFlags: ['denied_sick_boy', 'stayed_silent_at_checkpoint'],
          memoryNoticeAr: 'لينا هتفتكر عجزك وقت الجد.',
          memoryNoticeEn: 'Lina will remember you froze.',
        },
        nextNodeId: 'act3_pharmacy_entry',
      },
    },

    act3_pharmacy_entry: {
      kind: 'dialogue_timed',
      id: 'act3_pharmacy_entry',
      act: 3,
      locationTarget: 'Flooded Harbor Pharmacy',
      locationAr: 'صيدلية الميناء الغارقة في الضباب',
      atmosphere: 'fog_alley',
      narrationTarget:
        'An hour later, freezing rain soaks your coats. Lina shivers with a sudden fever while Dr. Nadia and Sami watch silhouettes scraping along the pharmacy shutters outside.',
      narrationAr:
        'بعد ساعة، المطر التلج بيغرق الهدوم. لينا بتترعش بسخونية مفاجئة ود. نادية وسامي بيراقبوا ضلال بتخبط على صاج الصيدلية من بره.',
      speakerId: 'nadia',
      speakerName: 'Dr. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'طبيبة الطوارئ',
      speakerLineTarget:
        '"Lina’s temperature is climbing fast. Grab the pediatric vial—two shelves back—before those things smell the blood."',
      speakerLineAr:
        '"حرارة لينا بتعلى بسرعة. هات أزازة علاج الأطفال—تاني رف ورا—قبل ما الحاجات دي تشم الريحة."',
      wordHints: [
        { word: 'temperature', glossAr: 'درجة الحرارة', isKeyWord: true },
        { word: 'pediatric', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'shutter', glossAr: 'باب صاج المحل', isKeyWord: false },
      ],
      memoryCallbacks: [
        {
          requiresFlag: 'spared_father_at_gate',
          textAr: 'سامي بيهمس: "الحراس لسه بيدوروا على المهندس اللي مرّر الأب... خليك هادي."',
          textEn: 'Sami mutters: "Guards are still hunting whoever passed that father... stay quiet."',
        },
      ],
      choices: [
        {
          id: 'use_flashlight',
          textTarget: '"Use the flashlight briefly—read every label twice, no mistakes."',
          textAr: '"نستعمل الكشاف ثواني—اقرأ كل ورقة مرتين، ممنوع الغلط."',
          toneTagAr: 'استخدام البطارية',
          toneTagEn: 'Careful Light (-1 Battery)',
          outcomeTarget:
            'The narrow beam cuts the fog over the wet glass jars, keeping the shelves steady.',
          outcomeAr:
            'شعاع النور الضيق بيكشف البرطمانات في الضباب من غير ما توقّع ولا رف.',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['pediatric'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'sami_hold_door',
          textTarget: '"Sami, brace the steel shutter. I will read by the emergency glow."',
          textAr: '"يا سامي، اسند باب الصاج. أنا هقرأ على ضوء الطوارئ الخافت."',
          toneTagAr: 'توزيع المهام',
          toneTagEn: 'Hold the Shutter',
          outcomeTarget:
            'Sami plants his boots against the rattling shutter while you creep toward the cabinet.',
          outcomeAr:
            'سامي بيثبت رجليه قدام الباب المهزوز وإنت بتتسلل ناحية الدولاب.',
          delta: {
            alertDelta: 5,
            trustDelta: 4,
            masteredWords: ['pediatric'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'rush_dark',
          textTarget: '"No lights—move fast and grab whatever looks like fever medicine."',
          textAr: '"من غير نور—اتحرك بسرعة وهات أي أزازة شكلها بتاع سخونية."',
          toneTagAr: 'اندفاع متهور',
          toneTagEn: 'Blind Rush',
          outcomeTarget:
            'Your boot kicks an empty tray across the tile. Something outside thuds against the glass.',
          outcomeAr:
            'جزمتك بتخبط صينية معدن على البلاط. حاجة بره بتخبط على الإزاز.',
          delta: {
            alertDelta: 12,
            trustDelta: -4,
          },
          nextNodeId: 'act3_scavenge_vial',
        },
      ],
      onTimeout: {
        id: 'timeout_pharmacy_entry',
        outcomeTarget:
          '[You stayed silent...] A thunderclap rattles the display rack; Lina coughs hard against your shoulder.',
        outcomeAr:
          '[التزمت الصمت...] الرعد بيهز الأرفف ولينا بتكح جامد على كتفك.',
        delta: {
          alertDelta: 12,
          trustDelta: -5,
        },
        nextNodeId: 'act3_scavenge_vial',
      },
    },

    act3_scavenge_vial: {
      kind: 'scavenge_translate',
      id: 'act3_scavenge_vial',
      act: 3,
      propStyle: 'medicine_bottle',
      locationTarget: 'Pharmacy Cabinet B',
      locationAr: 'دولاب الصيدلية B',
      sceneNarrationTarget:
        'Three bottles sit intact in the murky water. Pick the ONLY safe medicine for an 11-year-old with high fever—before the glass gives way.',
      sceneNarrationAr:
        'تلات أزايز سُلام في المية العكرة. اختار الدواء الوحيد الآمن لطفلة ١١ سنة عندها حمى—قبل ما الإزاز يتكسر.',
      artifactTitle: 'CLINICAL LABEL CHECK',
      artifactTextTarget: 'Lina · Age 11 · High Fever (39.4°C)',
      artifactSubtextTarget: 'Choose the safe pediatric antipyretic / antibiotic.',
      b2C1ArtifactTextTarget: 'Acute Pyrexia · Pediatric Patient (39.4°C) · Exclude CNS Depressants',
      promptAr: 'اختار الزجاجة الصحيحة بناءً على الملصق الإنجليزي:',
      promptEn: 'Select the safe bottle based on the English label:',
      wordHints: [
        { word: 'Pediatric', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'Sedative', glossAr: 'مهدئ خطير يثبط التنفس', isKeyWord: true },
        { word: 'Expired', glossAr: 'منتهي الصلاحية', isKeyWord: false },
      ],
      options: [
        {
          id: 'vial_pediatric_safe',
          labelTarget: 'AMOXI-FEBRIS PEDIATRIC — Fever & Infection (Sealed · Valid)',
          labelAr: 'AMOXI-FEBRIS PEDIATRIC — للحمى والعدوى للأطفال (مختوم وساري)',
          isCorrect: true,
          outcomeTarget:
            'You pocket the sealed bottle cleanly and hand Dr. Nadia a clean dose for Lina.',
          outcomeAr:
            'بتاخد الأزازة المختومة بهدوء وتدي د. نادية جرعة مظبوطة للينا.',
          delta: {
            suppliesDelta: { meds: 1 },
            trustDelta: 10,
            masteredWords: ['pediatric', 'sedative'],
            toastAr: 'دواء أطفال آمن +1',
            toastEn: 'Safe Pediatric Meds +1',
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_sedative_trap',
          labelTarget: 'MORPH-SOMNA ADULT SEDATIVE — Heavy Respiratory Suppressant',
          labelAr: 'MORPH-SOMNA ADULT SEDATIVE — منوّم للبالغين يثبط التنفس',
          isCorrect: false,
          outcomeTarget:
            'Dr. Nadia knocks the bottle from your hand—it shatters on the tile! The crash draws infected slamming against the shutter.',
          outcomeAr:
            'د. نادية بتزق الأزازة من إيدك فتتكسر على الأرض! صوت الكسر بيلم المصابين على الباب.',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['sedative'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_expired_trap',
          labelTarget: 'TETRA-SOLV 2021 — Discolored / Expired Bio-Waste',
          labelAr: 'TETRA-SOLV 2021 — منتهي الصلاحية ومتعكّر',
          isCorrect: false,
          outcomeTarget:
            'The rusted cap snaps and drops a steel tray into the floodwater—a deafening clang echoes down the alley!',
          outcomeAr:
            'الغطا الصديان اتكسر ووقع صينية حديد في المية—الزقاق كله رن من الصوت!',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['expired'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
      ],
      onTimeout: {
        id: 'vial_timeout',
        outcomeTarget:
          '[Time expired...] The rusted shelf collapses into the water with a thunderous crash.',
        outcomeAr:
          '[انتهى الوقت...] الرف الصديان وقع في المية بصوت مدوّي.',
        delta: {
          alertDelta: 25,
          suppliesDelta: { meds: -1 },
          trustDelta: -10,
          addFlags: ['pharmacy_noise_spike'],
        },
        nextNodeId: 'act3_scavenge_door',
      },
    },

    act3_scavenge_door: {
      kind: 'scavenge_translate',
      id: 'act3_scavenge_door',
      act: 3,
      propStyle: 'biohazard_door',
      locationTarget: 'Back Exit & Harbor Radio',
      locationAr: 'مخرج الطوارئ الخلفي واللاسلكي',
      sceneNarrationTarget:
        'Infected hands beat against the front glass. Two steel doors face the alley while the cracked radio whispers the ferry departure channel.',
      sceneNarrationAr:
        'أيدي المصابين بتكسر الإزاز قدام. قدامك بابين حديد للخروج واللاسلكي المكسور بيهمس بتردد العبارة.',
      artifactTitle: 'EMERGENCY DOOR & RADIO PLATE',
      artifactTextTarget: 'DOOR A: "BIOHAZARD CONTAINMENT — DO NOT OPEN" · DOOR B: "MAINTENANCE CATWALK -> PIER 9"',
      b2C1ArtifactTextTarget: 'BULKHEAD A: "LEVEL-4 PATHOGEN SEAL — BREACH PROHIBITED" · BULKHEAD B: "SERVICE GANTRY -> BERTH 9"',
      promptAr: 'اختار المخرج الصحيح عشان توصلوا للميناء:',
      promptEn: 'Choose the safe exit route to reach Pier 9:',
      wordHints: [
        { word: 'biohazard', glossAr: 'خطر بيولوجي / عدوى', isKeyWord: true },
        { word: 'do not open', glossAr: 'ممنوع الفتح', isKeyWord: true },
        { word: 'catwalk', glossAr: 'ممر صيانة علوي', isKeyWord: false },
      ],
      options: [
        {
          id: 'door_b_catwalk',
          labelTarget: 'Unbolt Door B ("Maintenance Catwalk -> Pier 9")',
          labelAr: 'افتح الباب B ("ممر الصيانة العلوي ➔ رصيف ٩")',
          isCorrect: true,
          outcomeTarget:
            'You throw the deadbolt on Door B and pull Lina onto the rain-slick iron stairs toward the perimeter gate.',
          outcomeAr:
            'بتفتح ترباس الباب B وتشد لينا على السلم الحديد المبلول ناحية بوابة القطاع.',
          delta: {
            trustDelta: 6,
            masteredWords: ['biohazard', 'harbor'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_a_biohazard',
          labelTarget: 'Kick open Door A ("Biohazard Containment")',
          labelAr: 'اكسر الباب A ("حجر الخطر البيولوجي")',
          isCorrect: false,
          outcomeTarget:
            'Alarms shriek inside the containment lock! Infected lunge out of the darkness before Sami slams it shut.',
          outcomeAr:
            'صفارة الحجر صرخت جوا! مصابين هجموا من الضلمة قبل ما سامي يرزع الباب.',
          delta: {
            alertDelta: 25,
            trustDelta: -8,
            masteredWords: ['biohazard'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_wait_radio',
          labelTarget: 'Stay inside and tune the dead wall intercom',
          labelAr: 'استنى جوا وحاول تصلّح الإنتركم المفصول',
          isCorrect: false,
          outcomeTarget:
            'The front shutter bends inward! You barely scramble out the rear window in a hail of broken glass.',
          outcomeAr:
            'باب الصاج اتنى لجوه! هربتوا بالعافية من الشباك الخلفي وسط الإزاز المكسور.',
          delta: {
            alertDelta: 25,
            suppliesDelta: { food: -1 },
            trustDelta: -6,
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
      ],
      onTimeout: {
        id: 'door_timeout',
        outcomeTarget:
          '[Time expired...] The front shutter buckles. You sprint blindly through the side grate as sirens lock onto your street.',
        outcomeAr:
          '[انتهى الوقت...] الباب الصاج اتخلع. جريتوا في الضلمة وصفارات الإنذار فوق راسكم.',
        delta: {
          alertDelta: 25,
          trustDelta: -8,
        },
        nextNodeId: 'act4_gate_bottleneck',
        conditionalNext: [
          { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
        ],
      },
    },

    act4_gate_ally: {
      kind: 'dialogue_timed',
      id: 'act4_gate_ally',
      act: 4,
      locationTarget: 'Maintenance Gate 4 (Unlocked)',
      locationAr: 'بوابة الصيانة ٤ (مفتوحة)',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'A heavy padlock drops on the wet concrete. Hassan peers from behind the steel mesh with Omar wrapped in a dry wool blanket, holding a crowbar.',
      narrationAr:
        'قفل حديد تقيل بيقع على الأسفلت المبلول. حسن بيطلع من ورا السلك وعمر ملفوف في بطانية صوف دافية، وفي إيده عتلة حديد.',
      speakerId: 'hassan',
      speakerName: 'Hassan',
      speakerNameAr: 'حسن',
      speakerRoleAr: 'الأب من نقطة ٠٤',
      speakerLineTarget:
        '"You risked your pass for my boy. I cut the chain for you—take this spare medicine and cross the dry catwalk!"',
      speakerLineAr:
        '"إنت خاطرت بتذكرتك عشان ابني. قطعتلك السلسلة—خد الدواء ده وعدّي من الممر الناشف!"',
      wordHints: [
        { word: 'crowbar', glossAr: 'عتلة حديدية', isKeyWord: true },
        { word: 'catwalk', glossAr: 'ممر علوي', isKeyWord: true },
      ],
      choices: [
        {
          id: 'thank_hassan_board',
          textTarget: '"Thank you, Hassan. Get Omar onto that barge before the bridge goes."',
          textAr: '"شكراً يا حسن. طلّع عمر على المركب قبل ما الجسر يقع."',
          toneTagAr: 'شهامة ورد الجميل',
          toneTagEn: 'Mutual Respect',
          outcomeTarget:
            'Hassan grips your forearm and hands you a tin of clean rations and a fresh bandage.',
          outcomeAr:
            'حسن بيمسك دراعك بحرارة ويديك علبة أكل نضيفة وشاش طبي.',
          delta: {
            suppliesDelta: { meds: 1, food: 1 },
            alertDelta: -10,
            trustDelta: 8,
            toastAr: 'مكافأة الوفاء: دواء +1 · طعام +1',
            toastEn: 'Payoff: +1 Meds · +1 Food',
          },
          nextNodeId: 'act4_bridge_dilemma',
        },
        {
          id: 'give_lina_sketch',
          textTarget: '"Lina, give Omar the spare bandage from your bag—we move together."',
          textAr: '"يا لينا، ادّي لعمر الرباط الاحتياطي من شنطتك—هنتحرك سوا."',
          toneTagAr: 'إنسانية دافئة',
          toneTagEn: 'Warm Solidarity',
          outcomeTarget:
            'Lina tears a page of her harbor drawing for Omar. The boys trade quiet smiles in the rain.',
          outcomeAr:
            'لينا بتقطع صفحة رسمة الميناء وتديها لعمر. الولدين بيبتسموا لبعض بهدوء تحت المطر.',
          delta: {
            trustDelta: 10,
            suppliesDelta: { meds: 1 },
            memoryNoticeAr: 'لينا عمرها ما هتنسى اللحظة دي.',
            memoryNoticeEn: 'Lina will never forget this kindness.',
          },
          nextNodeId: 'act4_bridge_dilemma',
        },
        {
          id: 'hurry_through',
          textTarget: '"Keep moving—the horde is ten yards behind the fog line."',
          textAr: '"اتحركوا بسرعة—المصابين على بُعد عشر خطوات ورا الضباب."',
          toneTagAr: 'تركيز عملي',
          toneTagEn: 'Tactical Urgency',
          outcomeTarget:
            'You bolt through the side gate as Hassan pulls the chain shut behind your heels.',
          outcomeAr:
            'بتعدوا من البوابة الجانبية وحسن بيقفل السلسلة وراكم في اللحظة الأخيرة.',
          delta: {
            suppliesDelta: { meds: 1 },
            alertDelta: -8,
          },
          nextNodeId: 'act4_bridge_dilemma',
        },
      ],
      onTimeout: {
        id: 'timeout_ally_gate',
        outcomeTarget:
          '[You stayed silent...] Hassan waves you through urgently and locks the gate behind you anyway.',
        outcomeAr:
          '[التزمت الصمت...] حسن شاورلك تعدي بسرعة وقفل البوابة وراك.',
        delta: {
          suppliesDelta: { meds: 1 },
        },
        nextNodeId: 'act4_bridge_dilemma',
      },
    },

    act4_gate_bottleneck: {
      kind: 'dialogue_timed',
      id: 'act4_gate_bottleneck',
      act: 4,
      locationTarget: 'Bolted Maintenance Turnstile',
      locationAr: 'بوابة الصيانة المقفولة بالسلاسل',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Maintenance Gate 4 is padlocked from the inside. No one comes to open it. Infected pour down the ramp behind you as rusted turnstile teeth block the narrow gap.',
      narrationAr:
        'بوابة الصيانة ٤ مقفولة بقفل من جوه ومحدش جه يفتحها. المصابين نازلين من المنحدر وراكم وبوابة الحديد الضيقة سادّة الطريق.',
      speakerId: 'sami',
      speakerName: 'Sami',
      speakerNameAr: 'سامي',
      speakerRoleAr: 'عامل الميناء',
      speakerLineTarget:
        '"The chain is welded shut! We have to force the turnstile or dump weight—now!"',
      speakerLineAr:
        '"السلسلة متلحمة! لازم نكسر الحديد أو نرمي شنطة عشان نعدي—دلوقتي!"',
      wordHints: [
        { word: 'padlocked', glossAr: 'مغلق بقفل', isKeyWord: true },
        { word: 'bottleneck', glossAr: 'اختناق / ممر ضيق', isKeyWord: true },
      ],
      choices: [
        {
          id: 'ram_turnstile',
          textTarget: '"Drop the food pack and ram the hinge together—on three!"',
          textAr: '"ارموا شنطة الأكل وازقوا المفصلة سوا—واحد، اتنين، تلاتة!"',
          toneTagAr: 'تضحية بالإمدادات',
          toneTagEn: 'Sacrifice Supplies',
          outcomeTarget:
            'The rusted bolt snaps at the cost of your ration pack, letting everyone squeeze through.',
          outcomeAr:
            'المسمار الصديان اتكسر على حساب شنطة الأكل، والكل قدر يعدي من الفتحة.',
          delta: {
            suppliesDelta: { food: -1 },
            alertDelta: 12,
          },
          nextNodeId: 'act4_bridge_dilemma',
        },
        {
          id: 'sami_rear_guard',
          textTarget: '"Sami, hold them off while Nadia lifts Lina over the rail!"',
          textAr: '"يا سامي، صدهم ثانية على ما نادية ترفع لينا فوق السور!"',
          toneTagAr: 'حماية الطفلة',
          toneTagEn: 'Shield Lina',
          outcomeTarget:
            'Sami takes a brutal slash across his shoulder as he slams the grate behind you.',
          outcomeAr:
            'سامي اتجرح في كتفه وهو بيزق السلك عشان يقفل وراكم.',
          delta: {
            companionUpdates: { sami: 'injured' },
            trustDelta: 6,
            alertDelta: 10,
            memoryNoticeAr: 'سامي اتصاب عشان يحمي لينا.',
            memoryNoticeEn: 'Sami was injured shielding Lina.',
          },
          nextNodeId: 'act4_bridge_dilemma',
        },
        {
          id: 'crawl_under_pipe',
          textTarget: '"Crawl under the bilge pipe—do not stop for anything!"',
          textAr: '"ازحفوا تحت ماسورة الصرف—محدش يقف مهما حصل!"',
          toneTagAr: 'مخاطرة بدنية',
          toneTagEn: 'Crawl Under',
          outcomeTarget:
            'Freezing bilge water floods your boots; your last med kit cracks against the iron.',
          outcomeAr:
            'مية الصرف الساقعة غرقت الجزم؛ وعلبة الدواء اتشرخت في الحديد.',
          delta: {
            suppliesDelta: { meds: -1 },
            alertDelta: 15,
            trustDelta: -4,
          },
          nextNodeId: 'act4_bridge_dilemma',
        },
      ],
      onTimeout: {
        id: 'timeout_bottleneck',
        outcomeTarget:
          '[You stayed silent...] Panic breaks the line; Sami is dragged backward into the mist before Nadia hauls you over.',
        outcomeAr:
          '[التزمت الصمت...] الذعر كسر الصف؛ سامي اتشد ورا في الضباب قبل ما نادية تسحبكم فوق السور.',
        delta: {
          companionUpdates: { sami: 'separated' },
          alertDelta: 20,
          trustDelta: -10,
        },
        nextNodeId: 'act4_bridge_dilemma',
      },
    },

    act4_bridge_dilemma: {
      kind: 'dialogue_timed',
      id: 'act4_bridge_dilemma',
      act: 4,
      locationTarget: 'Collapsing Drawbridge · Span 7',
      locationAr: 'الجسر المتحرك المنهار · الباكية ٧',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Rivets shear like rifle shots. Half the drawbridge tilts into the black tide. Dr. Nadia’s boot is pinned under a fallen winch cable while Lina slips toward the open gap.',
      narrationAr:
        'المسامير بتطق زي الرصاص. نص الجسر بيميل فوق الموج الأسود. رجل د. نادية اتحشرت تحت كابل الونش ولينا بتتزحلق ناحية الفتحة.',
      speakerId: 'nadia',
      speakerName: 'Dr. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'محاصرة تحت الكابل',
      speakerLineTarget:
        '"Kareem! The cable is pinning my ankle—grab Lina first or pry this winch before the span drops!"',
      speakerLineAr:
        '"يا كريم! الكابل حشر رجلي—امسك لينا الأول أو فك الونش قبل ما الجسر يقع!"',
      wordHints: [
        { word: 'winch', glossAr: 'الونش / بكرة السحب', isKeyWord: true },
        { word: 'pinned', glossAr: 'محشور / مثبت بقوة', isKeyWord: true },
        { word: 'catwalk', glossAr: 'ممشى النجاة', isKeyWord: false },
      ],
      choices: [
        {
          id: 'save_nadia_and_lina',
          textTarget: '"Hold my belt, Lina! Help me heave the winch—nobody stays behind!"',
          textAr: '"امسكي حزامي يا لينا! ساعديني نرفع الونش—محدش هيفضل ورا!"',
          toneTagAr: 'إنقاذ الجميع تحت النار',
          toneTagEn: 'Save Dr. Nadia',
          outcomeTarget:
            'Your muscles tear against the steel winch. Nadia rips free and drags you both onto the catwalk as the span splashes below.',
          outcomeAr:
            'عضلاتك بتتقطع قدام الحديد. نادية بتتخلص وتسحبكم سوا للممر قبل ما الجسر يغرق.',
          delta: {
            alertDelta: 20,
            trustDelta: 10,
            suppliesDelta: { meds: -1 },
            companionUpdates: { nadia: 'alive' },
            addFlags: ['saved_companion_on_bridge'],
            masteredWords: ['winch'],
            memoryNoticeAr: 'د. نادية ولينا هيفتكروا شجاعتك.',
            memoryNoticeEn: 'Nadia & Lina will remember that.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'pull_lina_only',
          textTarget: '"I am sorry, Nadia—Lina, grab my hands NOW!"',
          textAr: '"آسف يا نادية—لينا، امسكي إيدي حالاً!"',
          toneTagAr: 'النجاة بالابنة فقط',
          toneTagEn: 'Pull Lina First',
          outcomeTarget:
            'You haul Lina onto the catwalk just as the girder folds. Nadia disappears into the fog on the broken pier.',
          outcomeAr:
            'بتسحب لينا للممر في نفس الثانية اللي الجسر بيقع فيها. نادية بتختفي في الضباب على الرصيف المكسور.',
          delta: {
            trustDelta: -8,
            companionUpdates: { nadia: 'separated' },
            addFlags: ['pulled_lina_first'],
            masteredWords: ['winch'],
            memoryNoticeAr: 'لينا هتفتكر إنك سيبت نادية.',
            memoryNoticeEn: 'Lina will remember you left Nadia.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'cut_winch_loose',
          textTarget: '"Kick the release pin! Cut the whole line loose—we survive alone!"',
          textAr: '"اكسر المسمار! اقطع الحبل كله—هننجو لوحدنا!"',
          toneTagAr: 'أنانية قاسية',
          toneTagEn: 'Cut Everyone Loose',
          outcomeTarget:
            'The winch recoils and drops the span with Nadia screaming below. Lina pulls away from your chest, trembling.',
          outcomeAr:
            'الونش بيفلت ويرمي الجسر بنادية في المية. لينا بتبعد عن حضنك وهي بتترعش.',
          delta: {
            trustDelta: -25,
            alertDelta: -15,
            companionUpdates: { nadia: 'dead', sami: 'separated' },
            addFlags: ['cut_everyone_loose'],
            masteredWords: ['winch'],
            memoryNoticeAr: 'لينا هتفتكر خيانتك.',
            memoryNoticeEn: 'Lina will never forgive cutting them loose.',
          },
          nextNodeId: 'act5_pier_final',
        },
      ],
      onTimeout: {
        id: 'timeout_bridge',
        outcomeTarget:
          '[You froze...] The iron beam snaps cleanly. Nadia falls into the harbor dark before your hand moves.',
        outcomeAr:
          '[تجمدت مكانك...] الكمرة الحديد اتقطمت. نادية وقعت في سواد الميناء قبل ما إيدك تتحرك.',
        delta: {
          trustDelta: -15,
          alertDelta: 18,
          companionUpdates: { nadia: 'dead' },
          addFlags: ['froze_on_bridge'],
          memoryNoticeAr: 'لينا هتفتكر شللك على الجسر.',
          memoryNoticeEn: 'Lina will remember you froze on the bridge.',
        },
        nextNodeId: 'act5_pier_final',
      },
    },

    act5_pier_final: {
      kind: 'dialogue_timed',
      id: 'act5_pier_final',
      act: 5,
      locationTarget: 'Pier 9 · The Dawn Ferry Gangway',
      locationAr: 'رصيف ٩ · ممشى عبارة الفجر',
      atmosphere: 'dawn_pier',
      narrationTarget:
        'Pale silver breaks across the harbor mist. The diesel horn of the last ferry groans as deckhands haul up the gangway chains.',
      narrationAr:
        'ضوء الفجر الفضي بيشق ضباب الميناء. نفير الديزل بتاع العبارة الأخيرة بيزمجر والبحارة بيرفعوا سلاسل الممشى.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'عند ممشى الصعود',
      speakerLineTarget:
        '"Baba, the ramp is lifting! Look at me—are we really crossing together?"',
      speakerLineAr:
        '"بابا، الممشى بيترفع! بصلي—إحنا فعلاً هنعدي سوا؟"',
      wordHints: [
        { word: 'gangway', glossAr: 'ممشى الصعود للسفينة', isKeyWord: true },
        { word: 'crossing', glossAr: 'العبور', isKeyWord: true },
      ],
      choices: [
        {
          id: 'board_with_sketch',
          textTarget: '"Together, habibti. Keep your notebook open—draw the sunrise."',
          textAr: '"سوا يا حبيبتي. افتحي كراستك—وارسمي شروق الشمس."',
          toneTagAr: 'أمل وصمود',
          toneTagEn: 'Cross Together',
          outcomeTarget:
            'You lift Lina over the steel lip and climb aboard as the ferry horn clears the mist.',
          outcomeAr:
            'بترفع لينا فوق حافة المركب وتطلع وراها وصافرة العبارة بتشق الضباب.',
          delta: {
            trustDelta: 6,
            masteredWords: ['gangway'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'push_her_ahead',
          textTarget: '"Get onto the deck first—do not look back at the gate!"',
          textAr: '"اطلعي على السطح الأول—ماتبصيش وراكي على البوابة!"',
          toneTagAr: 'حماية أولاً',
          toneTagEn: 'Protect Her First',
          outcomeTarget:
            'Deckhands catch Lina’s coat as you leap the widening gap onto the iron hull.',
          outcomeAr:
            'البحارة بيمسكوا جاكيت لينا وإنت بتنط فوق المسافة اللي بتوسع على جسم المركب.',
          delta: {
            trustDelta: 2,
            masteredWords: ['gangway'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'cold_boarding',
          textTarget: '"Keep your head down and find an empty bench."',
          textAr: '"وطي راسك واقعدي على أي دكة فاضية."',
          toneTagAr: 'صمت بارد',
          toneTagEn: 'Cold Distance',
          outcomeTarget:
            'You step onto the wet iron deck without touching her shoulder.',
          outcomeAr:
            'بتطلع على سطح المركب المبلول من غير ما تلمس كتفها.',
          delta: {
            trustDelta: -4,
            masteredWords: ['gangway'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
      ],
      onTimeout: {
        id: 'timeout_final_ramp',
        outcomeTarget:
          '[You stayed silent...] A deckhand grabs Lina by the collar and hauls her over the rail as the engine roars.',
        outcomeAr:
          '[التزمت الصمت...] بحار شد لينا من ياقة الجاكيت وطلعها فوق السور والمكنة بتدور.',
        delta: {
          trustDelta: -6,
        },
        nextNodeId: 'act5_ending_debrief',
      },
    },

    act5_ending_debrief: {
      kind: 'ending_debrief',
      id: 'act5_ending_debrief',
      act: 5,
      endings: {
        dawn_over_harbor: {
          id: 'dawn_over_harbor',
          code: 'A',
          titleTarget: 'Ending A — Dawn Over the Harbor',
          titleAr: 'النهاية A — فجر فوق الميناء',
          taglineTarget: 'High Trust · Dr. Nadia Alive · Human Promise Kept',
          taglineAr: 'ثقة عالية · د. نادية على قيد الحياة · النجاة بالإنسانية',
          epilogueTarget:
            'On the upper deck, gold light breaks across the water. Dr. Nadia wraps a blanket around Lina’s shoulders as your daughter opens her cracked notebook and sketches the harbor lighthouse—whole, unbroken, and waiting.',
          epilogueAr:
            'فوق السطح العلوي، نور الدهب بيفرش على المية. د. نادية بتغطي كتف لينا ببطانية، وبنتك بتفتح كراستها المشروخة وترسم فنار الميناء—واقف، سليم، ومستني فجر جديد.',
          linaFinalQuoteTarget: '"You remembered every promise, Baba. Even when the sirens started."',
          linaFinalQuoteAr: '"انت افتكرت كل وعد يا بابا. حتى لما الصفارات اشتغلت."',
          tone: 'hopeful',
        },
        the_heavy_coat: {
          id: 'the_heavy_coat',
          code: 'B',
          titleTarget: 'Ending B — The Heavy Coat',
          titleAr: 'النهاية B — المعطف الثقيل',
          taglineTarget: 'High Trust · High Cost at the Bridge',
          taglineAr: 'ثقة قائمة · ثمن تقيل اتدفع عند الجسر',
          epilogueTarget:
            'You made the ferry, and Lina sits pressed warmly against your sleeve. Yet whenever the harbor wind blows across the railing, both of you look back toward the collapsed bridge where someone called your name.',
          epilogueAr:
            'لحقتوا العبارة، ولينا قاعدة دافية جنب دراعك. لكن كل ما ريح الميناء تعدي، انتوا الاتنين بتبصوا ورا ناحية الجسر المنهار والاسم اللي اتندى في الضباب.',
          linaFinalQuoteTarget: '"We survived, Baba... why does my coat still feel so heavy?"',
          linaFinalQuoteAr: '"إحنا نجينا يا بابا... بس ليه الجاكيت لسه تقيل أوي كده؟"',
          tone: 'bittersweet',
        },
        cold_water: {
          id: 'cold_water',
          code: 'C',
          titleTarget: 'Ending C — Cold Water',
          titleAr: 'النهاية C — مياه باردة',
          taglineTarget: 'Low Trust · Hardened Pragmatist',
          taglineAr: 'ثقة مكسورة · النجاة بأي ثمن',
          epilogueTarget:
            'The ferry clears the breakwater safely. You kept the passes and cut every knot that slowed you down—yet on the bench across from you, Lina closes her notebook and refuses to look up from the iron deck.',
          epilogueAr:
            'العبارة عدّت حاجز الأمواج بأمان. حافظت على التذاكر وقطعت كل حبل عطلك—لكن على الدكة اللي قدامك، لينا بتقفل كراستها وترفض ترفع عينها عن الحديد.',
          linaFinalQuoteTarget: '"You got us onto the boat. Was it worth who you had to become?"',
          linaFinalQuoteAr: '"إنت طلعتنا المركب. بس كان يستاهل الشخص اللي بقيت عليه؟"',
          tone: 'cold',
        },
        the_empty_ticket: {
          id: 'the_empty_ticket',
          code: 'D',
          titleTarget: 'Ending D — The Empty Ticket',
          titleAr: 'النهاية D — التذكرة الفارغة',
          taglineTarget: 'Alert Maxed & 0 Meds · Irreversible Sacrifice',
          taglineAr: 'تأهب أقصى وصفر دواء · تضحية لا رجعة فيها',
          epilogueTarget:
            'With sirens screaming at the pier gate and the medicine gone, the infected rush the gangway. Kareem locks the steel boarding chain from the pier side, presses both passes into Lina’s palm, and holds the gate alone as the ferry pulls into the dawn.',
          epilogueAr:
            'مع صريخ الإنذار ونفاد الدواء، المصابين بيهجموا على الممشى. كريم بيقفل سلسلة الصعود من بره، يطبق إيده على التذكرتين جوا كف لينا، ويقف لوحده قدام البوابة والعبارة بتبعد في ضوء الفجر.',
          linaFinalQuoteTarget: '"Baba! Let go of the gate—the boat is moving! Baba!"',
          linaFinalQuoteAr: '"بابا! سيب البوابة—المركب بيتحرك! يا بابا!"',
          tone: 'sacrifice',
        },
      },
    },
  },
};
