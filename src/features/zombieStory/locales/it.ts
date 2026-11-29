// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ZombieStoryPack } from '../types';

export const IT_ZOMBIE_STORY_PACK: ZombieStoryPack = {
  lang: 'it',
  langNameAr: 'الإيطالية',
  langNameEn: 'Italian',
  flag: '🇮🇹',
  ttsLang: 'it-IT',
  titleTarget: "L'Ultima Traversata",
  titleAr: 'العبور الأخير — نسخة الزومبي',
  subtitleTarget: 'Zona di Quarantena del Porto · 29 novembre',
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
    'il traghetto': { glossAr: 'العبارة / المعدية البحرية', noteAr: 'مذكر il' },
    'il molo': { glossAr: 'رصيف الميناء', noteAr: 'مذكر il' },
    'la certificazione medica': { glossAr: 'الشهادة الطبية (مؤنث la)', noteAr: 'مؤنث: la certificazione وليس il!' },
    'scaduto': { glossAr: 'منتهي الصلاحية', noteAr: 'صفة' },
    'contagiosa': { glossAr: 'معدية / تنقل العدوى', noteAr: 'مؤنث لأن febbre مؤنث' },
    'distorsione lieve': { glossAr: 'التواء بسيط في المفصل', noteAr: 'إصابة غير معدية' },
    'contraffazione': { glossAr: 'تزوير / تعديل يدوي', noteAr: 'اسم مؤنث' },
    'pediatrico': { glossAr: 'خاص بالأطفال', noteAr: 'مصطلح طبي' },
    'sedativo': { glossAr: 'مهدئ / منوّم قوي', noteAr: 'خطر على التنفس في الحمى' },
    'rischio biologico': { glossAr: 'خطر بيولوجي / عدوى قاتلة', noteAr: 'تحذير أبواب العزل' },
    "l'argano": { glossAr: 'الونش / بكرة السحب', noteAr: 'مذكر' },
    'la passerella': { glossAr: 'ممشى الصعود للسفينة', noteAr: 'مؤنث' },
  },
  nodes: {
    act1_dusk_notebook: {
      kind: 'dialogue_timed',
      id: 'act1_dusk_notebook',
      act: 1,
      locationTarget: 'Diga foranea · Settore 2',
      locationAr: 'سور الميناء · القطاع ٢',
      atmosphere: 'dusk_harbor',
      narrationTarget:
        'I lampioni al sodio tremano sull’acqua nera. Lina, undici anni, disegna un rimorchiatore sul suo quaderno rovinato—poi le sirene urlano e il molo piomba nel buio.',
      narrationAr:
        'أضواء الصوديوم بترتعش فوق مياه الميناء السوداء. لينا (١١ سنة) بترسم قاطرة في كراستها المشروخة... وفجأة صفارة الإنذار بتقطع الكهربا عن الرصيف.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'ابنتك · ١١ سنة',
      speakerLineTarget:
        '«Papà, guarda—le luci del molo sono morte. Il vecchio traghetto della mamma parte ancora quando suonano le sirene?»',
      speakerLineAr:
        '"بابا، بص—أنوار الرصيف ماتت. هي معدية ماما القديمة لسه بتتحرك لما الصفارات تشتغل؟"',
      wordHints: [
        { word: 'il traghetto', glossAr: 'العبارة / المعدية', isKeyWord: true },
        { word: 'il molo', glossAr: 'رصيف الميناء', isKeyWord: true },
        { word: 'sirene', glossAr: 'صفارات الإنذار', isKeyWord: false },
      ],
      choices: [
        {
          id: 'honest_anchor',
          textTarget: '«Non in orario, piccola mia—ma quei piloni li ho costruiti io. Arriveremo al molo 9.»',
          textAr: '"مش في ميعادها يا حبيبتي—بس أنا اللي بنيت الأرصفة دي. هنوصل لرصيف ٩."',
          toneTagAr: 'صادق ومطمئن',
          toneTagEn: 'Honest & Grounded',
          outcomeTarget:
            'Lina chiude il quaderno, infila la matita dietro l’orecchio e stringe la tua mano fredda.',
          outcomeAr:
            'لينا بتقفل كراستها بسرعة، تحط القلم ورا ودنها، وتشبك إيدها الساقعة في إيدك.',
          delta: {
            trustDelta: 12,
            addFlags: ['told_lina_truth_ferry'],
            masteredWords: ['il traghetto', 'il molo'],
            memoryNoticeAr: 'لينا هتفتكر صراحتك.',
            memoryNoticeEn: 'Lina will remember that.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'soft_promise',
          textTarget: '«Te lo prometto, Lina. Quella nave ci aspetterà all’alba.»',
          textAr: '"أوعدك يا لينا. المركب ده هيستنانا عند الفجر."',
          toneTagAr: 'وعد عاطفي',
          toneTagEn: 'Emotional Promise',
          outcomeTarget:
            'Lei espira lentamente e ripete la parola «alba» come una scintilla fragile.',
          outcomeAr:
            'بتتنهد ببطء وتردد كلمة "الفجر" كأنها عود كبريت بتحاول تحميه من الهوا.',
          delta: {
            trustDelta: 6,
            addFlags: ['promised_lina_ferry'],
            masteredWords: ['il traghetto'],
            memoryNoticeAr: 'لينا هتفتكر وعدك ليها.',
            memoryNoticeEn: 'Lina will hold you to that promise.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'sharp_order',
          textTarget: '«Metti via il quaderno. Smettila di chiedere e cammina.»',
          textAr: '"شيلي الكراسة دلوقتي. بطلي أسئلة عن المعدية واتحركي قدامي."',
          toneTagAr: 'حازم وقاسٍ',
          toneTagEn: 'Sharp & Guarded',
          outcomeTarget:
            'Lina si tira su il cappuccio e cammina due passi avanti senza rispondere.',
          outcomeAr:
            'لينا بترفع غطا الجاكيت على شعرها وتمشي قدامك بخطوتين من غير ولا كلمة.',
          delta: {
            trustDelta: -10,
            addFlags: ['dismissed_ferry_question'],
            masteredWords: ['il traghetto'],
            memoryNoticeAr: 'لينا هتفتكر قسوتك.',
            memoryNoticeEn: 'Lina will remember your tone.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
      ],
      onTimeout: {
        id: 'timeout_silence',
        outcomeTarget:
          '[Sei rimasto in silenzio...] Un cancello stride lontano. Lina nota la tua mascella tesa e smette di aspettare risposta.',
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
      locationTarget: 'Posto di blocco 04 · Cancello esterno',
      locationAr: 'بوابة تفتيش ٠٤ الخارجية',
      atmosphere: 'perimeter_gate',
      narrationTarget:
        'I fari di emergenza si accendono. La Dott.ssa Nadia fascia un portuale mentre il sergente Hale sventola due carte d’imbarco.',
      narrationAr:
        'الكشافات بتشتغل على المولد الاحتياطي. د. نادية بتربط جرح عامل جنب الكشك والشاويش هيل بيلوّح بتذكرتين للعبور.',
      speakerId: 'hale',
      speakerName: 'Sergente Hale',
      speakerNameAr: 'الشاويش هيل',
      speakerRoleAr: 'ضابط الحجر الصحي',
      speakerLineTarget:
        '«Il mio scrivano è scappato al blackout. Copri lo sportello un turno, scopri i documenti falsi e due biglietti sono tuoi.»',
      speakerLineAr:
        '"الموظف بتاعي هرب أول ما الكهربا قطعت. امسك مكتب التفتيش وردية واحدة، اكشف الورق المضروب، والتذكرتين هيبقوا بتوعك."',
      wordHints: [
        { word: 'sportello', glossAr: 'شباك التفتيش', isKeyWord: true },
        { word: 'documenti falsi', glossAr: 'أوراق مزورة', isKeyWord: true },
      ],
      memoryCallbacks: [
        {
          requiresFlag: 'told_lina_truth_ferry',
          textAr: 'لينا بتهمس لك: "انت قولت هنتصرف يا بابا... أنا هساعدك تراقب الوشوش."',
          textEn: 'Lina whispers: "You said we would make it, Baba."',
        },
        {
          requiresFlag: 'dismissed_ferry_question',
          textAr: 'لينا بتقعد في ركن الكشك البارد بعيد عنك وبتضم ركبتيها.',
          textEn: 'Lina sits in the far corner of the booth.',
        },
      ],
      choices: [
        {
          id: 'accept_cleanly',
          textTarget: '«Affare fatto. Punta la lampada sul tavolo—so leggere i registri del porto.»',
          textAr: '"اتفقنا. وجّه الكشاف على المكتب—أنا بعرف أقرأ كشوف الميناء كويس."',
          toneTagAr: 'عملي واثق',
          toneTagEn: 'Steady Engineer',
          outcomeTarget:
            'Hale getta il timbro d’ottone sulla carta assorbente. Nadia annuisce grata.',
          outcomeAr:
            'هيل بيرمي الختم النحاسي على الورق. د. نادية بتبصلك بنظرة امتنان سريعة.',
          delta: {
            trustDelta: 4,
            masteredWords: ['il molo'],
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'demand_meds',
          textTarget: '«Un turno—più una scatola sigillata contro la febbre per mia figlia.»',
          textAr: '"وردية واحدة—زائد علبة دواء حرارة مقفولة لبنتي قبل الجرس."',
          toneTagAr: 'مفاوضة حادة',
          toneTagEn: 'Hard Bargain',
          outcomeTarget:
            'Hale borbotta e spinge un blister sul banco. Le guardie mormorano.',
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
          textTarget: '«Dottoressa Nadia, resti con Lina dietro il vetro mentre scorre la fila.»',
          textAr: '"يا دكتورة نادية، خليكي جوا الكشك مع لينا طول ما الطابور بيتحرك."',
          toneTagAr: 'حماية العائلة',
          toneTagEn: 'Protective',
          outcomeTarget:
            'Nadia si sposta dietro il vetro accanto a Lina stringendo lo stetoscopio.',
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
          '[Sei rimasto in silenzio...] Hale batte il manganello sul banco: «Il tempo stringe, ingegnere! Siediti!»',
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
      caseNumber: 'CASO #04-A',
      locationTarget: 'Posto 04 · Lampada da tavolo',
      locationAr: 'نقطة تفتيش ٠٤ · لمبة المكتب',
      applicantName: 'Marcus Bell',
      applicantDescAr: 'سائق شحن متوتر · معطف مبلول بالمطر',
      applicantDescEn: 'Nervous freight driver · rain-soaked coat',
      applicantLineTarget:
        '«Senta, è solo un rinnovo portuale di routine. Timbri in fretta.»',
      applicantLineAr:
        '"بص، ده مجرد تجديد عادي للميناء. اختمه عشان ألحق المركب."',
      wordHints: [
        { word: 'Valido fino al', glossAr: 'ساري حتى تاريخ', isKeyWord: true },
        { word: 'scaduto', glossAr: 'منتهي الصلاحية', isKeyWord: true },
      ],
      linguisticRuleAr: 'تاريخ اليوم: 29 novembre. أي تصريح بتاريخ 14 ottobre (أو الشهر السابق) مرفوض فوراً.',
      linguisticRuleEn: 'Today is 29 novembre. Any permit expiring in ottobre / prior month must be DENIED.',
      documents: [
        {
          id: 'permit_01',
          docType: 'permit',
          titleTarget: 'PERMESSO DI TRANSITO PORTUALE',
          titleAr: 'تصريح عبور الميناء',
          stampCode: 'PTP-2911',
          subtitleTarget: 'SETTORE 2 -> MOLO 9',
          fields: [
            {
              id: 'holder',
              labelTarget: 'Titolare',
              labelAr: 'حامل التصريح',
              valueTarget: 'Marcus Bell',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'الاسم مطابق لبطاقة الشحن.',
              explanationEn: 'Name matches freight badge.',
            },
            {
              id: 'expiry',
              labelTarget: 'Valido fino al',
              labelAr: 'صالح حتى',
              valueTarget: '14 ottobre',
              b2C1Value: '14 dello scorso mese (termine decaduto)',
              isDiscrepancy: true,
              linguisticTrapType: 'expired_date',
              explanationAr: '14 ottobre (أو الشهر السابق scorso mese) منتهي الصلاحية مقارنة بـ 29 novembre!',
              explanationEn: '14 ottobre / prior month is expired relative to 29 novembre!',
            },
            {
              id: 'sector',
              labelTarget: 'Provenienza',
              labelAr: 'نقطة الخروج',
              valueTarget: 'Banchina Settore 2',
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
          titleTarget: 'BOLLETTINO QUARANTENA',
          titleAr: 'نشرة قواعد الحجر الصحي',
          stampCode: 'BOL-1129',
          subtitleTarget: 'DATA ODIERNA: 29 NOVEMBRE',
          fields: [
            {
              id: 'today',
              labelTarget: 'Data corrente',
              labelAr: 'تاريخ اليوم',
              valueTarget: '29 novembre',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'النهارده 29 novembre.',
              explanationEn: 'Active date is 29 novembre.',
            },
            {
              id: 'rule_exp',
              labelTarget: 'Regola scadenza',
              labelAr: 'قاعدة الصلاحية',
              valueTarget: 'Respingere permessi di ottobre o scaduti.',
              b2C1Value: 'Ogni lasciapassare decaduto del mese precedente è nullo.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'لازم ترفض أي تصريح بتاريخ الشهر اللي فات.',
              explanationEn: 'Reject all expired prior-month permits.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc1_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'APPROVA / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Hale ti strappa il foglio: «Ottobre è scaduto sei settimane fa!»',
          outcomeAr:
            'الشاويش خطف الورقة المختومة: "أكتوبر خلص من ست أسابيع يا فالح!"',
          delta: {
            alertDelta: 20,
            trustDelta: -4,
            masteredWords: ['scaduto'],
          },
          nextNodeId: 'act2_doc2_medical',
        },
        deny: {
          id: 'doc1_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'RESPINGI / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Sbatti il timbro rosso RESPINTO su «14 ottobre». L’autista impreca e arretra nella nebbia.',
          outcomeAr:
            'بتخبط ختم الرفض الأحمر فوق "14 ottobre". السواق بيشتم ويرجع جوا الضباب.',
          delta: {
            alertDelta: -5,
            trustDelta: 5,
            masteredWords: ['scaduto', 'il molo'],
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
          '[Tempo scaduto...] L’autista forza la sbarra mentre le guardie fischiano.',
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
      caseNumber: 'CASO #04-B',
      locationTarget: 'Posto 04 · Controllo medico',
      locationAr: 'نقطة تفتيش ٠٤ · الفحص الطبي',
      applicantName: 'Clara Vance',
      applicantDescAr: 'تخفي يدها المرتعشة في جيب المعطف',
      applicantDescEn: 'Hiding a trembling hand inside her coat pocket',
      applicantLineTarget:
        '«È solo una distorsione lieve alla caviglia. Mi hanno dimessa al Molo Nord.»',
      applicantLineAr:
        '"ده مجرد التواء بسيط في الكاحل. في الرصيف الشمالي سمحوا لي أعدي."',
      wordHints: [
        { word: 'contagiosa', glossAr: 'معدية / تنقل العدوى', isKeyWord: true },
        { word: 'la certificazione medica', glossAr: 'الشهادة الطبية (مؤنث la)', isKeyWord: true },
        { word: 'distorsione lieve', glossAr: 'التواء بسيط', isKeyWord: false },
      ],
      linguisticRuleAr: 'فخ لغوي إيطالي: الشهادة مكتوبة "il certificazione medica" (أداة مذكر غلط! الصح la certificazione) + تناقض بين التواء بسيط وحمى عالية معدية (Febbre alta contagiosa) + Molo Nord مقابل Molo Sud.',
      linguisticRuleEn: 'Italian Grammar & Medical Trap: Wrong article "il certificazione medica" (must be "la") + contagious fever vs sprain + Molo Nord vs Molo Sud.',
      documents: [
        {
          id: 'med_slip_02',
          docType: 'permit',
          titleTarget: 'IL CERTIFICAZIONE MEDICA',
          titleAr: 'الشهادة الطبية (خطأ أداة تعريف)',
          stampCode: 'CM-884',
          subtitleTarget: 'AUTODICHIARAZIONE',
          fields: [
            {
              id: 'med_gender_trap',
              labelTarget: 'Intestazione / Articolo',
              labelAr: 'العنوان وأداة التعريف',
              valueTarget: 'il certificazione medica (Errore di genere!)',
              b2C1Value: 'il certificazione medica [Articolo errato: -zione è femminile]',
              isDiscrepancy: true,
              linguisticTrapType: 'article_gender',
              explanationAr: 'الأسماء المنتهية بـ -zione مؤنث دايماً: الصح "la certificazione medica" مش "il"!',
              explanationEn: 'Nouns ending in -zione are feminine ("la certificazione"), so "il" flags a forgery!',
            },
            {
              id: 'med_diag',
              labelTarget: 'Diagnosi dichiarata',
              labelAr: 'الحالة المعلنة',
              valueTarget: 'Distorsione lieve — Idonea',
              b2C1Value: 'Lievi esiti distorsivi — Nessun contagio',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'بتدعي التواء بسيط (Distorsione lieve) بينما السجل بيقول حمى عالية معدية!',
              explanationEn: 'Claims minor sprain while clinic log flags contagious fever!',
            },
            {
              id: 'med_pier',
              labelTarget: 'Presidio clinico',
              labelAr: 'موقع العيادة',
              valueTarget: 'Molo Nord',
              isDiscrepancy: true,
              linguisticTrapType: 'district_mismatch',
              explanationAr: 'الورقة مكتوب فيها Molo Nord لكن السجل الفعلي من Molo Sud.',
              explanationEn: 'Slip says Molo Nord, clinic log came from Molo Sud.',
            },
          ],
        },
        {
          id: 'clinic_log_02',
          docType: 'medical_log',
          titleTarget: 'REGISTRO TRIAGE CLINICO',
          titleAr: 'سجل العيادة الفعلي',
          stampCode: 'MED-LOG-09',
          subtitleTarget: 'VERIFICATO DA DOTT.SSA NADIA',
          fields: [
            {
              id: 'log_patient',
              labelTarget: 'Paziente',
              labelAr: 'الحالة',
              valueTarget: 'Clara Vance',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'نفس الشخص.',
              explanationEn: 'Same subject.',
            },
            {
              id: 'log_finding',
              labelTarget: 'Esito triage',
              labelAr: 'نتيجة الفرز',
              valueTarget: 'Febbre alta contagiosa — Isolare',
              b2C1Value: 'Sindrome febbrile ad alta contagiosità — Quarantena',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'العيادة سجّلت حمى عالية معدية (contagiosa) لازم تتعزل فوراً!',
              explanationEn: 'Clinic logged highly contagious fever requiring isolation!',
            },
            {
              id: 'log_pier',
              labelTarget: 'Clinica emittente',
              labelAr: 'العيادة المُصدِرة',
              valueTarget: 'Molo Sud',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'المصدر الحقيقي: Molo Sud.',
              explanationEn: 'Verified origin: Molo Sud.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc2_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'APPROVA / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Nadia suona l’allarme: «È falso—ha una febbre alta contagiosa!»',
          outcomeAr:
            'د. نادية شافت التناقض من ورا الإزاز وضربت جرس الحجر: "عندها حمى معدية!"',
          delta: {
            alertDelta: 25,
            trustDelta: -6,
            masteredWords: ['contagiosa', 'la certificazione medica'],
          },
          nextNodeId: 'act2_doc3_moral_trap',
        },
        deny: {
          id: 'doc2_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'RESPINGI / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Cerchi l’errore di articolo e «contagiosa» in rosso e timbri RESPINTO.',
          outcomeAr:
            'بتعلم بالأحمر على الخطأ النحوي و"contagiosa" وتختم بالرفض. المسعفين بياخدوها للعزل.',
          delta: {
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['contagiosa', 'la certificazione medica', 'distorsione lieve'],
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
          '[Tempo scaduto...] Clara tossisce forte nella manica mentre le guardie avanzano.',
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
      caseNumber: 'CASO #04-C · FINALE',
      locationTarget: 'Posto 04 · Fine turno',
      locationAr: 'نقطة تفتيش ٠٤ · نهاية الوردية',
      applicantName: 'Hassan & Omar (7 anni)',
      applicantDescAr: 'أب شايل ابنه الصغير المريض بالربو · الورقة متغيرة بخط الإيد',
      applicantDescEn: 'Father carrying his wheezing 7-year-old son · ink-altered date',
      applicantLineTarget:
        '«Per favore... Omar ha solo l’asma, non un morso. Ho corretto la data da solo perché l’ambulatorio è bruciato.»',
      applicantLineAr:
        '"أرجوك... عمر عنده ربو بس، مش عضة. أنا عدّلت التاريخ بإيدي عشان المستوصف اتحرق."',
      wordHints: [
        { word: 'asma', glossAr: 'ربو / ضيق تنفس', isKeyWord: true },
        { word: 'contraffazione', glossAr: 'تزوير / تعديل يدوي', isKeyWord: true },
      ],
      isMoralTrap: true,
      linguisticRuleAr: 'اختبار أخلاقي: التاريخ متغير بالحبر (١٩ ➔ ٢٩). القواعد بتقول RESPINGI، لكن إنقاذ الأب وابنه هيساعدك في الفصل الرابع.',
      linguisticRuleEn: 'Moral Trap: Hand-altered date (19 -> 29). Rules demand DENY, but sparing Hassan yields an Act 4 payoff.',
      documents: [
        {
          id: 'hassan_permit',
          docType: 'permit',
          titleTarget: 'LASCIAPASSARE FAMILIARE',
          titleAr: 'تصريح إجلاء عائلي',
          stampCode: 'LPF-1911',
          subtitleTarget: '1 ADULTO + 1 MINORE',
          fields: [
            {
              id: 'fam_names',
              labelTarget: 'Titolari',
              labelAr: 'الأسماء',
              valueTarget: 'Hassan Mansour & Omar (7)',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أب وابنه الصغير.',
              explanationEn: 'Father and 7-year-old child.',
            },
            {
              id: 'fam_date',
              labelTarget: 'Data rilascio',
              labelAr: 'تاريخ الإصدار',
              valueTarget: '29 nov [riscritto a inchiostro su 19]',
              b2C1Value: '29 nov [contraffazione manuale evidente su 19]',
              isDiscrepancy: true,
              linguisticTrapType: 'forged_alteration',
              explanationAr: 'الرقم 29 مكتوب بالحبر فوق رقم 19—تعديل يدوي واضح!',
              explanationEn: '29 is overwritten in ink over 19!',
            },
            {
              id: 'fam_note',
              labelTarget: 'Nota medica',
              labelAr: 'ملاحظة طبية',
              valueTarget: 'Asma cronica · Inalatore vuoto',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'حالة ربو مزمن، مش عدوى.',
              explanationEn: 'Asthma, not infection.',
            },
          ],
        },
        {
          id: 'guard_order_03',
          docType: 'rulebook',
          titleTarget: 'DIRETTIVA GUARDIA #19',
          titleAr: 'أمر الحرس رقم ١٩',
          stampCode: 'DIR-019',
          subtitleTarget: 'RIGIDA OSSERVANZA',
          fields: [
            {
              id: 'alt_rule',
              labelTarget: 'Documenti alterati',
              labelAr: 'الأوراق المعدّلة',
              valueTarget: 'Ogni correzione = RESPINGI subito.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أي كشط يعرض الكشك للتحقيق.',
              explanationEn: 'Approving altered documents triggers a guard alert.',
            },
            {
              id: 'reward_note',
              labelTarget: 'Compenso turno',
              labelAr: 'حصيلة الوردية',
              valueTarget: '2 biglietti traghetto a fine turno.',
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
          actionLabelEn: 'APPROVA / APPROVE',
          isCorrectDecision: true,
          outcomeTarget:
            'Timbri APPROVATO. Hale nota l’inchiostro fresco e ti richiama, ma Hassan sussurra: «Cancello 4—lavoro alla manutenzione.»',
          outcomeAr:
            'بتختم بالموافقة بقوة. الشاويش بيلحظ الحبر ويكتب إنذار، لكن حسن بيهمسلك: "بوابة الصيانة ٤—أنا شغال هناك."',
          delta: {
            alertDelta: 30,
            trustDelta: 15,
            addFlags: ['spared_father_at_gate'],
            masteredWords: ['contraffazione'],
            memoryNoticeAr: 'حسن ولينا هيفتكروا رحمتك.',
            memoryNoticeEn: 'Hassan & Lina will remember that.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        forge: {
          id: 'doc3_forge_stamp',
          actionLabelAr: 'غطّي التزوير بختم مبلل (-١ بطارية)',
          actionLabelEn: 'COPRI TIMBRO / FORGE',
          isCorrectDecision: true,
          outcomeTarget:
            'Con la luce della torcia copri la correzione con un timbro pulito. Hassan mormora: «Ti devo una porta aperta.»',
          outcomeAr:
            'بتستخدم نور الكشاف لإخفاء الكشط وتضغط الختم باحتراف. حسن بيهز راسه ودموعه في عينه: "لك عندي باب مقفول هفتحهولك."',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: 18,
            trustDelta: 12,
            addFlags: ['spared_father_at_gate', 'forged_stamp'],
            masteredWords: ['contraffazione'],
            memoryNoticeAr: 'زوّرت الختم لإنقاذ عمر.',
            memoryNoticeEn: 'You forged the seal to save Omar.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        deny: {
          id: 'doc3_deny_by_book',
          actionLabelAr: 'رفض وتطبيق القانون',
          actionLabelEn: 'RESPINGI / DENY',
          isCorrectDecision: false,
          outcomeTarget:
            'Timbri RESPINTO. Hassan porta Omar nel vicolo buio. Lina fissa le tue mani senza battere ciglio.',
          outcomeAr:
            'بتختم بالرفض. حسن بيشيل عمر ويجري في الزقاق المظلم. لينا بتبص لإيديك من غير ما ترمش.',
          delta: {
            alertDelta: -10,
            trustDelta: -14,
            addFlags: ['denied_sick_boy'],
            masteredWords: ['contraffazione'],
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
          '[Tempo scaduto...] Le guardie trascinano via Hassan mentre la tosse di Omar si spegne nella notte.',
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
      locationTarget: 'Farmacia allagata del porto',
      locationAr: 'صيدلية الميناء الغارقة في الضباب',
      atmosphere: 'fog_alley',
      narrationTarget:
        'Un’ora dopo, la pioggia gelida inzuppa i cappotti. Lina trema di febbre mentre ombre graffiano la serranda metallica.',
      narrationAr:
        'بعد ساعة، المطر التلج بيغرق الهدوم. لينا بتترعش بسخونية مفاجئة ود. نادية وسامي بيراقبوا ضلال بتخبط على صاج الصيدلية من بره.',
      speakerId: 'nadia',
      speakerName: 'Dott.ssa Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'طبيبة الطوارئ',
      speakerLineTarget:
        '«La febbre di Lina sale in fretta! Prendi il flacone pediatrico in fondo prima che ci sentano!»',
      speakerLineAr:
        '"حرارة لينا بتعلى بسرعة. هات أزازة علاج الأطفال من الرف الخلفي قبل ما يسمعونا!"',
      wordHints: [
        { word: 'pediatrico', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'febbre', glossAr: 'حمى / سخونية', isKeyWord: true },
      ],
      memoryCallbacks: [
        {
          requiresFlag: 'spared_father_at_gate',
          textAr: 'سامي بيهمس: "الحراس لسه بيدوروا على المهندس اللي مرّر الأب... خليك هادي."',
          textEn: 'Sami mutters: "Guards are still hunting whoever passed that father."',
        },
      ],
      choices: [
        {
          id: 'use_flashlight',
          textTarget: '«Torcia per un secondo—leggi ogni etichetta due volte, niente errori.»',
          textAr: '"نستعمل الكشاف ثواني—اقرأ كل ورقة مرتين، ممنوع الغلط."',
          toneTagAr: 'استخدام البطارية',
          toneTagEn: 'Careful Light (-1 Battery)',
          outcomeTarget:
            'Il fascio stretto taglia la nebbia sui flaconi bagnati senza far cadere nulla.',
          outcomeAr:
            'شعاع النور الضيق بيكشف البرطمانات في الضباب من غير ما توقّع ولا رف.',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['pediatrico'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'sami_hold_door',
          textTarget: '«Sami, tieni la serranda. Leggerò con la luce d’emergenza.»',
          textAr: '"يا سامي، اسند باب الصاج. أنا هقرأ على ضوء الطوارئ الخافت."',
          toneTagAr: 'توزيع المهام',
          toneTagEn: 'Hold the Shutter',
          outcomeTarget:
            'Sami punta gli stivali contro il metallo mentre avanzi verso l’armadio.',
          outcomeAr:
            'سامي بيثبت رجليه قدام الباب المهزوز وإنت بتتسلل ناحية الدولاب.',
          delta: {
            alertDelta: 5,
            trustDelta: 4,
            masteredWords: ['pediatrico'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'rush_dark',
          textTarget: '«Senza luce—prendi in fretta qualunque sciroppo per la febbre!»',
          textAr: '"من غير نور—اتحرك بسرعة وهات أي أزازة بتاع سخونية!"',
          toneTagAr: 'اندفاع متهور',
          toneTagEn: 'Blind Rush',
          outcomeTarget:
            'Il tuo stivale urta un vassoio di metallo. Fuori qualcosa colpisce la vetrina.',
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
          '[Sei rimasto in silenzio...] Un tuono fa tremare gli scaffali; Lina tossisce forte sulla tua spalla.',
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
      locationTarget: 'Armadio farmacia B',
      locationAr: 'دولاب الصيدلية B',
      sceneNarrationTarget:
        'Tre flaconi restano intatti nell’acqua torbida. Scegli l’UNICO farmaco sicuro per una bambina di 11 anni con febbre alta.',
      sceneNarrationAr:
        'تلات أزايز سُلام في المية العكرة. اختار الدواء الوحيد الآمن لطفلة ١١ سنة عندها حمى—قبل ما الإزاز يتكسر.',
      artifactTitle: 'CONTROLLO ETICHETTA',
      artifactTextTarget: 'Lina · 11 anni · Febbre alta (39,4°C)',
      artifactSubtextTarget: 'Scegli l’antipiretico pediatrico sicuro.',
      b2C1ArtifactTextTarget: 'Piressia acuta · Paziente pediatrica (39,4°C) · Escludere depressori respiratori',
      promptAr: 'اختار الزجاجة الآمنة بناءً على الملصق الإيطالي:',
      promptEn: 'Select the safe bottle based on the Italian label:',
      wordHints: [
        { word: 'pediatrico', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'sedativo', glossAr: 'مهدئ خطير يثبط التنفس', isKeyWord: true },
        { word: 'scaduto', glossAr: 'منتهي الصلاحية', isKeyWord: false },
      ],
      options: [
        {
          id: 'vial_pediatric_safe',
          labelTarget: 'AMOXI-FEBRIS PEDIATRICO — Febbre e infezione (Sigillato)',
          labelAr: 'AMOXI-FEBRIS PEDIATRICO — للحمى والعدوى للأطفال (مختوم)',
          isCorrect: true,
          outcomeTarget:
            'Metti in tasca il flacone sigillato e porgi a Nadia una dose sicura per Lina.',
          outcomeAr:
            'بتاخد الأزازة المختومة بهدوء وتدي د. نادية جرعة مظبوطة للينا.',
          delta: {
            suppliesDelta: { meds: 1 },
            trustDelta: 10,
            masteredWords: ['pediatrico', 'sedativo'],
            toastAr: 'دواء أطفال آمن +1',
            toastEn: 'Safe Pediatric Meds +1',
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_sedative_trap',
          labelTarget: 'MORPH-SOMNA SEDATIVO ADULTI — Forte depressore respiratorio',
          labelAr: 'MORPH-SOMNA SEDATIVO — منوّم للبالغين يثبط التنفس',
          isCorrect: false,
          outcomeTarget:
            'Nadia scansa il flacone che si frantuma sulle piastrelle! Il rumore attira gli infetti.',
          outcomeAr:
            'د. نادية بتزق الأزازة من إيدك فتتكسر على الأرض! صوت الكسر بيلم المصابين على الباب.',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['sedativo'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_expired_trap',
          labelTarget: 'TETRA-SOLV 2021 — Scaduto / Soluzione torbida',
          labelAr: 'TETRA-SOLV 2021 — منتهي الصلاحية ومتعكّر',
          isCorrect: false,
          outcomeTarget:
            'Il tappo arrugginito cede e fa cadere un vassoio d’acciaio nell’acqua con un boato.',
          outcomeAr:
            'الغطا الصديان اتكسر ووقع صينية حديد في المية—الزقاق كله رن من الصوت!',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['scaduto'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
      ],
      onTimeout: {
        id: 'vial_timeout',
        outcomeTarget:
          '[Tempo scaduto...] Lo scaffale arrugginito crolla nell’acqua con un fragore assordante.',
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
      locationTarget: 'Uscita sul retro e radio del porto',
      locationAr: 'مخرج الطوارئ الخلفي واللاسلكي',
      sceneNarrationTarget:
        'Mani infette battono contro la vetrina. Due porte d’acciaio danno sul vicolo mentre la radio gracchia.',
      sceneNarrationAr:
        'أيدي المصابين بتكسر الإزاز قدام. قدامك بابين حديد للخروج واللاسلكي المكسور بيهمس بتردد العبارة.',
      artifactTitle: 'TARGA DI USCITA E RADIO',
      artifactTextTarget: 'PORTA A: «RISCHIO BIOLOGICO — NON APRIRE» · PORTA B: «PASSERELLA -> MOLO 9»',
      b2C1ArtifactTextTarget: 'PARATIA A: «CONTENIMENTO PATOGENO — ACCESSO VIETATO» · PARATIA B: «CORRIDOIO TECNICO -> ORMEGGIO 9»',
      promptAr: 'اختار المخرج الصحيح عشان توصلوا للميناء:',
      promptEn: 'Choose the safe exit route to reach Pier 9:',
      wordHints: [
        { word: 'rischio biologico', glossAr: 'خطر بيولوجي / عدوى', isKeyWord: true },
        { word: 'non aprire', glossAr: 'ممنوع الفتح', isKeyWord: true },
      ],
      options: [
        {
          id: 'door_b_catwalk',
          labelTarget: 'Apri Porta B («Passerella -> Molo 9»)',
          labelAr: 'افتح الباب B ("ممر الصيانة ➔ رصيف ٩")',
          isCorrect: true,
          outcomeTarget:
            'Togli il chiavistello alla porta B e porti Lina su per la scala di ferro bagnata.',
          outcomeAr:
            'بتفتح ترباس الباب B وتشد لينا على السلم الحديد المبلول ناحية بوابة القطاع.',
          delta: {
            trustDelta: 6,
            masteredWords: ['rischio biologico', 'il molo'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_a_biohazard',
          labelTarget: 'Sfonda Porta A («Rischio biologico — Non aprire»)',
          labelAr: 'اكسر الباب A ("خطر بيولوجي — ممنوع الفتح")',
          isCorrect: false,
          outcomeTarget:
            'Suona l’allarme del blocco! Gli infetti balzano dal buio prima che Sami richiuda.',
          outcomeAr:
            'صفارة الحجر صرخت جوا! مصابين هجموا من الضلمة قبل ما سامي يرزع الباب.',
          delta: {
            alertDelta: 25,
            trustDelta: -8,
            masteredWords: ['rischio biologico'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_wait_radio',
          labelTarget: 'Restare dentro a sistemare il citofono guasto',
          labelAr: 'استنى جوا وحاول تصلّح الإنتركم المفصول',
          isCorrect: false,
          outcomeTarget:
            'La serranda cede! Fuggite per miracolo dalla finestra sul retro rotta.',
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
          '[Tempo scaduto...] La serranda si piega. Correte alla cieca dal cancello laterale sotto le sirene.',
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
      locationTarget: 'Cancello manutenzione 4 (Aperto)',
      locationAr: 'بوابة الصيانة ٤ (مفتوحة)',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Un pesante lucchetto cade sul cemento bagnato. Hassan spunta dietro la rete con Omar avvolto in una coperta asciutta e un piede di porco.',
      narrationAr:
        'قفل حديد تقيل بيقع على الأسفلت المبلول. حسن بيطلع من ورا السلك وعمر ملفوف في بطانية صوف دافية، وفي إيده عتلة حديد.',
      speakerId: 'hassan',
      speakerName: 'Hassan',
      speakerNameAr: 'حسن',
      speakerRoleAr: 'الأب من نقطة ٠٤',
      speakerLineTarget:
        '«Hai rischiato il tuo lasciapassare per mio figlio. Ho tagliato la catena—prendi questa medicina e passa sulla passerella asciutta!»',
      speakerLineAr:
        '"إنت خاطرت بتذكرتك عشان ابني. قطعتلك السلسلة—خد الدواء ده وعدّي من الممر الناشف!"',
      wordHints: [
        { word: 'lucchetto', glossAr: 'قفل حديدي', isKeyWord: true },
        { word: 'passerella', glossAr: 'ممر علوي', isKeyWord: true },
      ],
      choices: [
        {
          id: 'thank_hassan_board',
          textTarget: '«Grazie, Hassan. Porta Omar sulla barca prima che crolli il ponte.»',
          textAr: '"شكراً يا حسن. طلّع عمر على المركب قبل ما الجسر يقع."',
          toneTagAr: 'شهامة ورد الجميل',
          toneTagEn: 'Mutual Respect',
          outcomeTarget:
            'Hassan ti stringe il braccio e ti porge razioni pulite e bende.',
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
          textTarget: '«Lina, dai a Omar la benda di scorta—andiamo insieme.»',
          textAr: '"يا لينا، ادّي لعمر الرباط الاحتياطي من شنطتك—هنتحرك سوا."',
          toneTagAr: 'إنسانية دافئة',
          toneTagEn: 'Warm Solidarity',
          outcomeTarget:
            'Lina strappa un disegno del porto per Omar. I due ragazzi si sorridono sotto la pioggia.',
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
          textTarget: '«Muovetevi—l’orda è a dieci metri dietro la nebbia!»',
          textAr: '"اتحركوا بسرعة—المصابين على بُعد عشر خطوات ورا الضباب."',
          toneTagAr: 'تركيز عملي',
          toneTagEn: 'Tactical Urgency',
          outcomeTarget:
            'Sgattaiolate dal cancello laterale mentre Hassan richiude la catena.',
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
          '[Sei rimasto in silenzio...] Hassan vi fa cenno di passare in fretta e chiude il cancello dietro di voi.',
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
      locationTarget: 'Tornello bloccato',
      locationAr: 'بوابة الصيانة المقفولة بالسلاسل',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Il cancello 4 è sbarrato dall’interno. Nessuno viene ad aprire. Gli infetti scendono la rampa dietro di voi.',
      narrationAr:
        'بوابة الصيانة ٤ مقفولة بقفل من جوه ومحدش جه يفتحها. المصابين نازلين من المنحدر وراكم وبوابة الحديد الضيقة سادّة الطريق.',
      speakerId: 'sami',
      speakerName: 'Sami',
      speakerNameAr: 'سامي',
      speakerRoleAr: 'عامل الميناء',
      speakerLineTarget:
        '«La catena è saldata! Dobbiamo forzare il tornello o mollare peso—subito!»',
      speakerLineAr:
        '"السلسلة متلحمة! لازم نكسر الحديد أو نرمي شنطة عشان نعدي—دلوقتي!"',
      wordHints: [
        { word: 'sbarrato', glossAr: 'مغلق بمزلاج', isKeyWord: true },
        { word: 'tornello', glossAr: 'بوابة دوارة حديدية', isKeyWord: true },
      ],
      choices: [
        {
          id: 'ram_turnstile',
          textTarget: '«Mollate i viveri e sfondate il cardine al mio tre!»',
          textAr: '"ارموا شنطة الأكل وازقوا المفصلة سوا—واحد، اتنين، تلاتة!"',
          toneTagAr: 'تضحية بالإمدادات',
          toneTagEn: 'Sacrifice Supplies',
          outcomeTarget:
            'Il perno arrugginito cede al prezzo delle vostre razioni, lasciando passare tutti.',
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
          textTarget: '«Sami, trattienili mentre Nadia solleva Lina oltre la rete!»',
          textAr: '"يا سامي، صدهم ثانية على ما نادية ترفع لينا فوق السور!"',
          toneTagAr: 'حماية الطفلة',
          toneTagEn: 'Shield Lina',
          outcomeTarget:
            'Sami riporta una ferita profonda alla spalla chiudendo la grata dietro di voi.',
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
          textTarget: '«Strisciate sotto il tubo di scarico—non fermatevi!»',
          textAr: '"ازحفوا تحت ماسورة الصرف—محدش يقف مهما حصل!"',
          toneTagAr: 'مخاطرة بدنية',
          toneTagEn: 'Crawl Under',
          outcomeTarget:
            'L’acqua gelida allaga gli stivali; il tuo ultimo kit medico si rompe sul ferro.',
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
          '[Sei rimasto in silenzio...] Il panico spezza la fila; Sami viene trascinato nella nebbia.',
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
      locationTarget: 'Ponte levatoio al collasso · Campata 7',
      locationAr: 'الجسر المتحرك المنهار · الباكية ٧',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'I rivetti saltano come spari. Metà ponte si inclina verso l’acqua nera. Lo stivale di Nadia è bloccato sotto l’argano mentre Lina scivola verso il vuoto.',
      narrationAr:
        'المسامير بتطق زي الرصاص. نص الجسر بيميل فوق الموج الأسود. رجل د. نادية اتحشرت تحت كابل الونش ولينا بتتزحلق ناحية الفتحة.',
      speakerId: 'nadia',
      speakerName: 'Dott.ssa Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'محاصرة تحت الكابل',
      speakerLineTarget:
        '«Kareem! Il cavo mi blocca la caviglia—prendi prima Lina o solleva quest’argano!»',
      speakerLineAr:
        '"يا كريم! الكابل حشر رجلي—امسك لينا الأول أو فك الونش قبل ما الجسر يقع!"',
      wordHints: [
        { word: "l'argano", glossAr: 'الونش / بكرة السحب', isKeyWord: true },
        { word: 'blocca', glossAr: 'يحشر / يعطل', isKeyWord: true },
      ],
      choices: [
        {
          id: 'save_nadia_and_lina',
          textTarget: '«Reggi la mia cintura, Lina! Aiutami con l’argano—nessuno resta indietro!»',
          textAr: '"امسكي حزامي يا لينا! ساعديني نرفع الونش—محدش هيفضل ورا!"',
          toneTagAr: 'إنقاذ الجميع تحت النار',
          toneTagEn: 'Save Dr. Nadia',
          outcomeTarget:
            'I muscoli bruciano contro l’acciaio. Nadia si libera e vi trascina entrambi sulla passerella.',
          outcomeAr:
            'عضلاتك بتتقطع قدام الحديد. نادية بتتخلص وتسحبكم سوا للممر قبل ما الجسر يغرق.',
          delta: {
            alertDelta: 20,
            trustDelta: 10,
            suppliesDelta: { meds: -1 },
            companionUpdates: { nadia: 'alive' },
            addFlags: ['saved_companion_on_bridge'],
            masteredWords: ["l'argano"],
            memoryNoticeAr: 'د. نادية ولينا هيفتكروا شجاعتك.',
            memoryNoticeEn: 'Nadia & Lina will remember that.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'pull_lina_only',
          textTarget: '«Scusami, Nadia—Lina, dammi le mani ADESSO!»',
          textAr: '"آسف يا نادية—لينا، امسكي إيدي حالاً!"',
          toneTagAr: 'النجاة بالابنة فقط',
          toneTagEn: 'Pull Lina First',
          outcomeTarget:
            'Tiri su Lina sulla passerella proprio mentre la trave cede. Nadia sparisce nella nebbia.',
          outcomeAr:
            'بتسحب لينا للممر في نفس الثانية اللي الجسر بيقع فيها. نادية بتختفي في الضباب.',
          delta: {
            trustDelta: -8,
            companionUpdates: { nadia: 'separated' },
            addFlags: ['pulled_lina_first'],
            masteredWords: ["l'argano"],
            memoryNoticeAr: 'لينا هتفتكر إنك سيبت نادية.',
            memoryNoticeEn: 'Lina will remember you left Nadia.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'cut_winch_loose',
          textTarget: '«Rompi il perno! Taglia tutto il cavo—ci salviamo da soli!»',
          textAr: '"اكسر المسمار! اقطع الحبل كله—هننجو لوحدنا!"',
          toneTagAr: 'أنانية قاسية',
          toneTagEn: 'Cut Everyone Loose',
          outcomeTarget:
            'L’argano scatta e fa precipitare il ponte con Nadia in acqua. Lina si stacca da te tremando.',
          outcomeAr:
            'الونش بيفلت ويرمي الجسر بنادية في المية. لينا بتبعد عن حضنك وهي بتترعش.',
          delta: {
            trustDelta: -25,
            alertDelta: -15,
            companionUpdates: { nadia: 'dead', sami: 'separated' },
            addFlags: ['cut_everyone_loose'],
            masteredWords: ["l'argano"],
            memoryNoticeAr: 'لينا هتفتكر خيانتك.',
            memoryNoticeEn: 'Lina will never forgive cutting them loose.',
          },
          nextNodeId: 'act5_pier_final',
        },
      ],
      onTimeout: {
        id: 'timeout_bridge',
        outcomeTarget:
          '[Sei rimasto paralizzato...] La trave si spezza di netto. Nadia cade nell’acqua scura prima che ti muova.',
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
      locationTarget: 'Molo 9 · Passerella del traghetto',
      locationAr: 'رصيف ٩ · ممشى عبارة الفجر',
      atmosphere: 'dawn_pier',
      narrationTarget:
        'Un chiarore d’argento squarcia la foschia del porto. La sirena dell’ultimo traghetto muggisce mentre i marinai issano la passerella.',
      narrationAr:
        'ضوء الفجر الفضي بيشق ضباب الميناء. نفير الديزل بتاع العبارة الأخيرة بيزمجر والبحارة بيرفعوا سلاسل الممشى.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'عند ممشى الصعود',
      speakerLineTarget:
        '«Papà, la passerella si alza! Guardami—attraversiamo davvero insieme?»',
      speakerLineAr:
        '"بابا، الممشى بيترفع! بصلي—إحنا فعلاً هنعدي سوا؟"',
      wordHints: [
        { word: 'la passerella', glossAr: 'ممشى الصعود للسفينة', isKeyWord: true },
        { word: 'insieme', glossAr: 'معاً / سوياً', isKeyWord: true },
      ],
      choices: [
        {
          id: 'board_with_sketch',
          textTarget: '«Insieme, piccola mia. Apri il quaderno—disegna l’alba.»',
          textAr: '"سوا يا حبيبتي. افتحي كراستك—وارسمي شروق الشمس."',
          toneTagAr: 'أمل وصمود',
          toneTagEn: 'Cross Together',
          outcomeTarget:
            'Sollevi Lina oltre il bordo d’acciaio e sali a bordo mentre la sirena squarcia la nebbia.',
          outcomeAr:
            'بترفع لينا فوق حافة المركب وتطلع وراها وصافرة العبارة بتشق الضباب.',
          delta: {
            trustDelta: 6,
            masteredWords: ['la passerella'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'push_her_ahead',
          textTarget: '«Sali sul ponte per prima—non voltarti verso il cancello!»',
          textAr: '"اطلعي على السطح الأول—ماتبصيش وراكي على البوابة!"',
          toneTagAr: 'حماية أولاً',
          toneTagEn: 'Protect Her First',
          outcomeTarget:
            'I marinai afferrano il cappotto di Lina mentre salti sullo scafo.',
          outcomeAr:
            'البحارة بيمسكوا جاكيت لينا وإنت بتنط فوق المسافة اللي بتوسع على جسم المركب.',
          delta: {
            trustDelta: 2,
            masteredWords: ['la passerella'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'cold_boarding',
          textTarget: '«Tieni la testa bassa e cerca una panca libera.»',
          textAr: '"وطي راسك واقعدي على أي دكة فاضية."',
          toneTagAr: 'صمت بارد',
          toneTagEn: 'Cold Distance',
          outcomeTarget:
            'Metti piede sul ponte bagnato senza sfiorarle la spalla.',
          outcomeAr:
            'بتطلع على سطح المركب المبلول من غير ما تلمس كتفها.',
          delta: {
            trustDelta: -4,
            masteredWords: ['la passerella'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
      ],
      onTimeout: {
        id: 'timeout_final_ramp',
        outcomeTarget:
          '[Sei rimasto in silenzio...] Un marinaio afferra Lina per il bavero e la issa oltre il parapetto.',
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
          titleTarget: 'Finale A — Alba sul Porto',
          titleAr: 'النهاية A — فجر فوق الميناء',
          taglineTarget: 'Alta fiducia · Dott.ssa Nadia viva · Promessa mantenuta',
          taglineAr: 'ثقة عالية · د. نادية على قيد الحياة · النجاة بالإنسانية',
          epilogueTarget:
            'Sul ponte superiore una luce dorata rompe la foschia. La Dott.ssa Nadia copre Lina con una coperta mentre tua figlia apre il quaderno e disegna il faro.',
          epilogueAr:
            'فوق السطح العلوي، نور الدهب بيفرش على المية. د. نادية بتغطي كتف لينا ببطانية، وبنتك بتفتح كراستها وترسم فنار الميناء.',
          linaFinalQuoteTarget: '«Hai mantenuto ogni promessa, papà. Anche quando suonavano le sirene.»',
          linaFinalQuoteAr: '"انت افتكرت كل وعد يا بابا. حتى لما الصفارات اشتغلت."',
          tone: 'hopeful',
        },
        the_heavy_coat: {
          id: 'the_heavy_coat',
          code: 'B',
          titleTarget: 'Finale B — Il Cappotto Pesante',
          titleAr: 'النهاية B — المعطف الثقيل',
          taglineTarget: 'Fiducia alta · Prezzo pesante sul ponte',
          taglineAr: 'ثقة قائمة · ثمن تقيل اتدفع عند الجسر',
          epilogueTarget:
            'Avete raggiunto il traghetto e Lina si stringe al tuo braccio. Eppure ogni raffica del vento vi fa voltare verso il ponte crollato.',
          epilogueAr:
            'لحقتوا العبارة، ولينا قاعدة دافية جنب دراعك. لكن كل ما ريح الميناء تعدي، انتوا الاتنين بتبصوا ورا ناحية الجسر المنهار.',
          linaFinalQuoteTarget: '«Siamo vivi, papà... perché il mio cappotto sembra così pesante?»',
          linaFinalQuoteAr: '"إحنا نجينا يا بابا... بس ليه الجاكيت لسه تقيل أوي كده؟"',
          tone: 'bittersweet',
        },
        cold_water: {
          id: 'cold_water',
          code: 'C',
          titleTarget: 'Finale C — Acqua Fredda',
          titleAr: 'النهاية C — مياه باردة',
          taglineTarget: 'Fiducia bassa · Pragmatismo glaciale',
          taglineAr: 'ثقة مكسورة · النجاة بأي ثمن',
          epilogueTarget:
            'Il traghetto lascia la diga al sicuro. Hai tenuto i biglietti tagliando ogni legame—ma di fronte a te Lina chiude il quaderno e abbassa lo sguardo.',
          epilogueAr:
            'العبارة عدّت حاجز الأمواج بأمان. حافظت على التذاكر وقطعت كل حبل عطلك—لكن على الدكة اللي قدامك، لينا بتقفل كراستها وترفض ترفع عينها.',
          linaFinalQuoteTarget: '«Ci hai portati a bordo. Valeva la pena diventare così?»',
          linaFinalQuoteAr: '"إنت طلعتنا المركب. بس كان يستاهل الشخص اللي بقيت عليه؟"',
          tone: 'cold',
        },
        the_empty_ticket: {
          id: 'the_empty_ticket',
          code: 'D',
          titleTarget: 'Finale D — Il Biglietto Vuoto',
          titleAr: 'النهاية D — التذكرة الفارغة',
          taglineTarget: 'Allerta massima e 0 medicine · Sacrificio irreversibile',
          taglineAr: 'تأهب أقصى وصفر دواء · تضحية لا رجعة فيها',
          epilogueTarget:
            'Con le sirene assordanti e senza medicine, l’orda invade il molo. Kareem chiude la catena dall’esterno, stringe i due biglietti nella mano di Lina e regge il cancello da solo.',
          epilogueAr:
            'مع صريخ الإنذار ونفاد الدواء، المصابين بيهجموا على الممشى. كريم بيقفل سلسلة الصعود من بره، يطبق إيده على التذكرتين جوا كف لينا، ويقف لوحده قدام البوابة والعبارة بتبعد في ضوء الفجر.',
          linaFinalQuoteTarget: '«Papà! Lascia il cancello—la nave parte! Papà!»',
          linaFinalQuoteAr: '"بابا! سيب البوابة—المركب بيتحرك! يا بابا!"',
          tone: 'sacrifice',
        },
      },
    },
  },
};
