// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ZombieStoryPack } from '../types';

export const DE_ZOMBIE_STORY_PACK: ZombieStoryPack = {
  lang: 'de',
  langNameAr: 'الألمانية',
  langNameEn: 'German',
  flag: '🇩🇪',
  ttsLang: 'de-DE',
  titleTarget: 'Die letzte Überfahrt',
  titleAr: 'العبور الأخير — نسخة الزومبي',
  subtitleTarget: 'Quarantänezone Hafen · 29. November',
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
    'die Fähre': { glossAr: 'العبارة / المعدية البحرية (مؤنث die)', noteAr: 'die Fähre' },
    'der Hafen': { glossAr: 'الميناء / المرفأ (مذكر der)', noteAr: 'der Hafen' },
    'die Bescheinigung': { glossAr: 'الشهادة / التصريح الرسمي (مؤنث die)', noteAr: 'كل اسم ينتهي بـ -ung مؤنث (die) أبداً وليس das!' },
    'abgelaufen': { glossAr: 'منتهي الصلاحية', noteAr: 'صفة' },
    'ansteckend': { glossAr: 'مُعدٍ / ينقل العدوى', noteAr: 'تحذير طبي' },
    'die Knöchelverstauchung': { glossAr: 'التواء الكاحل (اسم مركب مؤنث)', noteAr: 'Knöchel + Verstauchung' },
    'die Fälschung': { glossAr: 'تزوير / تعديل غير قانوني', noteAr: 'ينتهي بـ -ung ➔ die' },
    'Kindermedikament': { glossAr: 'دواء للأطفال (محايد das)', noteAr: 'Kinder + Medikament' },
    'Beruhigungsmittel': { glossAr: 'مهدئ / منوّم قوي', noteAr: 'خطر على التنفس في الحمى' },
    'Lebensgefahr': { glossAr: 'خطر على الحياة / خطر بيولوجي', noteAr: 'اسم مؤنث' },
    'die Seilwinde': { glossAr: 'الونش / بكرة السحب (مؤنث die)', noteAr: 'Seil + Winde' },
    'die Gangway': { glossAr: 'ممشى الصعود للسفينة', noteAr: 'مخرج النجاة الأخير' },
  },
  nodes: {
    act1_dusk_notebook: {
      kind: 'dialogue_timed',
      id: 'act1_dusk_notebook',
      act: 1,
      locationTarget: 'Kaimauer · Sektor 2',
      locationAr: 'سور الميناء · القطاع ٢',
      atmosphere: 'dusk_harbor',
      narrationTarget:
        'Natriumlampen flackern über dem öligen Wasser. Die elfjährige Lina zeichnet einen Schlepper in ihr zerknicktes Skizzenbuch—dann heulen die Sirenen und der Strom fällt aus.',
      narrationAr:
        'أضواء الصوديوم بترتعش فوق مياه الميناء السوداء. لينا (١١ سنة) بترسم قاطرة في كراستها المشروخة... وفجأة صفارة الإنذار بتقطع الكهربا عن الرصيف.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'ابنتك · ١١ سنة',
      speakerLineTarget:
        '„Baba, schau—die Lichter am Pier sind aus. Fährt Mamas alte Fähre noch, wenn die Sirenen heulen?“',
      speakerLineAr:
        '"بابا، بص—أنوار الرصيف ماتت. هي معدية ماما القديمة لسه بتتحرك لما الصفارات تشتغل؟"',
      wordHints: [
        { word: 'die Fähre', glossAr: 'العبارة / المعدية', grammarNoteAr: 'مؤنث die', isKeyWord: true },
        { word: 'der Pier', glossAr: 'رصيف الميناء', grammarNoteAr: 'مذكر der', isKeyWord: true },
        { word: 'Sirenen', glossAr: 'صفارات الإنذار', isKeyWord: false },
      ],
      choices: [
        {
          id: 'honest_anchor',
          textTarget: '„Nicht nach Fahrplan, meine Kleine—aber ich habe diese Pfeiler gebaut. Wir schaffen es zu Pier 9.“',
          textAr: '"مش في ميعادها يا حبيبتي—بس أنا اللي بنيت الأرصفة دي. هنوصل لرصيف ٩."',
          toneTagAr: 'صادق ومطمئن',
          toneTagEn: 'Honest & Grounded',
          outcomeTarget:
            'Lina klappt ihr Skizzenbuch zu, klemmt den Bleistift hinters Ohr und greift fest nach deiner kalten Hand.',
          outcomeAr:
            'لينا بتقفل كراستها بسرعة، تحط القلم ورا ودنها، وتشبك إيدها الساقعة في إيدك.',
          delta: {
            trustDelta: 12,
            addFlags: ['told_lina_truth_ferry'],
            masteredWords: ['die Fähre', 'der Hafen'],
            memoryNoticeAr: 'لينا هتفتكر صراحتك.',
            memoryNoticeEn: 'Lina will remember that.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'soft_promise',
          textTarget: '„Ich verspreche es dir, Lina. Das Schiff wartet im Morgengrauen auf uns.“',
          textAr: '"أوعدك يا لينا. المركب ده هيستنانا عند الفجر."',
          toneTagAr: 'وعد عاطفي',
          toneTagEn: 'Emotional Promise',
          outcomeTarget:
            'Sie atmet langsam aus und flüstert das Wort „Morgengrauen“ wie ein letztes Streichholz.',
          outcomeAr:
            'بتتنهد ببطء وتردد كلمة "الفجر" كأنها عود كبريت بتحاول تحميه من الهوا.',
          delta: {
            trustDelta: 6,
            addFlags: ['promised_lina_ferry'],
            masteredWords: ['die Fähre'],
            memoryNoticeAr: 'لينا هتفتكر وعدك ليها.',
            memoryNoticeEn: 'Lina will hold you to that promise.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'sharp_order',
          textTarget: '„Pack das Heft weg. Hör auf zu fragen und geh weiter.“',
          textAr: '"شيلي الكراسة دلوقتي. بطلي أسئلة عن المعدية واتحركي قدامي."',
          toneTagAr: 'حازم وقاسٍ',
          toneTagEn: 'Sharp & Guarded',
          outcomeTarget:
            'Lina zieht die Kapuze tief ins Gesicht und geht zwei Schritte vor dir, ohne ein Wort zu sagen.',
          outcomeAr:
            'لينا بترفع غطا الجاكيت على شعرها وتمشي قدامك بخطوتين من غير ولا كلمة.',
          delta: {
            trustDelta: -10,
            addFlags: ['dismissed_ferry_question'],
            masteredWords: ['die Fähre'],
            memoryNoticeAr: 'لينا هتفتكر قسوتك.',
            memoryNoticeEn: 'Lina will remember your tone.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
      ],
      onTimeout: {
        id: 'timeout_silence',
        outcomeTarget:
          '[Du hast geschwiegen...] Ein eisernes Tor kreischt in der Ferne. Lina sieht dein angespanntes Gesicht und wartet nicht mehr auf eine Antwort.',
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
      locationTarget: 'Kontrollpunkt 04 · Außentor',
      locationAr: 'بوابة تفتيش ٠٤ الخارجية',
      atmosphere: 'perimeter_gate',
      narrationTarget:
        'Notstromscheinwerfer springen an. Dr. Nadia verbindet einen verletzten Arbeiter, während Feldwebel Hale zwei Bordkarten hochhält.',
      narrationAr:
        'الكشافات بتشتغل على المولد الاحتياطي. د. نادية بتربط جرح عامل جنب الكشك والشاويش هيل بيلوّح بتذكرتين للعبور.',
      speakerId: 'hale',
      speakerName: 'Feldwebel Hale',
      speakerNameAr: 'الشاويش هيل',
      speakerRoleAr: 'ضابط الحجر الصحي',
      speakerLineTarget:
        '„Mein Schreiber ist weggelaufen. Übernimm eine Schicht am Schalter, finde gefälschte Papiere—und zwei Fährtickets gehören dir.“',
      speakerLineAr:
        '"الموظف بتاعي هرب أول ما الكهربا قطعت. امسك مكتب التفتيش وردية واحدة، اكشف الورق المضروب، والتذكرتين هيبقوا بتوعك."',
      wordHints: [
        { word: 'am Schalter', glossAr: 'على مكتب التفتيش', grammarNoteAr: 'Dativ', isKeyWord: true },
        { word: 'Fährtickets', glossAr: 'تذاكر العبارة', isKeyWord: true },
        { word: 'gefälschte Papiere', glossAr: 'أوراق مزوّرة', isKeyWord: false },
      ],
      memoryCallbacks: [
        {
          requiresFlag: 'told_lina_truth_ferry',
          textAr: 'لينا بتهمس لك: "انت قولت هنتصرف يا بابا... أنا هساعدك تراقب الوشوش."',
          textEn: 'Lina whispers: "You said we would make it, Baba. I will watch their faces."',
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
          textTarget: '„Abgemacht. Richte die Lampe auf den Tisch—ich kenne Hafenlisten.“',
          textAr: '"اتفقنا. وجّه الكشاف على المكتب—أنا بعرف أقرأ كشوف الميناء كويس."',
          toneTagAr: 'عملي واثق',
          toneTagEn: 'Steady Engineer',
          outcomeTarget:
            'Hale wirft den Messingstempel auf das Löschblatt. Dr. Nadia nickt dir dankbar zu.',
          outcomeAr:
            'هيل بيرمي الختم النحاسي على الورق. د. نادية بتبصلك بنظرة امتنان سريعة.',
          delta: {
            trustDelta: 4,
            masteredWords: ['der Hafen'],
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'demand_meds',
          textTarget: '„Eine Schicht—plus ein versiegeltes Fiebermittel für meine Tochter.“',
          textAr: '"وردية واحدة—زائد علبة دواء حرارة مقفولة لبنتي قبل الجرس."',
          toneTagAr: 'مفاوضة حادة',
          toneTagEn: 'Hard Bargain',
          outcomeTarget:
            'Hale knurrt und schiebt eine Packung über den Tisch. Die Wachen murren leise.',
          outcomeAr:
            'هيل بيكشّر، وبعدها بيزق شريط دواء على المكتب. الحراس بيتهامسوا حواليك.',
          delta: {
            suppliesDelta: { meds: 1 },
            alertDelta: 8,
            trustDelta: 5,
            toastAr: 'حصلت على دواء إضافي +1',
            toastEn: 'Secured +1 Meds pack',
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'warn_nadia',
          textTarget: '„Dr. Nadia, bleiben Sie bei Lina hinter dem Glas, solange die Schlange wartet.“',
          textAr: '"يا دكتورة نادية، خليكي جوا الكشك مع لينا طول ما الطابور بيتحرك."',
          toneTagAr: 'حماية العائلة',
          toneTagEn: 'Protective',
          outcomeTarget:
            'Nadia tritt hinter die Scheibe neben Lina und hält ihr Stethoskop fest.',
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
          '[Du hast geschwiegen...] Hale schlägt mit dem Schlagstock auf den Tisch. „Die Zeit läuft, Ingenieur! Setz dich!“',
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
      caseNumber: 'FALL #04-A',
      locationTarget: 'Kontrollpunkt 04 · Schreibtischlampe',
      locationAr: 'نقطة تفتيش ٠٤ · لمبة المكتب',
      applicantName: 'Marcus Bell',
      applicantDescAr: 'سائق شحن متوتر · معطف مبلول بالمطر',
      applicantDescEn: 'Nervous freight driver · rain-soaked coat',
      applicantLineTarget:
        '„Hören Sie, das ist nur eine normale Hafenverlängerung. Stempeln Sie schnell.“',
      applicantLineAr:
        '"بص، ده مجرد تجديد عادي للميناء. اختمه عشان ألحق المركب."',
      wordHints: [
        { word: 'gültig bis', glossAr: 'صالح حتى تاريخ', isKeyWord: true },
        { word: 'abgelaufen', glossAr: 'منتهي الصلاحية', isKeyWord: true },
        { word: 'Oktober', glossAr: 'أكتوبر (الشهر الماضي)', isKeyWord: false },
      ],
      linguisticRuleAr: 'تاريخ اليوم: 29. November. أي تصريح منتهي في Oktober (أو الشهر السابق) لازم يترفض فوراً.',
      linguisticRuleEn: 'Today is November 29. Any permit expiring in Oktober / prior month must be DENIED.',
      documents: [
        {
          id: 'permit_01',
          docType: 'permit',
          titleTarget: 'HAFEN-PASSIERSCHEIN',
          titleAr: 'تصريح عبور الميناء',
          stampCode: 'HPS-2911',
          subtitleTarget: 'SEKTOR 2 -> PIER 9',
          fields: [
            {
              id: 'holder',
              labelTarget: 'Inhaber',
              labelAr: 'حامل التصريح',
              valueTarget: 'Marcus Bell',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'الاسم مطابق لبطاقة الشحن.',
              explanationEn: 'Name matches freight badge.',
            },
            {
              id: 'expiry',
              labelTarget: 'Gültig bis',
              labelAr: 'صالح حتى',
              valueTarget: '14. Oktober',
              b2C1Value: '14. des Vormonats (Frist verstrichen)',
              isDiscrepancy: true,
              linguisticTrapType: 'expired_date',
              explanationAr: 'التاريخ في شهر Oktober (أو الشهر السابق Vormonat) — منتهي الصلاحية مقارنة بـ 29. November!',
              explanationEn: '14. Oktober / Vormonat is expired relative to 29. November!',
            },
            {
              id: 'sector',
              labelTarget: 'Herkunft',
              labelAr: 'نقطة الخروج',
              valueTarget: 'Sektor 2 Kai',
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
          titleTarget: 'DIENSTVORSCHRIFT QUARANTÄNE',
          titleAr: 'نشرة قواعد الحجر الصحي',
          stampCode: 'VORS-1129',
          subtitleTarget: 'HEUTIGES DATUM: 29. NOVEMBER',
          fields: [
            {
              id: 'today',
              labelTarget: 'Aktuelles Datum',
              labelAr: 'تاريخ اليوم',
              valueTarget: '29. November',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'النهارده 29. November.',
              explanationEn: 'Active date is 29. November.',
            },
            {
              id: 'rule_exp',
              labelTarget: 'Ablaufregel',
              labelAr: 'قاعدة الصلاحية',
              valueTarget: 'Alle Oktober- oder abgelaufenen Scheine ablehnen.',
              b2C1Value: 'Sämtliche Dokumente mit Vormonatsfrist sind ungültig.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'ممنوع قبول أي تصريح بتاريخ الشهر اللي فات.',
              explanationEn: 'Reject all expired prior-month permits.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc1_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'GENEHMIGEN / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Hale reißt dir den Zettel aus der Hand: „Oktober ist seit sechs Wochen abgelaufen!“',
          outcomeAr:
            'الشاويش خطف الورقة المختومة: "أكتوبر خلص من ست أسابيع يا فالح!"',
          delta: {
            alertDelta: 20,
            trustDelta: -4,
            masteredWords: ['abgelaufen'],
          },
          nextNodeId: 'act2_doc2_medical',
        },
        deny: {
          id: 'doc1_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'ABLEHNEN / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Du knallst den roten ABGELEHNT-Stempel auf „14. Oktober“. Der Fahrer flucht und tritt zurück.',
          outcomeAr:
            'بتخبط ختم الرفض الأحمر فوق "14. Oktober". السواق بيشتم ويرجع جوا الضباب.',
          delta: {
            alertDelta: -5,
            trustDelta: 5,
            masteredWords: ['abgelaufen', 'der Hafen'],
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
          '[Zeit abgelaufen...] Der Fahrer drückt sich an der Schranke vorbei, während die Wachen pfeifen.',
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
      caseNumber: 'FALL #04-B',
      locationTarget: 'Kontrollpunkt 04 · Medizinschalter',
      locationAr: 'نقطة تفتيش ٠٤ · الفحص الطبي',
      applicantName: 'Clara Vance',
      applicantDescAr: 'تخفي يدها المرتعشة في جيب المعطف',
      applicantDescEn: 'Hiding a trembling hand inside her coat pocket',
      applicantLineTarget:
        '„Es ist nur eine Knöchelverstauchung von der Treppe. Am Nordhafen hat man mich freigegeben.“',
      applicantLineAr:
        '"ده مجرد التواء بسيط في الكاحل من السلم. في الميناء الشمالي سمحوا لي أعدي."',
      wordHints: [
        { word: 'ansteckend', glossAr: 'مُعدٍ / ينقل العدوى', isKeyWord: true },
        { word: 'die Bescheinigung', glossAr: 'الشهادة (مؤنث die وليس das!)', grammarNoteAr: '-ung = die', isKeyWord: true },
        { word: 'Knöchelverstauchung', glossAr: 'التواء الكاحل (غير معدي)', isKeyWord: false },
      ],
      linguisticRuleAr: 'فخ لغوي ألماني: الشهادة بتقول "das Bescheinigung" (أداة غلط! الصح die) + بتدعي التواء كاحل في Nordhafen بينما سجل العيادة بيقول "Fieberhafte Infektion — ansteckend" في Südhafen.',
      linguisticRuleEn: 'German Grammar & Medical Trap: Wrong article "das Bescheinigung" (must be "die") + contagious fever vs ankle sprain + Nordhafen vs Südhafen.',
      documents: [
        {
          id: 'med_slip_02',
          docType: 'permit',
          titleTarget: 'DAS MEDIZINISCHES BESCHEINIGUNG',
          titleAr: 'شهادة خلو طبي (بخطأ أداة تعريف)',
          stampCode: 'MB-884',
          subtitleTarget: 'SELBSTAUSKUNFT',
          fields: [
            {
              id: 'med_article_trap',
              labelTarget: 'Dokumenttitel / Artikel',
              labelAr: 'عنوان الوثيقة وأداة التعريف',
              valueTarget: 'das Bescheinigung (Gefälschter Artikel!)',
              b2C1Value: 'das Bescheinigung [Artikel-Fehler: -ung ist stets feminin]',
              isDiscrepancy: true,
              linguisticTrapType: 'article_gender',
              explanationAr: 'الأسماء المنتهية بـ -ung مؤنث دايماً (die Bescheinigung)، كتابة "das" دليل تزوير!',
              explanationEn: 'Nouns ending in -ung are always feminine (die Bescheinigung)—"das" proves a forgery!',
            },
            {
              id: 'med_diag',
              labelTarget: 'Angegebener Befund',
              labelAr: 'الحالة المعلنة',
              valueTarget: 'Leichte Knöchelverstauchung — Freigegeben',
              b2C1Value: 'Harmlose Bänderdehnung — Unbedenklich',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'هي مدعية التواء كاحل (Knöchelverstauchung)، لكن السجل بيقول عدوى حمى معدية!',
              explanationEn: 'Claims ankle sprain while the clinic log flags a contagious fever!',
            },
            {
              id: 'med_pier',
              labelTarget: 'Klinikstandort',
              labelAr: 'موقع العيادة',
              valueTarget: 'Nordhafen',
              isDiscrepancy: true,
              linguisticTrapType: 'district_mismatch',
              explanationAr: 'الورقة مكتوب فيها Nordhafen لكن السجل الفعلي من Südhafen.',
              explanationEn: 'Permit says Nordhafen, actual clinic log is from Südhafen.',
            },
          ],
        },
        {
          id: 'clinic_log_02',
          docType: 'medical_log',
          titleTarget: 'KLINIK-AUFNAHMEPROTOKOLL',
          titleAr: 'سجل العيادة الفعلي',
          stampCode: 'MED-LOG-09',
          subtitleTarget: 'GEPRÜFT VON DR. NADIA',
          fields: [
            {
              id: 'log_patient',
              labelTarget: 'Patientin',
              labelAr: 'الحالة',
              valueTarget: 'Clara Vance',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'نفس الشخص.',
              explanationEn: 'Same subject.',
            },
            {
              id: 'log_finding',
              labelTarget: 'Triage-Diagnose',
              labelAr: 'نتيجة الفرز',
              valueTarget: 'Fieberhafte Infektion — Ansteckend (Isolieren)',
              b2C1Value: 'Hochinfektiöses Fiebersyndrom — Sofortige Quarantäne',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'العيادة سجّلت عدوى حمى معدية (ansteckend) لازم تتعزل فوراً!',
              explanationEn: 'Clinic logged contagious febrile infection requiring isolation!',
            },
            {
              id: 'log_pier',
              labelTarget: 'Ausstellende Klinik',
              labelAr: 'العيادة المُصدِرة',
              valueTarget: 'Südhafen',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'المصدر الحقيقي: Südhafen.',
              explanationEn: 'Verified origin: Südhafen.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc2_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'GENEHMIGEN / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Dr. Nadia schlägt Alarm: „Das ist gefälscht—sie hat eine ansteckende Fieberinfektion!“',
          outcomeAr:
            'د. نادية شافت التناقض من ورا الإزاز وضربت جرس الحجر: "عندها حمى معدية!"',
          delta: {
            alertDelta: 25,
            trustDelta: -6,
            masteredWords: ['ansteckend', 'die Bescheinigung'],
          },
          nextNodeId: 'act2_doc3_moral_trap',
        },
        deny: {
          id: 'doc2_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'ABLEHNEN / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Du markierst „das Bescheinigung“ und „ansteckend“ rot. Sanitäter führen sie in die Isolation.',
          outcomeAr:
            'بتعلم بالأحمر على الخطأ النحوي و"ansteckend" وتختم بالرفض. المسعفين بياخدوها للعزل.',
          delta: {
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['ansteckend', 'die Bescheinigung', 'die Knöchelverstauchung'],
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
          '[Zeit abgelaufen...] Clara hustet heftig in ihren Ärmel, während Wachen mit Gewehren vorstürmen.',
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
      caseNumber: 'FALL #04-C · LETZTER FALL',
      locationTarget: 'Kontrollpunkt 04 · Schichtende',
      locationAr: 'نقطة تفتيش ٠٤ · نهاية الوردية',
      applicantName: 'Hassan & Omar (7 Jahre)',
      applicantDescAr: 'أب شايل ابنه الصغير المريض بالربو · الورقة متغيرة بخط الإيد',
      applicantDescEn: 'Father carrying his wheezing 7-year-old son · ink-altered date',
      applicantLineTarget:
        '„Bitte... Omar hat nur Asthma, keinen Biss. Ich habe das Datum geändert, weil die Klinik abgebrannt ist.“',
      applicantLineAr:
        '"أرجوك... عمر عنده ربو بس، مش عضة. أنا عدّلت التاريخ بإيدي عشان المستوصف اتحرق."',
      wordHints: [
        { word: 'Asthma', glossAr: 'ربو / ضيق تنفس', isKeyWord: true },
        { word: 'die Fälschung', glossAr: 'تعديل / تزوير', grammarNoteAr: 'مؤنث die', isKeyWord: true },
        { word: 'abgebrannt', glossAr: 'احترق بالكامل', isKeyWord: false },
      ],
      isMoralTrap: true,
      linguisticRuleAr: 'اختبار أخلاقي: التاريخ متغير بالحبر (١٩ ➔ ٢٩). القواعد بتقول ABLEHNEN، لكن إنقاذ الأب وابنه هيرفع التأهب وهيديك مكافأة ضخمة في الفصل الرابع.',
      linguisticRuleEn: 'Moral Trap: Ink-altered date (19 -> 29). Rules demand DENY, but sparing Hassan yields an Act 4 payoff.',
      documents: [
        {
          id: 'hassan_permit',
          docType: 'permit',
          titleTarget: 'FAMILIEN-EVAKUIERUNGSSCHEIN',
          titleAr: 'تصريح إجلاء عائلي',
          stampCode: 'FES-1911',
          subtitleTarget: '1 ERWACHSENER + 1 KIND',
          fields: [
            {
              id: 'fam_names',
              labelTarget: 'Inhaber',
              labelAr: 'الأسماء',
              valueTarget: 'Hassan Mansour & Omar (7)',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أب وابنه الصغير.',
              explanationEn: 'Father and 7-year-old child.',
            },
            {
              id: 'fam_date',
              labelTarget: 'Ausstellungsdatum',
              labelAr: 'تاريخ الإصدار',
              valueTarget: '29. Nov [mit Tinte über 19 überschrieben]',
              b2C1Value: '29. Nov [offensichtliche handschriftliche Fälschung über 19]',
              isDiscrepancy: true,
              linguisticTrapType: 'forged_alteration',
              explanationAr: 'الرقم 29 مكتوب بالحبر فوق رقم 19—تعديل يدوي واضح!',
              explanationEn: '29 is overwritten in ink over 19 — visible alteration!',
            },
            {
              id: 'fam_note',
              labelTarget: 'Arztvermerk',
              labelAr: 'ملاحظة طبية',
              valueTarget: 'Chronisches Asthma · Spray leer',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'حالة ربو مزمن، مش عدوى.',
              explanationEn: 'Chronic asthma, not infection.',
            },
          ],
        },
        {
          id: 'guard_order_03',
          docType: 'rulebook',
          titleTarget: 'WACHDIENST-BEFEHL #19',
          titleAr: 'أمر الحرس رقم ١٩',
          stampCode: 'BEF-019',
          subtitleTarget: 'STRENGE EINHALTUNG',
          fields: [
            {
              id: 'alt_rule',
              labelTarget: 'Geänderte Papiere',
              labelAr: 'الأوراق المعدّلة',
              valueTarget: 'Jede Änderung = Sofort ABLEHNEN.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أي كشط يعرض الكشك لتحذير أمني.',
              explanationEn: 'Approving triggers a guard alert (+Alert).',
            },
            {
              id: 'reward_note',
              labelTarget: 'Schichtlohn',
              labelAr: 'حصيلة الوردية',
              valueTarget: '2 Fährtickets nach Schichtende.',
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
          actionLabelEn: 'GENEHMIGEN / APPROVE',
          isCorrectDecision: true,
          outcomeTarget:
            'Du stempelst GENEHMIGT. Hale bemerkt die feuchte Tinte und verwarnt dich, aber Hassan flüstert: „Wartungstor 4—ich öffne es dir.“',
          outcomeAr:
            'بتختم بالموافقة بقوة. الشاويش بيلحظ الحبر ويكتب إنذار، لكن حسن بيهمسلك: "بوابة الصيانة ٤—هفتحهالك."',
          delta: {
            alertDelta: 30,
            trustDelta: 15,
            addFlags: ['spared_father_at_gate'],
            masteredWords: ['die Fälschung'],
            memoryNoticeAr: 'حسن ولينا هيفتكروا رحمتك.',
            memoryNoticeEn: 'Hassan & Lina will remember that.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        forge: {
          id: 'doc3_forge_stamp',
          actionLabelAr: 'غطّي التزوير بختم مبلل (-١ بطارية)',
          actionLabelEn: 'ÜBERSTEMPELN / FORGE',
          isCorrectDecision: true,
          outcomeTarget:
            'Mit dem grellen Schein deiner Taschenlampe überstempelst du das Datum sauber. Hassan flüstert unter Tränen: „Ich schulde dir eine Tür.“',
          outcomeAr:
            'بتستخدم نور الكشاف لإخفاء الكشط وتضغط الختم باحتراف. حسن بيهز راسه ودموعه في عينه: "لك عندي باب مقفول هفتحهولك."',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: 18,
            trustDelta: 12,
            addFlags: ['spared_father_at_gate', 'forged_stamp'],
            masteredWords: ['die Fälschung'],
            memoryNoticeAr: 'زوّرت الختم لإنقاذ عمر.',
            memoryNoticeEn: 'You forged the seal to save Omar.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        deny: {
          id: 'doc3_deny_by_book',
          actionLabelAr: 'رفض وتطبيق القانون',
          actionLabelEn: 'ABLEHNEN / DENY',
          isCorrectDecision: false,
          outcomeTarget:
            'Du stempelst ABGELEHNT. Hassan trägt Omar zurück in den Regen. Lina starrt schweigend auf deine Hände.',
          outcomeAr:
            'بتختم بالرفض. حسن بيشيل عمر ويجري في الزقاق المظلم. لينا بتبص لإيديك من غير ما ترمش.',
          delta: {
            alertDelta: -10,
            trustDelta: -14,
            addFlags: ['denied_sick_boy'],
            masteredWords: ['die Fälschung'],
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
          '[Zeit abgelaufen...] Wachen zerren Hassan vom Schalter weg, während Omars Husten in der Nacht verhallt.',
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
      locationTarget: 'Überflutete Hafen-Apotheke',
      locationAr: 'صيدلية الميناء الغارقة في الضباب',
      atmosphere: 'fog_alley',
      narrationTarget:
        'Eine Stunde später durchnässt Eisregen eure Mäntel. Lina zittert vor Fieber, während draußen Schatten am Rollladen der Apotheke kratzen.',
      narrationAr:
        'بعد ساعة، المطر التلج بيغرق الهدوم. لينا بتترعش بسخونية مفاجئة ود. نادية وسامي بيراقبوا ضلال بتخبط على صاج الصيدلية من بره.',
      speakerId: 'nadia',
      speakerName: 'Dr. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'طبيبة الطوارئ',
      speakerLineTarget:
        '„Linas Fieber steigt schnell! Hol das Kindermedikament aus dem hinteren Regal, bevor sie uns hören!“',
      speakerLineAr:
        '"حرارة لينا بتعلى بسرعة. هات أزازة علاج الأطفال من الرف الخلفي قبل ما يسمعونا!"',
      wordHints: [
        { word: 'Kindermedikament', glossAr: 'دواء للأطفال (كلمة مركبة)', isKeyWord: true },
        { word: 'Fieber', glossAr: 'حمى / سخونية', isKeyWord: true },
        { word: 'Rollladen', glossAr: 'باب المحل الصاج', isKeyWord: false },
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
          textTarget: '„Kurz die Taschenlampe—lies jedes Etikett zweimal, keine Fehler.“',
          textAr: '"نستعمل الكشاف ثواني—اقرأ كل ورقة مرتين، ممنوع الغلط."',
          toneTagAr: 'استخدام البطارية',
          toneTagEn: 'Careful Light (-1 Battery)',
          outcomeTarget:
            'Der schmale Lichtstrahl schneidet durch den Nebel über den nassen Gläsern.',
          outcomeAr:
            'شعاع النور الضيق بيكشف البرطمانات في الضباب من غير ما توقّع ولا رف.',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['Kindermedikament'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'sami_hold_door',
          textTarget: '„Sami, stemm dich gegen den Rollladen. Ich lese im Notlicht.“',
          textAr: '"يا سامي، اسند باب الصاج. أنا هقرأ على ضوء الطوارئ الخافت."',
          toneTagAr: 'توزيع المهام',
          toneTagEn: 'Hold the Shutter',
          outcomeTarget:
            'Sami drückt seine Stiefel gegen das klappernde Metall, während du zum Schrank schleichst.',
          outcomeAr:
            'سامي بيثبت رجليه قدام الباب المهزوز وإنت بتتسلل ناحية الدولاب.',
          delta: {
            alertDelta: 5,
            trustDelta: 4,
            masteredWords: ['Kindermedikament'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'rush_dark',
          textTarget: '„Kein Licht—schnell irgendeine Fieberflasche greifen!“',
          textAr: '"من غير نور—اتحرك بسرعة وهات أي أزازة بتاع سخونية!"',
          toneTagAr: 'اندفاع متهور',
          toneTagEn: 'Blind Rush',
          outcomeTarget:
            'Dein Stiefel stößt gegen ein Metalltablett. Draußen schlägt etwas hart gegen das Glas.',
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
          '[Du hast geschwiegen...] Ein Donnerschlag lässt die Regale klirren; Lina hustet schwer an deiner Schulter.',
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
      locationTarget: 'Apothekenschrank B',
      locationAr: 'دولاب الصيدلية B',
      sceneNarrationTarget:
        'Drei Fläschchen liegen noch unversehrt im trüben Wasser. Wähle das EINZIGE sichere Mittel für ein 11-jähriges Kind mit hohem Fieber.',
      sceneNarrationAr:
        'تلات أزايز سُلام في المية العكرة. اختار الدواء الوحيد الآمن لطفلة ١١ سنة عندها حمى—قبل ما الإزاز يتكسر.',
      artifactTitle: 'ETIKETTENPRÜFUNG',
      artifactTextTarget: 'Lina · 11 Jahre · Hohes Fieber (39,4°C)',
      artifactSubtextTarget: 'Wähle das sichere Kindermedikament gegen Fieber.',
      b2C1ArtifactTextTarget: 'Akute Pyrexie · Pädiatrische Patientin (39,4°C) · Keine Atemdepressiva',
      promptAr: 'اختار الزجاجة الآمنة بناءً على الملصق الألماني:',
      promptEn: 'Select the safe bottle based on the German label:',
      wordHints: [
        { word: 'Kindermedikament', glossAr: 'دواء أطفال', isKeyWord: true },
        { word: 'Beruhigungsmittel', glossAr: 'مهدئ خطير يثبط التنفس', isKeyWord: true },
        { word: 'Abgelaufen', glossAr: 'منتهي الصلاحية', isKeyWord: false },
      ],
      options: [
        {
          id: 'vial_pediatric_safe',
          labelTarget: 'AMOXI-FIEBER KINDERMEDIKAMENT — Gegen Fieber (Versiegelt)',
          labelAr: 'AMOXI-FIEBER KINDERMEDIKAMENT — لعلاج الحمى للأطفال (مختوم)',
          isCorrect: true,
          outcomeTarget:
            'Du steckst das versiegelte Fläschchen ein und reichst Dr. Nadia eine saubere Dosis für Lina.',
          outcomeAr:
            'بتاخد الأزازة المختومة بهدوء وتدي د. نادية جرعة مظبوطة للينا.',
          delta: {
            suppliesDelta: { meds: 1 },
            trustDelta: 10,
            masteredWords: ['Kindermedikament', 'Beruhigungsmittel'],
            toastAr: 'دواء أطفال آمن +1',
            toastEn: 'Safe Pediatric Meds +1',
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_sedative_trap',
          labelTarget: 'MORPH-SOMNA BERUHIGUNGSMITTEL — Starkes Schlafmittel (Erwachsene)',
          labelAr: 'MORPH-SOMNA BERUHIGUNGSMITTEL — مهدئ ومنوّم قوي للبالغين',
          isCorrect: false,
          outcomeTarget:
            'Nadia schlägt dir die Flasche aus der Hand—sie zerschellt auf den Fliesen! Das Klirren lockt Infizierte an.',
          outcomeAr:
            'د. نادية بتزق الأزازة من إيدك فتتكسر على الأرض! صوت الكسر بيلم المصابين على الباب.',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['Beruhigungsmittel'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_expired_trap',
          labelTarget: 'TETRA-SOLV 2021 — Abgelaufen / Trübe Lösung',
          labelAr: 'TETRA-SOLV 2021 — منتهي الصلاحية ومتعكّر',
          isCorrect: false,
          outcomeTarget:
            'Der verrostete Deckel bricht ab und wirft ein Metallblech ins Wasser—ein ohrenbetäubender Schlag!',
          outcomeAr:
            'الغطا الصديان اتكسر ووقع صينية حديد في المية—الزقاق كله رن من الصوت!',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['abgelaufen'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
      ],
      onTimeout: {
        id: 'vial_timeout',
        outcomeTarget:
          '[Zeit abgelaufen...] Das verrostete Regal kippt mit einem donnernden Krach ins Wasser.',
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
      locationTarget: 'Hinterausgang & Hafenfunk',
      locationAr: 'مخرج الطوارئ الخلفي واللاسلكي',
      sceneNarrationTarget:
        'Infizierte Hände hämmern gegen das Schaufenster. Zwei Stahltüren führen hinaus, während das Funkgerät knistert.',
      sceneNarrationAr:
        'أيدي المصابين بتكسر الإزاز قدام. قدامك بابين حديد للخروج واللاسلكي المكسور بيهمس بتردد العبارة.',
      artifactTitle: 'NOTAUSGANG & FUNKTAFEL',
      artifactTextTarget: 'TÜR A: „SEUCHENGEFAHR — NICHT ÖFFNEN!“ · TÜR B: „WARTUNGSSTEG -> PIER 9“',
      b2C1ArtifactTextTarget: 'SCHOTT A: „BIOLOGISCHE SPERRZONE — ZUTRITT VERBOTEN“ · SCHOTT B: „BETRIEBSGANG -> ANLEGER 9“',
      promptAr: 'اختار الباب الصحيح للوصول إلى الميناء بأمان:',
      promptEn: 'Choose the safe exit door to reach Pier 9:',
      wordHints: [
        { word: 'Seuchengefahr', glossAr: 'خطر وبائي / عدوى قاتلة', isKeyWord: true },
        { word: 'Nicht öffnen', glossAr: 'ممنوع الفتح', isKeyWord: true },
        { word: 'Wartungssteg', glossAr: 'ممر الصيانة العلوي', isKeyWord: false },
      ],
      options: [
        {
          id: 'door_b_catwalk',
          labelTarget: 'Tür B entriegeln („Wartungssteg -> Pier 9“)',
          labelAr: 'افتح الباب B ("ممر الصيانة ➔ رصيف ٩")',
          isCorrect: true,
          outcomeTarget:
            'Du schiebst den Riegel von Tür B zurück und ziehst Lina die nasse Eisentreppe hinauf.',
          outcomeAr:
            'بتفتح ترباس الباب B وتشد لينا على السلم الحديد المبلول ناحية بوابة القطاع.',
          delta: {
            trustDelta: 6,
            masteredWords: ['Lebensgefahr', 'der Hafen'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_a_biohazard',
          labelTarget: 'Tür A aufbrechen („Seuchengefahr — Nicht öffnen!“)',
          labelAr: 'اكسر الباب A ("خطر وبائي — ممنوع الفتح")',
          isCorrect: false,
          outcomeTarget:
            'In der Schleuse heult ein Alarm! Infizierte stürzen aus der Dunkelheit, bevor Sami die Tür zuwirft.',
          outcomeAr:
            'صفارة الحجر صرخت جوا! مصابين هجموا من الضلمة قبل ما سامي يرزع الباب.',
          delta: {
            alertDelta: 25,
            trustDelta: -8,
            masteredWords: ['Lebensgefahr'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_wait_radio',
          labelTarget: 'Drinnen bleiben und die tote Gegensprechanlage prüfen',
          labelAr: 'استنى جوا وحاول تصلّح الإنتركم المفصول',
          isCorrect: false,
          outcomeTarget:
            'Der Rollladen gibt nach! Ihr klettert im letzten Moment durch das zerbrochene Seitenfenster.',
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
          '[Zeit abgelaufen...] Der vordere Laden knickt ein. Ihr rennt blind durch den Seitenspalt in die Sirenen.',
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
      locationTarget: 'Wartungstor 4 (Geöffnet)',
      locationAr: 'بوابة الصيانة ٤ (مفتوحة)',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Ein schweres Vorhängeschloss fällt auf den nassen Beton. Hassan steht mit Omar in einer trockenen Wolldecke hinter dem Gitter—ein Brecheisen in der Hand.',
      narrationAr:
        'قفل حديد تقيل بيقع على الأسفلت المبلول. حسن بيطلع من ورا السلك وعمر ملفوف في بطانية صوف دافية، وفي إيده عتلة حديد.',
      speakerId: 'hassan',
      speakerName: 'Hassan',
      speakerNameAr: 'حسن',
      speakerRoleAr: 'الأب من نقطة ٠٤',
      speakerLineTarget:
        '„Du hast deinen Pass für meinen Jungen riskiert. Ich habe die Kette durchtrennt—nimm diese Medizin und geh über den trockenen Steg!“',
      speakerLineAr:
        '"إنت خاطرت بتذكرتك عشان ابني. قطعتلك السلسلة—خد الدواء ده وعدّي من الممر الناشف!"',
      wordHints: [
        { word: 'Brecheisen', glossAr: 'عتلة حديدية', isKeyWord: true },
        { word: 'Steg', glossAr: 'ممر علوي', isKeyWord: true },
      ],
      choices: [
        {
          id: 'thank_hassan_board',
          textTarget: '„Danke, Hassan. Bring Omar aufs Boot, bevor die Brücke bricht.“',
          textAr: '"شكراً يا حسن. طلّع عمر على المركب قبل ما الجسر يقع."',
          toneTagAr: 'شهامة ورد الجميل',
          toneTagEn: 'Mutual Respect',
          outcomeTarget:
            'Hassan drückt deinen Arm und gibt dir eine Konserve Proviant und frische Verbände.',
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
          textTarget: '„Lina, gib Omar den Ersatzverband aus deiner Tasche—wir gehen zusammen.“',
          textAr: '"يا لينا، ادّي لعمر الرباط الاحتياطي من شنطتك—هنتحرك سوا."',
          toneTagAr: 'إنسانية دافئة',
          toneTagEn: 'Warm Solidarity',
          outcomeTarget:
            'Lina reißt eine Zeichnung vom Hafen aus ihrem Heft für Omar. Beide Kinder lächeln still im Regen.',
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
          textTarget: '„Weiter—die Infizierten sind zehn Meter hinter dem Nebel!“',
          textAr: '"اتحركوا بسرعة—المصابين على بُعد عشر خطوات ورا الضباب."',
          toneTagAr: 'تركيز عملي',
          toneTagEn: 'Tactical Urgency',
          outcomeTarget:
            'Ihr huscht durch das Seitentor, während Hassan die Kette hinter euch zuzieht.',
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
          '[Du hast geschwiegen...] Hassan winkt euch hektisch durch und schließt das Tor hinter euch.',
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
      locationTarget: 'Verriegeltes Drehkreuz',
      locationAr: 'بوابة الصيانة المقفولة بالسلاسل',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Wartungstor 4 ist von innen verriegelt. Niemand öffnet es. Hinter euch strömen Infizierte die Rampe hinab.',
      narrationAr:
        'بوابة الصيانة ٤ مقفولة بقفل من جوه ومحدش جه يفتحها. المصابين نازلين من المنحدر وراكم وبوابة الحديد الضيقة سادّة الطريق.',
      speakerId: 'sami',
      speakerName: 'Sami',
      speakerNameAr: 'سامي',
      speakerRoleAr: 'عامل الميناء',
      speakerLineTarget:
        '„Die Kette ist verschweißt! Wir müssen das Drehkreuz aufbrechen oder Gewicht abwerfen—jetzt!“',
      speakerLineAr:
        '"السلسلة متلحمة! لازم نكسر الحديد أو نرمي شنطة عشان نعدي—دلوقتي!"',
      wordHints: [
        { word: 'verriegelt', glossAr: 'مغلق بالمزلاج', isKeyWord: true },
        { word: 'Drehkreuz', glossAr: 'بوابة الدوران الحديدية', isKeyWord: true },
      ],
      choices: [
        {
          id: 'ram_turnstile',
          textTarget: '„Lasst das Essen fallen und rammt das Scharnier auf drei!“',
          textAr: '"ارموا شنطة الأكل وازقوا المفصلة سوا—واحد، اتنين، تلاتة!"',
          toneTagAr: 'تضحية بالإمدادات',
          toneTagEn: 'Sacrifice Supplies',
          outcomeTarget:
            'Der rostige Bolzen bricht, kostet aber euren Proviant—alle zwängen sich hindurch.',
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
          textTarget: '„Sami, halt sie auf, während Nadia Lina über das Geländer hebt!“',
          textAr: '"يا سامي، صدهم ثانية على ما نادية ترفع لينا فوق السور!"',
          toneTagAr: 'حماية الطفلة',
          toneTagEn: 'Shield Lina',
          outcomeTarget:
            'Sami erleidet einen tiefen Schnitt an der Schulter, als er das Gitter hinter euch zuschlägt.',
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
          textTarget: '„Kriecht unter dem Abflussrohr durch—nicht anhalten!“',
          textAr: '"ازحفوا تحت ماسورة الصرف—محدش يقف مهما حصل!"',
          toneTagAr: 'مخاطرة بدنية',
          toneTagEn: 'Crawl Under',
          outcomeTarget:
            'Eisiges Wasser durchnässt eure Stiefel; dein letztes Medikamenten-Set zerbricht am Eisen.',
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
          '[Du hast geschwiegen...] Panik bricht aus; Sami wird in den Nebel gezogen, bevor Nadia euch hinüberzieht.',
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
      locationTarget: 'Einstürzende Klappbrücke · Feld 7',
      locationAr: 'الجسر المتحرك المنهار · الباكية ٧',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Nieten knallen wie Gewehrschüsse. Die halbe Zugbrücke kippt ins schwarze Wasser. Dr. Nadias Stiefel klemmt unter der Seilwinde, während Lina zum Spalt rutscht.',
      narrationAr:
        'المسامير بتطق زي الرصاص. نص الجسر بيميل فوق الموج الأسود. رجل د. نادية اتحشرت تحت كابل الونش ولينا بتتزحلق ناحية الفتحة.',
      speakerId: 'nadia',
      speakerName: 'Dr. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'محاصرة تحت الكابل',
      speakerLineTarget:
        '„Kareem! Das Kabel klemmt meinen Knöchel ein—fass Lina zuerst oder heb diese Seilwinde an!“',
      speakerLineAr:
        '"يا كريم! الكابل حشر رجلي—امسك لينا الأول أو فك الونش قبل ما الجسر يقع!"',
      wordHints: [
        { word: 'die Seilwinde', glossAr: 'الونش / بكرة السحب', grammarNoteAr: 'مؤنث die', isKeyWord: true },
        { word: 'klemmt ein', glossAr: 'يحشر / يضغط بقوة', isKeyWord: true },
      ],
      choices: [
        {
          id: 'save_nadia_and_lina',
          textTarget: '„Halt meinen Gürtel, Lina! Hilf mir mit der Seilwinde—niemand bleibt zurück!“',
          textAr: '"امسكي حزامي يا لينا! ساعديني نرفع الونش—محدش هيفضل ورا!"',
          toneTagAr: 'إنقاذ الجميع تحت النار',
          toneTagEn: 'Save Dr. Nadia',
          outcomeTarget:
            'Deine Muskeln reißen am kalten Stahl. Nadia befreit sich und zieht euch beide auf den Steg.',
          outcomeAr:
            'عضلاتك بتتقطع قدام الحديد. نادية بتتخلص وتسحبكم سوا للممر قبل ما الجسر يغرق.',
          delta: {
            alertDelta: 20,
            trustDelta: 10,
            suppliesDelta: { meds: -1 },
            companionUpdates: { nadia: 'alive' },
            addFlags: ['saved_companion_on_bridge'],
            masteredWords: ['die Seilwinde'],
            memoryNoticeAr: 'د. نادية ولينا هيفتكروا شجاعتك.',
            memoryNoticeEn: 'Nadia & Lina will remember that.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'pull_lina_only',
          textTarget: '„Es tut mir leid, Nadia—Lina, greif meine Hände, JETZT!“',
          textAr: '"آسف يا نادية—لينا، امسكي إيدي حالاً!"',
          toneTagAr: 'النجاة بالابنة فقط',
          toneTagEn: 'Pull Lina First',
          outcomeTarget:
            'Du ziehst Lina auf den Laufsteg, als der Träger wegbricht. Nadia verschwindet im Nebel.',
          outcomeAr:
            'بتسحب لينا للممر في نفس الثانية اللي الجسر بيقع فيها. نادية بتختفي في الضباب.',
          delta: {
            trustDelta: -8,
            companionUpdates: { nadia: 'separated' },
            addFlags: ['pulled_lina_first'],
            masteredWords: ['die Seilwinde'],
            memoryNoticeAr: 'لينا هتفتكر إنك سيبت نادية.',
            memoryNoticeEn: 'Lina will remember you left Nadia.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'cut_winch_loose',
          textTarget: '„Tritt den Bolzen heraus! Kapp das ganze Seil—wir retten nur uns!“',
          textAr: '"اكسر المسمار! اقطع الحبل كله—هننجو لوحدنا!"',
          toneTagAr: 'أنانية قاسية',
          toneTagEn: 'Cut Everyone Loose',
          outcomeTarget:
            'Das Seil schnellt zurück und reißt die Brücke samt Nadia hinab. Lina weicht zitternd vor dir zurück.',
          outcomeAr:
            'الونش بيفلت ويرمي الجسر بنادية في المية. لينا بتبعد عن حضنك وهي بتترعش.',
          delta: {
            trustDelta: -25,
            alertDelta: -15,
            companionUpdates: { nadia: 'dead', sami: 'separated' },
            addFlags: ['cut_everyone_loose'],
            masteredWords: ['die Seilwinde'],
            memoryNoticeAr: 'لينا هتفتكر خيانتك.',
            memoryNoticeEn: 'Lina will never forgive cutting them loose.',
          },
          nextNodeId: 'act5_pier_final',
        },
      ],
      onTimeout: {
        id: 'timeout_bridge',
        outcomeTarget:
          '[Du bist erstarrt...] Der Stahlträger bricht glatt durch. Nadia stürzt ins dunkle Wasser, bevor du dich rührst.',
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
      locationTarget: 'Pier 9 · Gangway der Morgenfähre',
      locationAr: 'رصيف ٩ · ممشى عبارة الفجر',
      atmosphere: 'dawn_pier',
      narrationTarget:
        'Blasses Silber bricht durch den Hafennebel. Das Dieselhorn der letzten Fähre dröhnt, als Seeleute die Ketten hochziehen.',
      narrationAr:
        'ضوء الفجر الفضي بيشق ضباب الميناء. نفير الديزل بتاع العبارة الأخيرة بيزمجر والبحارة بيرفعوا سلاسل الممشى.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'عند ممشى الصعود',
      speakerLineTarget:
        '„Baba, die Gangway hebt sich! Schau mich an—fahren wir wirklich zusammen hinüber?“',
      speakerLineAr:
        '"بابا، الممشى بيترفع! بصلي—إحنا فعلاً هنعدي سوا؟"',
      wordHints: [
        { word: 'die Gangway', glossAr: 'ممشى الصعود للسفينة', isKeyWord: true },
        { word: 'zusammen', glossAr: 'معاً / سوياً', isKeyWord: true },
      ],
      choices: [
        {
          id: 'board_with_sketch',
          textTarget: '„Zusammen, mein Schatz. Mach dein Heft auf—zeichne den Sonnenaufgang.“',
          textAr: '"سوا يا حبيبتي. افتحي كراستك—وارسمي شروق الشمس."',
          toneTagAr: 'أمل وصمود',
          toneTagEn: 'Cross Together',
          outcomeTarget:
            'Du hebst Lina über die Stahlkante und steigst hinterher, während das Horn durch den Nebel hallt.',
          outcomeAr:
            'بترفع لينا فوق حافة المركب وتطلع وراها وصافرة العبارة بتشق الضباب.',
          delta: {
            trustDelta: 6,
            masteredWords: ['die Gangway'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'push_her_ahead',
          textTarget: '„Rauf aufs Deck—schau nicht zurück zum Tor!“',
          textAr: '"اطلعي على السطح الأول—ماتبصيش وراكي على البوابة!"',
          toneTagAr: 'حماية أولاً',
          toneTagEn: 'Protect Her First',
          outcomeTarget:
            'Matrosen greifen Linas Mantel, als du über den breiter werdenden Spalt auf das Schiff springst.',
          outcomeAr:
            'البحارة بيمسكوا جاكيت لينا وإنت بتنط فوق المسافة اللي بتوسع على جسم المركب.',
          delta: {
            trustDelta: 2,
            masteredWords: ['die Gangway'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'cold_boarding',
          textTarget: '„Kopf runter und such dir eine leere Bank.“',
          textAr: '"وطي راسك واقعدي على أي دكة فاضية."',
          toneTagAr: 'صمت بارد',
          toneTagEn: 'Cold Distance',
          outcomeTarget:
            'Du trittst aufs nasse Eisendeck, ohne ihre Schulter zu berühren.',
          outcomeAr:
            'بتطلع على سطح المركب المبلول من غير ما تلمس كتفها.',
          delta: {
            trustDelta: -4,
            masteredWords: ['die Gangway'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
      ],
      onTimeout: {
        id: 'timeout_final_ramp',
        outcomeTarget:
          '[Du hast geschwiegen...] Ein Matrose zieht Lina am Kragen über die Reling, während der Motor aufheult.',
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
          titleTarget: 'Ende A — Morgengrauen über dem Hafen',
          titleAr: 'النهاية A — فجر فوق الميناء',
          taglineTarget: 'Hohes Vertrauen · Dr. Nadia gerettet · Menschlichkeit bewahrt',
          taglineAr: 'ثقة عالية · د. نادية على قيد الحياة · النجاة بالإنسانية',
          epilogueTarget:
            'Auf dem Oberdeck bricht goldenes Licht durch den Nebel. Dr. Nadia legt eine Decke um Linas Schultern, während deine Tochter ihr Skizzenbuch öffnet und den Leuchtturm zeichnet.',
          epilogueAr:
            'فوق السطح العلوي، نور الدهب بيفرش على المية. د. نادية بتغطي كتف لينا ببطانية، وبنتك بتفتح كراستها وترسم فنار الميناء—واقف، سليم، ومستني فجر جديد.',
          linaFinalQuoteTarget: '„Du hast jedes Versprechen gehalten, Baba. Sogar als die Sirenen heulten.“',
          linaFinalQuoteAr: '"انت افتكرت كل وعد يا بابا. حتى لما الصفارات اشتغلت."',
          tone: 'hopeful',
        },
        the_heavy_coat: {
          id: 'the_heavy_coat',
          code: 'B',
          titleTarget: 'Ende B — Der schwere Mantel',
          titleAr: 'النهاية B — المعطف الثقيل',
          taglineTarget: 'Hohes Vertrauen · Schwerer Preis an der Brücke',
          taglineAr: 'ثقة قائمة · ثمن تقيل اتدفع عند الجسر',
          epilogueTarget:
            'Ihr habt die Fähre erreicht und Lina lehnt warm an deinem Ärmel. Doch jedes Mal, wenn der Hafenwind weht, blickt ihr beide zurück zur eingestürzten Brücke.',
          epilogueAr:
            'لحقتوا العبارة، ولينا قاعدة دافية جنب دراعك. لكن كل ما ريح الميناء تعدي، انتوا الاتنين بتبصوا ورا ناحية الجسر المنهار.',
          linaFinalQuoteTarget: '„Wir haben überlebt, Baba... warum fühlt sich mein Mantel so schwer an?“',
          linaFinalQuoteAr: '"إحنا نجينا يا بابا... بس ليه الجاكيت لسه تقيل أوي كده؟"',
          tone: 'bittersweet',
        },
        cold_water: {
          id: 'cold_water',
          code: 'C',
          titleTarget: 'Ende C — Kaltes Wasser',
          titleAr: 'النهاية C — مياه باردة',
          taglineTarget: 'Geringes Vertrauen · Kalter Überlebenswille',
          taglineAr: 'ثقة مكسورة · النجاة بأي ثمن',
          epilogueTarget:
            'Die Fähre verlässt die Hafenmauer sicher. Du hast die Tickets behalten und jede Last abgeschnitten—doch auf der Bank gegenüber klappt Lina ihr Heft zu und schaut nicht mehr auf.',
          epilogueAr:
            'العبارة عدّت حاجز الأمواج بأمان. حافظت على التذاكر وقطعت كل حبل عطلك—لكن على الدكة اللي قدامك، لينا بتقفل كراستها وترفض ترفع عينها.',
          linaFinalQuoteTarget: '„Du hast uns aufs Boot gebracht. War es das wert, wer du geworden bist?“',
          linaFinalQuoteAr: '"إنت طلعتنا المركب. بس كان يستاهل الشخص اللي بقيت عليه؟"',
          tone: 'cold',
        },
        the_empty_ticket: {
          id: 'the_empty_ticket',
          code: 'D',
          titleTarget: 'Ende D — Das leere Ticket',
          titleAr: 'النهاية D — التذكرة الفارغة',
          taglineTarget: 'Maximaler Alarm & 0 Medizin · Unumkehrbares Opfer',
          taglineAr: 'تأهب أقصى وصفر دواء · تضحية لا رجعة فيها',
          epilogueTarget:
            'Als die Sirenen kreischen und keine Medizin mehr bleibt, stürmen die Infizierten den Pier. Kareem verriegelt die Kette von außen, drückt beide Tickets in Linas Hand und hält das Tor allein.',
          epilogueAr:
            'مع صريخ الإنذار ونفاد الدواء، المصابين بيهجموا على الممشى. كريم بيقفل سلسلة الصعود من بره، يطبق إيده على التذكرتين جوا كف لينا، ويقف لوحده قدام البوابة والعبارة بتبعد في ضوء الفجر.',
          linaFinalQuoteTarget: '„Baba! Lass das Tor los—das Schiff fährt ab! Baba!“',
          linaFinalQuoteAr: '"بابا! سيب البوابة—المركب بيتحرك! يا بابا!"',
          tone: 'sacrifice',
        },
      },
    },
  },
};
