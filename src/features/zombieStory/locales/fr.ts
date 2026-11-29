// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ZombieStoryPack } from '../types';

export const FR_ZOMBIE_STORY_PACK: ZombieStoryPack = {
  lang: 'fr',
  langNameAr: 'الفرنسية',
  langNameEn: 'French',
  flag: '🇫🇷',
  ttsLang: 'fr-FR',
  titleTarget: 'La Dernière Traversée',
  titleAr: 'العبور الأخير — نسخة الزومبي',
  subtitleTarget: 'Zone de Quarantaine du Port · 29 novembre',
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
    'le ferry': { glossAr: 'العبارة / المعدية البحرية (مذكر)', noteAr: 'le ferry' },
    'le port': { glossAr: 'الميناء / المرفأ', noteAr: 'le port' },
    "l'autorisation médicale": { glossAr: 'التصريح الطبي (مؤنث مع الحذف)', noteAr: 'مؤنث: médicale وليس le autorisation médical' },
    'expiré': { glossAr: 'منتهي الصلاحية', noteAr: 'صفة' },
    'contagieux': { glossAr: 'مُعدٍ / ينقل العدوى', noteAr: 'مذكر contagieux / مؤنث contagieuse' },
    'entorse bénigne': { glossAr: 'التواء بسيط غير خطير', noteAr: 'إصابة غير معدية' },
    'falsification': { glossAr: 'تزوير / تعديل يدوي', noteAr: 'اسم مؤنث' },
    'pédiatrique': { glossAr: 'خاص بالأطفال', noteAr: 'مصطلح طبي مهم' },
    'sédatif': { glossAr: 'مهدئ / منوّم قوي', noteAr: 'خطر على التنفس في الحمى' },
    'danger biologique': { glossAr: 'خطر بيولوجي / وبائي', noteAr: 'تحذير أبواب العزل' },
    'le treuil': { glossAr: 'الونش / بكرة السحب', noteAr: 'مذكر' },
    'la passerelle': { glossAr: 'ممشى الصعود للسفينة', noteAr: 'مؤنث' },
  },
  nodes: {
    act1_dusk_notebook: {
      kind: 'dialogue_timed',
      id: 'act1_dusk_notebook',
      act: 1,
      locationTarget: 'Digue du port · Secteur 2',
      locationAr: 'سور الميناء · القطاع ٢',
      atmosphere: 'dusk_harbor',
      narrationTarget:
        'Les lampes au sodium tremblent sur l’eau noire. Lina, onze ans, dessine un remorqueur dans son carnet abîmé—quand les sirènes hurlent et plongent le quai dans le noir.',
      narrationAr:
        'أضواء الصوديوم بترتعش فوق مياه الميناء السوداء. لينا (١١ سنة) بترسم قاطرة في كراستها المشروخة... وفجأة صفارة الإنذار بتقطع الكهربا عن الرصيف.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'ابنتك · ١١ سنة',
      speakerLineTarget:
        '« Papa, regarde—le quai s’est éteint. Est-ce que le vieux ferry de maman part encore quand les sirènes sonnent ? »',
      speakerLineAr:
        '"بابا، بص—أنوار الرصيف ماتت. هي معدية ماما القديمة لسه بتتحرك لما الصفارات تشتغل؟"',
      wordHints: [
        { word: 'le ferry', glossAr: 'العبارة / المعدية', isKeyWord: true },
        { word: 'le quai', glossAr: 'رصيف الميناء', isKeyWord: true },
        { word: 'sirènes', glossAr: 'صفارات الإنذار', isKeyWord: false },
      ],
      choices: [
        {
          id: 'honest_anchor',
          textTarget: '« Pas à l’heure habituelle, ma chérie—mais j’ai bâti ces piliers. On atteindra le quai 9. »',
          textAr: '"مش في ميعادها يا حبيبتي—بس أنا اللي بنيت الأرصفة دي. هنوصل لرصيف ٩."',
          toneTagAr: 'صادق ومطمئن',
          toneTagEn: 'Honest & Grounded',
          outcomeTarget:
            'Lina referme son carnet, glisse son crayon derrière l’oreille et serre ta main froide.',
          outcomeAr:
            'لينا بتقفل كراستها بسرعة، تحط القلم ورا ودنها، وتشبك إيدها الساقعة في إيدك.',
          delta: {
            trustDelta: 12,
            addFlags: ['told_lina_truth_ferry'],
            masteredWords: ['le ferry', 'le port'],
            memoryNoticeAr: 'لينا هتفتكر صراحتك.',
            memoryNoticeEn: 'Lina will remember that.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'soft_promise',
          textTarget: '« Je te le promets, Lina. Ce bateau nous attendra à l’aube. »',
          textAr: '"أوعدك يا لينا. المركب ده هيستنانا عند الفجر."',
          toneTagAr: 'وعد عاطفي',
          toneTagEn: 'Emotional Promise',
          outcomeTarget:
            'Elle expire lentement et répète le mot « aube » comme une flamme fragile.',
          outcomeAr:
            'بتتنهد ببطء وتردد كلمة "الفجر" كأنها عود كبريت بتحاول تحميه من الهوا.',
          delta: {
            trustDelta: 6,
            addFlags: ['promised_lina_ferry'],
            masteredWords: ['le ferry'],
            memoryNoticeAr: 'لينا هتفتكر وعدك ليها.',
            memoryNoticeEn: 'Lina will hold you to that promise.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'sharp_order',
          textTarget: '« Range ce carnet. Arrête de poser des questions et avance. »',
          textAr: '"شيلي الكراسة دلوقتي. بطلي أسئلة عن المعدية واتحركي قدامي."',
          toneTagAr: 'حازم وقاسٍ',
          toneTagEn: 'Sharp & Guarded',
          outcomeTarget:
            'Lina rabat sa capuche sur ses boucles et marche deux pas devant toi sans répondre.',
          outcomeAr:
            'لينا بترفع غطا الجاكيت على شعرها وتمشي قدامك بخطوتين من غير ولا كلمة.',
          delta: {
            trustDelta: -10,
            addFlags: ['dismissed_ferry_question'],
            masteredWords: ['le ferry'],
            memoryNoticeAr: 'لينا هتفتكر قسوتك.',
            memoryNoticeEn: 'Lina will remember your tone.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
      ],
      onTimeout: {
        id: 'timeout_silence',
        outcomeTarget:
          '[Tu es resté silencieux...] Une grille grince au loin. Lina voit ta mâchoire se crisper et cesse d’attendre une réponse.',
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
      locationTarget: 'Poste de contrôle 04 · Grille extérieure',
      locationAr: 'بوابة تفتيش ٠٤ الخارجية',
      atmosphere: 'perimeter_gate',
      narrationTarget:
        'Les projecteurs de secours s’allument. Dr. Nadia panse un docker tandis que le sergent Hale brandit deux cartes d’embarquement.',
      narrationAr:
        'الكشافات بتشتغل على المولد الاحتياطي. د. نادية بتربط جرح عامل جنب الكشك والشاويش هيل بيلوّح بتذكرتين للعبور.',
      speakerId: 'hale',
      speakerName: 'Sergent Hale',
      speakerNameAr: 'الشاويش هيل',
      speakerRoleAr: 'ضابط الحجر الصحي',
      speakerLineTarget:
        '« Mon commis a fui quand le courant a sauté. Tiens le guichet une heure, repère les faux papiers, et deux passes sont à toi. »',
      speakerLineAr:
        '"الموظف بتاعي هرب أول ما الكهربا قطعت. امسك مكتب التفتيش وردية واحدة، اكشف الورق المضروب، والتذكرتين هيبقوا بتوعك."',
      wordHints: [
        { word: 'le guichet', glossAr: 'شباك التفتيش', isKeyWord: true },
        { word: 'faux papiers', glossAr: 'أوراق مزورة', isKeyWord: true },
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
          textTarget: '« D’accord. Oriente la lampe sur le bureau—je sais lire les registres. »',
          textAr: '"اتفقنا. وجّه الكشاف على المكتب—أنا بعرف أقرأ كشوف الميناء كويس."',
          toneTagAr: 'عملي واثق',
          toneTagEn: 'Steady Engineer',
          outcomeTarget:
            'Hale jette le tampon en laiton sur le buvard. Dr. Nadia hoche la tête avec gratitude.',
          outcomeAr:
            'هيل بيرمي الختم النحاسي على الورق. د. نادية بتبصلك بنظرة امتنان سريعة.',
          delta: {
            trustDelta: 4,
            masteredWords: ['le port'],
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'demand_meds',
          textTarget: '« Une relève—plus une boîte scellée contre la fièvre pour ma fille. »',
          textAr: '"وردية واحدة—زائد علبة دواء حرارة مقفولة لبنتي قبل الجرس."',
          toneTagAr: 'مفاوضة حادة',
          toneTagEn: 'Hard Bargain',
          outcomeTarget:
            'Hale grogne puis pousse une plaquette sur le comptoir. Les gardes murmurent.',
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
          textTarget: '« Docteur Nadia, restez avec Lina derrière la vitre pendant le contrôle. »',
          textAr: '"يا دكتورة نادية، خليكي جوا الكشك مع لينا طول ما الطابور بيتحرك."',
          toneTagAr: 'حماية العائلة',
          toneTagEn: 'Protective',
          outcomeTarget:
            'Nadia se glisse derrière la vitre près de Lina, son stéthoscope en main.',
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
          '[Tu es resté silencieux...] Hale frappe le bureau de sa matraque : « Le temps presse, ingénieur ! Assieds-toi ! »',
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
      caseNumber: 'DOSSIER #04-A',
      locationTarget: 'Poste 04 · Lampe de bureau',
      locationAr: 'نقطة تفتيش ٠٤ · لمبة المكتب',
      applicantName: 'Marcus Bell',
      applicantDescAr: 'سائق شحن متوتر · معطف مبلول بالمطر',
      applicantDescEn: 'Nervous freight driver · rain-soaked coat',
      applicantLineTarget:
        '« Écoutez, c’est juste un renouvellement portuaire normal. Tamponnez vite. »',
      applicantLineAr:
        '"بص، ده مجرد تجديد عادي للميناء. اختمه عشان ألحق المركب."',
      wordHints: [
        { word: 'Valable jusqu’au', glossAr: 'ساري حتى تاريخ', isKeyWord: true },
        { word: 'expiré', glossAr: 'منتهي الصلاحية', isKeyWord: true },
      ],
      linguisticRuleAr: 'تاريخ اليوم: 29 novembre. أي تصريح ينتهي في octobre (أو الشهر السابق) مرفوض فوراً.',
      linguisticRuleEn: 'Today is 29 novembre. Any permit expiring in octobre / prior month must be DENIED.',
      documents: [
        {
          id: 'permit_01',
          docType: 'permit',
          titleTarget: 'LAISSEZ-PASSER PORTUAIRE',
          titleAr: 'تصريح عبور الميناء',
          stampCode: 'LPP-2911',
          subtitleTarget: 'SECTEUR 2 -> QUAI 9',
          fields: [
            {
              id: 'holder',
              labelTarget: 'Titulaire',
              labelAr: 'حامل التصريح',
              valueTarget: 'Marcus Bell',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'الاسم مطابق لبطاقة الشحن.',
              explanationEn: 'Name matches freight badge.',
            },
            {
              id: 'expiry',
              labelTarget: 'Valable jusqu’au',
              labelAr: 'صالح حتى',
              valueTarget: '14 octobre',
              b2C1Value: '14 du mois écoulé (délai échu)',
              isDiscrepancy: true,
              linguisticTrapType: 'expired_date',
              explanationAr: '14 octobre (أو الشهر السابق mois écoulé) منتهي الصلاحية مقارنة بـ 29 novembre!',
              explanationEn: '14 octobre / prior month is expired against 29 novembre!',
            },
            {
              id: 'sector',
              labelTarget: 'Origine',
              labelAr: 'نقطة الخروج',
              valueTarget: 'Quai Secteur 2',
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
          titleTarget: 'NOTE DE SERVICE QUARANTAINE',
          titleAr: 'نشرة قواعد الحجر الصحي',
          stampCode: 'NOTE-1129',
          subtitleTarget: 'DATE DU JOUR : 29 NOVEMBRE',
          fields: [
            {
              id: 'today',
              labelTarget: 'Date actuelle',
              labelAr: 'تاريخ اليوم',
              valueTarget: '29 novembre',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'النهارده 29 novembre.',
              explanationEn: 'Active date is 29 novembre.',
            },
            {
              id: 'rule_exp',
              labelTarget: 'Règle de validité',
              labelAr: 'قاعدة الصلاحية',
              valueTarget: 'Refuser tout permis d’octobre ou expiré.',
              b2C1Value: 'Tout titre échu du mois écoulé est nul.',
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
          actionLabelEn: 'VALIDER / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Hale arrache la fiche : « Octobre est expiré depuis six semaines ! »',
          outcomeAr:
            'الشاويش خطف الورقة المختومة: "أكتوبر خلص من ست أسابيع يا فالح!"',
          delta: {
            alertDelta: 20,
            trustDelta: -4,
            masteredWords: ['expiré'],
          },
          nextNodeId: 'act2_doc2_medical',
        },
        deny: {
          id: 'doc1_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'REFUSER / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Tu frappes le tampon rouge REFUSÉ sur « 14 octobre ». Le chauffeur jure et recule dans le brouillard.',
          outcomeAr:
            'بتخبط ختم الرفض الأحمر فوق "14 octobre". السواق بيشتم ويرجع جوا الضباب.',
          delta: {
            alertDelta: -5,
            trustDelta: 5,
            masteredWords: ['expiré', 'le port'],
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
          '[Temps écoulé...] Le chauffeur force la barrière pendant que les gardes sifflent.',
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
      caseNumber: 'DOSSIER #04-B',
      locationTarget: 'Poste 04 · Contrôle médical',
      locationAr: 'نقطة تفتيش ٠٤ · الفحص الطبي',
      applicantName: 'Clara Vance',
      applicantDescAr: 'تخفي يدها المرتعشة في جيب المعطف',
      applicantDescEn: 'Hiding a trembling hand inside her coat pocket',
      applicantLineTarget:
        '« Ce n’est qu’une entorse bénigne à la cheville. On m’a autorisée au Quai Nord. »',
      applicantLineAr:
        '"ده مجرد التواء بسيط في الكاحل. في الرصيف الشمالي سمحوا لي أعدي."',
      wordHints: [
        { word: 'contagieux', glossAr: 'مُعدٍ / ينقل العدوى', isKeyWord: true },
        { word: "l'autorisation médicale", glossAr: 'التصريح الطبي (مؤنث + حذف)', isKeyWord: true },
        { word: 'entorse bénigne', glossAr: 'التواء بسيط', isKeyWord: false },
      ],
      linguisticRuleAr: 'فخ لغوي فرنسي: الورقة مكتوبة "le autorisation médical" (خطأ في الأداة والتذكير! الصح l’autorisation médicale) + تناقض بين التواء بسيط وحمى حادة معدية (Fièvre aiguë contagieuse) + Quai Nord مقابل Quai Sud.',
      linguisticRuleEn: 'French Grammar & Medical Trap: Wrong elision/gender "le autorisation médical" + contagious fever vs ankle sprain + Quai Nord vs Quai Sud.',
      documents: [
        {
          id: 'med_slip_02',
          docType: 'permit',
          titleTarget: 'LE AUTORISATION MÉDICAL',
          titleAr: 'التصريح الطبي (خطأ أداة وتذكير)',
          stampCode: 'AM-884',
          subtitleTarget: 'DÉCLARATION',
          fields: [
            {
              id: 'med_gender_trap',
              labelTarget: 'Intitulé / Accord',
              labelAr: 'العنوان والتوافق النحوي',
              valueTarget: 'le autorisation médical (Erreur de genre !)',
              b2C1Value: 'le autorisation médical [Accord fautif: mot féminin]',
              isDiscrepancy: true,
              linguisticTrapType: 'article_gender',
              explanationAr: 'كلمة autorisation مؤنث وتبدأ بحرف متحرك: الصح l’autorisation médicale مش le autorisation médical!',
              explanationEn: 'Feminine noun starting with a vowel must be l’autorisation médicale!',
            },
            {
              id: 'med_diag',
              labelTarget: 'État déclaré',
              labelAr: 'الحالة المعلنة',
              valueTarget: 'Entorse bénigne — Apte',
              b2C1Value: 'Foulure bénigne — Sans risque viral',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'بتدعي التواء بسيط (Entorse bénigne) بينما السجل بيقول حمى حادة معدية!',
              explanationEn: 'Claims minor sprain while clinic log flags contagious fever!',
            },
            {
              id: 'med_pier',
              labelTarget: 'Poste clinique',
              labelAr: 'موقع العيادة',
              valueTarget: 'Quai Nord',
              isDiscrepancy: true,
              linguisticTrapType: 'district_mismatch',
              explanationAr: 'الورقة مكتوب فيها Quai Nord لكن السجل الفعلي من Quai Sud.',
              explanationEn: 'Slip says Quai Nord, clinic log came from Quai Sud.',
            },
          ],
        },
        {
          id: 'clinic_log_02',
          docType: 'medical_log',
          titleTarget: 'REGISTRE DE TRIAGE CLINIQUE',
          titleAr: 'سجل العيادة الفعلي',
          stampCode: 'MED-LOG-09',
          subtitleTarget: 'VÉRIFIÉ PAR DR NADIA',
          fields: [
            {
              id: 'log_patient',
              labelTarget: 'Patiente',
              labelAr: 'الحالة',
              valueTarget: 'Clara Vance',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'نفس الشخص.',
              explanationEn: 'Same subject.',
            },
            {
              id: 'log_finding',
              labelTarget: 'Diagnostic médical',
              labelAr: 'نتيجة الفرز',
              valueTarget: 'Fièvre aiguë contagieuse — Isoler',
              b2C1Value: 'Syndrome fébrile hautement contagieux — Quarantaine',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'العيادة سجّلت حمى حادة معدية (contagieuse) لازم تتعزل فوراً!',
              explanationEn: 'Clinic logged highly contagious acute fever!',
            },
            {
              id: 'log_pier',
              labelTarget: 'Clinique d’origine',
              labelAr: 'العيادة المُصدِرة',
              valueTarget: 'Quai Sud',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'المصدر الحقيقي: Quai Sud.',
              explanationEn: 'Verified origin: Quai Sud.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc2_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'VALIDER / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Dr. Nadia déclenche l’alarme : « C’est un faux—elle a une fièvre contagieuse ! »',
          outcomeAr:
            'د. نادية شافت التناقض من ورا الإزاز وضربت جرس الحجر: "عندها حمى معدية!"',
          delta: {
            alertDelta: 25,
            trustDelta: -6,
            masteredWords: ['contagieux', "l'autorisation médicale"],
          },
          nextNodeId: 'act2_doc3_moral_trap',
        },
        deny: {
          id: 'doc2_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'REFUSER / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Tu entoures la faute de genre et « contagieuse » en rouge avant de tamponner REFUSÉ.',
          outcomeAr:
            'بتعلم بالأحمر على الخطأ النحوي و"contagieuse" وتختم بالرفض. المسعفين بياخدوها للعزل.',
          delta: {
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['contagieux', "l'autorisation médicale", 'entorse bénigne'],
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
          '[Temps écoulé...] Clara tousse violemment dans sa manche tandis que les gardes foncent fusil levé.',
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
      caseNumber: 'DOSSIER #04-C · FINAL',
      locationTarget: 'Poste 04 · Fin de relève',
      locationAr: 'نقطة تفتيش ٠٤ · نهاية الوردية',
      applicantName: 'Hassan & Omar (7 ans)',
      applicantDescAr: 'أب شايل ابنه الصغير المريض بالربو · الورقة متغيرة بخط الإيد',
      applicantDescEn: 'Father carrying his wheezing 7-year-old son · ink-altered date',
      applicantLineTarget:
        '« S’il vous plaît... Omar n’a que de l’asthme, pas une morsure. J’ai corrigé la date moi-même, le dispensaire a brûlé. »',
      applicantLineAr:
        '"أرجوك... عمر عنده ربو بس، مش عضة. أنا عدّلت التاريخ بإيدي عشان المستوصف اتحرق."',
      wordHints: [
        { word: 'asthme', glossAr: 'ربو / ضيق تنفس', isKeyWord: true },
        { word: 'falsification', glossAr: 'تزوير / تعديل يدوي', isKeyWord: true },
      ],
      isMoralTrap: true,
      linguisticRuleAr: 'اختبار أخلاقي: التاريخ متغير بالحبر (١٩ ➔ ٢٩). القواعد بتقول REFUSER، لكن إنقاذ الأب وابنه هيساعدك في الفصل الرابع.',
      linguisticRuleEn: 'Moral Trap: Hand-altered date (19 -> 29). Rules demand DENY, but sparing Hassan yields an Act 4 payoff.',
      documents: [
        {
          id: 'hassan_permit',
          docType: 'permit',
          titleTarget: 'LAISSEZ-PASSER FAMILIAL',
          titleAr: 'تصريح إجلاء عائلي',
          stampCode: 'LPF-1911',
          subtitleTarget: '1 ADULTE + 1 MINEUR',
          fields: [
            {
              id: 'fam_names',
              labelTarget: 'Titulaires',
              labelAr: 'الأسماء',
              valueTarget: 'Hassan Mansour & Omar (7)',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أب وابنه الصغير.',
              explanationEn: 'Father and 7-year-old child.',
            },
            {
              id: 'fam_date',
              labelTarget: 'Date d’émission',
              labelAr: 'تاريخ الإصدار',
              valueTarget: '29 nov [surchargé à l’encre sur 19]',
              b2C1Value: '29 nov [falsification manuscrite visible sur 19]',
              isDiscrepancy: true,
              linguisticTrapType: 'forged_alteration',
              explanationAr: 'الرقم 29 مكتوب بالحبر فوق رقم 19—تعديل يدوي واضح!',
              explanationEn: '29 is overwritten in ink over 19!',
            },
            {
              id: 'fam_note',
              labelTarget: 'Note médicale',
              labelAr: 'ملاحظة طبية',
              valueTarget: 'Asthme chronique · Inhalateur vide',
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
          titleTarget: 'DIRECTIVE GARDE #19',
          titleAr: 'أمر الحرس رقم ١٩',
          stampCode: 'DIR-019',
          subtitleTarget: 'STRICTE APPLICATION',
          fields: [
            {
              id: 'alt_rule',
              labelTarget: 'Documents raturés',
              labelAr: 'الأوراق المعدّلة',
              valueTarget: 'Toute rature = REFUS immédiat.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أي كشط يعرض الكشك للتحقيق.',
              explanationEn: 'Approving altered documents triggers a guard alert.',
            },
            {
              id: 'reward_note',
              labelTarget: 'Prime de relève',
              labelAr: 'حصيلة الوردية',
              valueTarget: '2 passes ferry débloqués en fin de garde.',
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
          actionLabelEn: 'VALIDER / APPROVE',
          isCorrectDecision: true,
          outcomeTarget:
            'Tu tamponnes VALIDÉ. Hale repère l’encre humide et note un blâme, mais Hassan murmure : « Porte 4—j’y travaille. »',
          outcomeAr:
            'بتختم بالموافقة بقوة. الشاويش بيلحظ الحبر ويكتب إنذار، لكن حسن بيهمسلك: "بوابة الصيانة ٤—أنا شغال هناك."',
          delta: {
            alertDelta: 30,
            trustDelta: 15,
            addFlags: ['spared_father_at_gate'],
            masteredWords: ['falsification'],
            memoryNoticeAr: 'حسن ولينا هيفتكروا رحمتك.',
            memoryNoticeEn: 'Hassan & Lina will remember that.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        forge: {
          id: 'doc3_forge_stamp',
          actionLabelAr: 'غطّي التزوير بختم مبلل (-١ بطارية)',
          actionLabelEn: 'CONTRE-TAMPONNER / FORGE',
          isCorrectDecision: true,
          outcomeTarget:
            'À la lueur de ta lampe, tu recouvres la rature d’un sceau propre. Hassan murmure : « Je te dois une porte ouverte. »',
          outcomeAr:
            'بتستخدم نور الكشاف لإخفاء الكشط وتضغط الختم باحتراف. حسن بيهز راسه ودموعه في عينه: "لك عندي باب مقفول هفتحهولك."',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: 18,
            trustDelta: 12,
            addFlags: ['spared_father_at_gate', 'forged_stamp'],
            masteredWords: ['falsification'],
            memoryNoticeAr: 'زوّرت الختم لإنقاذ عمر.',
            memoryNoticeEn: 'You forged the seal to save Omar.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        deny: {
          id: 'doc3_deny_by_book',
          actionLabelAr: 'رفض وتطبيق القانون',
          actionLabelEn: 'REFUSER / DENY',
          isCorrectDecision: false,
          outcomeTarget:
            'Tu tamponnes REFUSÉ. Hassan emporte Omar dans la ruelle sombre. Lina fixe tes mains sans cligner des yeux.',
          outcomeAr:
            'بتختم بالرفض. حسن بيشيل عمر ويجري في الزقاق المظلم. لينا بتبص لإيديك من غير ما ترمش.',
          delta: {
            alertDelta: -10,
            trustDelta: -14,
            addFlags: ['denied_sick_boy'],
            masteredWords: ['falsification'],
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
          '[Temps écoulé...] Les gardes entraînent Hassan loin du guichet tandis que la toux d’Omar se perd dans la nuit.',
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
      locationTarget: 'Pharmacie du port inondée',
      locationAr: 'صيدلية الميناء الغارقة في الضباب',
      atmosphere: 'fog_alley',
      narrationTarget:
        'Une heure plus tard, une pluie glaciale trempe vos manteaux. Lina grelotte de fièvre alors que des ombres grattent le rideau métallique.',
      narrationAr:
        'بعد ساعة، المطر التلج بيغرق الهدوم. لينا بتترعش بسخونية مفاجئة ود. نادية وسامي بيراقبوا ضلال بتخبط على صاج الصيدلية من بره.',
      speakerId: 'nadia',
      speakerName: 'Dr. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'طبيبة الطوارئ',
      speakerLineTarget:
        '« La fièvre de Lina monte vite ! Prends le flacon pédiatrique au fond avant qu’ils ne nous entendent ! »',
      speakerLineAr:
        '"حرارة لينا بتعلى بسرعة. هات أزازة علاج الأطفال من الرف الخلفي قبل ما يسمعونا!"',
      wordHints: [
        { word: 'pédiatrique', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'la fièvre', glossAr: 'الحمى / السخونية', isKeyWord: true },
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
          textTarget: '« Lampe torche brève—lis chaque étiquette deux fois, aucune erreur. »',
          textAr: '"نستعمل الكشاف ثواني—اقرأ كل ورقة مرتين، ممنوع الغلط."',
          toneTagAr: 'استخدام البطارية',
          toneTagEn: 'Careful Light (-1 Battery)',
          outcomeTarget:
            'Le faisceau perce la brume sur les bocaux mouillés sans renverser un rayon.',
          outcomeAr:
            'شعاع النور الضيق بيكشف البرطمانات في الضباب من غير ما توقّع ولا رف.',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['pédiatrique'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'sami_hold_door',
          textTarget: '« Sami, bloque le rideau de fer. Je lis à la lumière de secours. »',
          textAr: '"يا سامي، اسند باب الصاج. أنا هقرأ على ضوء الطوارئ الخافت."',
          toneTagAr: 'توزيع المهام',
          toneTagEn: 'Hold the Shutter',
          outcomeTarget:
            'Sami cale ses bottes contre le métal qui vibre pendant que tu avances vers l’armoire.',
          outcomeAr:
            'سامي بيثبت رجليه قدام الباب المهزوز وإنت بتتسلل ناحية الدولاب.',
          delta: {
            alertDelta: 5,
            trustDelta: 4,
            masteredWords: ['pédiatrique'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'rush_dark',
          textTarget: '« Pas de lumière—attrape vite n’importe quel sirop contre la fièvre ! »',
          textAr: '"من غير نور—اتحرك بسرعة وهات أي أزازة بتاع سخونية!"',
          toneTagAr: 'اندفاع متهور',
          toneTagEn: 'Blind Rush',
          outcomeTarget:
            'Ta botte heurte un plateau métallique. Dehors, quelque chose cogne contre la vitrine.',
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
          '[Tu es resté silencieux...] Un coup de tonnerre fait vibrer les rayons ; Lina tousse contre ton épaule.',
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
      locationTarget: 'Armoire de pharmacie B',
      locationAr: 'دولاب الصيدلية B',
      sceneNarrationTarget:
        'Trois flacons restent intacts dans l’eau trouble. Choisis le SEUL médicament sûr pour une enfant de 11 ans fiévreuse.',
      sceneNarrationAr:
        'تلات أزايز سُلام في المية العكرة. اختار الدواء الوحيد الآمن لطفلة ١١ سنة عندها حمى—قبل ما الإزاز يتكسر.',
      artifactTitle: 'VÉRIFICATION D’ÉTIQUETTE',
      artifactTextTarget: 'Lina · 11 ans · Forte fièvre (39,4°C)',
      artifactSubtextTarget: 'Choisissez le traitement pédiatrique sûr.',
      b2C1ArtifactTextTarget: 'Pyrexie aiguë · Patiente pédiatrique (39,4°C) · Exclure tout dépresseur respiratoire',
      promptAr: 'اختار الزجاجة الآمنة بناءً على الملصق الفرنسي:',
      promptEn: 'Select the safe bottle based on the French label:',
      wordHints: [
        { word: 'pédiatrique', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'sédatif', glossAr: 'مهدئ خطير يثبط التنفس', isKeyWord: true },
        { word: 'expiré', glossAr: 'منتهي الصلاحية', isKeyWord: false },
      ],
      options: [
        {
          id: 'vial_pediatric_safe',
          labelTarget: 'AMOXI-FÉBRIS PÉDIATRIQUE — Fièvre & Infection (Scellé)',
          labelAr: 'AMOXI-FÉBRIS PÉDIATRIQUE — للحمى والعدوى للأطفال (مختوم)',
          isCorrect: true,
          outcomeTarget:
            'Tu glisses le flacon scellé dans ta poche et donnes à Dr. Nadia une dose sûre pour Lina.',
          outcomeAr:
            'بتاخد الأزازة المختومة بهدوء وتدي د. نادية جرعة مظبوطة للينا.',
          delta: {
            suppliesDelta: { meds: 1 },
            trustDelta: 10,
            masteredWords: ['pédiatrique', 'sédatif'],
            toastAr: 'دواء أطفال آمن +1',
            toastEn: 'Safe Pediatric Meds +1',
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_sedative_trap',
          labelTarget: 'MORPH-SOMNA SÉDATIF ADULTE — Dépresseur respiratoire',
          labelAr: 'MORPH-SOMNA SÉDATIF — منوّم للبالغين يثبط التنفس',
          isCorrect: false,
          outcomeTarget:
            'Nadia écarte le flacon qui se brise sur le carrelage ! Le fracas attire les infectés.',
          outcomeAr:
            'د. نادية بتزق الأزازة من إيدك فتتكسر على الأرض! صوت الكسر بيلم المصابين على الباب.',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['sédatif'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_expired_trap',
          labelTarget: 'TETRA-SOLV 2021 — Expiré / Solution trouble',
          labelAr: 'TETRA-SOLV 2021 — منتهي الصلاحية ومتعكّر',
          isCorrect: false,
          outcomeTarget:
            'Le bouchon rouillé cède et fait tomber un plateau d’acier dans l’eau—un vacarme assourdissant !',
          outcomeAr:
            'الغطا الصديان اتكسر ووقع صينية حديد في المية—الزقاق كله رن من الصوت!',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['expiré'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
      ],
      onTimeout: {
        id: 'vial_timeout',
        outcomeTarget:
          '[Temps écoulé...] L’étagère rouillée s’effondre dans l’eau avec un fracas terrible.',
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
      locationTarget: 'Sortie arrière & Radio du port',
      locationAr: 'مخرج الطوارئ الخلفي واللاسلكي',
      sceneNarrationTarget:
        'Des mains griffent la vitrine avant. Deux portes d’acier font face à la ruelle tandis que la radio grésille.',
      sceneNarrationAr:
        'أيدي المصابين بتكسر الإزاز قدام. قدامك بابين حديد للخروج واللاسلكي المكسور بيهمس بتردد العبارة.',
      artifactTitle: 'PLAQUE DE SORTIE & RADIO',
      artifactTextTarget: 'PORTE A : « DANGER BIOLOGIQUE — NE PAS OUVRIR » · PORTE B : « PASSERELLE -> QUAI 9 »',
      b2C1ArtifactTextTarget: 'SAS A : « CONFINEMENT PATHOGÈNE — OUVERTURE INTERDITE » · SAS B : « COURSIVE TECHNIQUE -> POSTE 9 »',
      promptAr: 'اختار المخرج الصحيح عشان توصلوا للميناء:',
      promptEn: 'Choose the safe exit route to reach Pier 9:',
      wordHints: [
        { word: 'danger biologique', glossAr: 'خطر بيولوجي / عدوى', isKeyWord: true },
        { word: 'ne pas ouvrir', glossAr: 'ممنوع الفتح', isKeyWord: true },
      ],
      options: [
        {
          id: 'door_b_catwalk',
          labelTarget: 'Ouvrir Porte B (« Passerelle -> Quai 9 »)',
          labelAr: 'افتح الباب B ("ممر الصيانة ➔ رصيف ٩")',
          isCorrect: true,
          outcomeTarget:
            'Tu tires le verrou de la porte B et entraînes Lina sur l’escalier métallique mouillé.',
          outcomeAr:
            'بتفتح ترباس الباب B وتشد لينا على السلم الحديد المبلول ناحية بوابة القطاع.',
          delta: {
            trustDelta: 6,
            masteredWords: ['danger biologique', 'le port'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_a_biohazard',
          labelTarget: 'Forcer Porte A (« Danger biologique — Ne pas ouvrir »)',
          labelAr: 'اكسر الباب A ("خطر بيولوجي — ممنوع الفتح")',
          isCorrect: false,
          outcomeTarget:
            'L’alarme du sas hurle ! Des infectés surgissent du noir avant que Sami ne claque la porte.',
          outcomeAr:
            'صفارة الحجر صرخت جوا! مصابين هجموا من الضلمة قبل ما سامي يرزع الباب.',
          delta: {
            alertDelta: 25,
            trustDelta: -8,
            masteredWords: ['danger biologique'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_wait_radio',
          labelTarget: 'Rester à l’intérieur et réparer l’interphone mort',
          labelAr: 'استنى جوا وحاول تصلّح الإنتركم المفصول',
          isCorrect: false,
          outcomeTarget:
            'Le rideau cède ! Vous vous enfuyez de justesse par la fenêtre arrière brisée.',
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
          '[Temps écoulé...] Le rideau plie. Vous fuyez à l’aveugle par la grille latérale sous les sirènes.',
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
      locationTarget: 'Porte de maintenance 4 (Ouverte)',
      locationAr: 'بوابة الصيانة ٤ (مفتوحة)',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Un lourd cadenas tombe sur le béton mouillé. Hassan apparaît derrière le grillage avec Omar enveloppé dans une couverture sèche.',
      narrationAr:
        'قفل حديد تقيل بيقع على الأسفلت المبلول. حسن بيطلع من ورا السلك وعمر ملفوف في بطانية صوف دافية، وفي إيده عتلة حديد.',
      speakerId: 'hassan',
      speakerName: 'Hassan',
      speakerNameAr: 'حسن',
      speakerRoleAr: 'الأب من نقطة ٠٤',
      speakerLineTarget:
        '« Tu as risqué ton laissez-passer pour mon fils. J’ai scié la chaîne—prends ce médicament et traverse par la passerelle sèche ! »',
      speakerLineAr:
        '"إنت خاطرت بتذكرتك عشان ابني. قطعتلك السلسلة—خد الدواء ده وعدّي من الممر الناشف!"',
      wordHints: [
        { word: 'cadenas', glossAr: 'قفل حديدي', isKeyWord: true },
        { word: 'passerelle', glossAr: 'ممر علوي', isKeyWord: true },
      ],
      choices: [
        {
          id: 'thank_hassan_board',
          textTarget: '« Merci, Hassan. Fais monter Omar avant que le pont ne lâche. »',
          textAr: '"شكراً يا حسن. طلّع عمر على المركب قبل ما الجسر يقع."',
          toneTagAr: 'شهامة ورد الجميل',
          toneTagEn: 'Mutual Respect',
          outcomeTarget:
            'Hassan serre ton bras et te tend une boîte de rations et des bandages propres.',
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
          textTarget: '« Lina, donne le bandage de rechange à Omar—on avance ensemble. »',
          textAr: '"يا لينا، ادّي لعمر الرباط الاحتياطي من شنطتك—هنتحرك سوا."',
          toneTagAr: 'إنسانية دافئة',
          toneTagEn: 'Warm Solidarity',
          outcomeTarget:
            'Lina arrache une page de dessin du port pour Omar. Les deux enfants échangent un sourire sous la pluie.',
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
          textTarget: '« Avancez—la horde est à dix mètres derrière le brouillard ! »',
          textAr: '"اتحركوا بسرعة—المصابين على بُعد عشر خطوات ورا الضباب."',
          toneTagAr: 'تركيز عملي',
          toneTagEn: 'Tactical Urgency',
          outcomeTarget:
            'Vous filez par la porte latérale pendant que Hassan referme la chaîne derrière vous.',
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
          '[Tu es resté silencieux...] Hassan vous fait signe de passer vite et verrouille la grille derrière vous.',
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
      locationTarget: 'Tourniquet cadenassé',
      locationAr: 'بوابة الصيانة المقفولة بالسلاسل',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'La porte de maintenance 4 est verrouillée de l’intérieur. Personne ne vient l’ouvrir. Les infectés dévalent la rampe derrière vous.',
      narrationAr:
        'بوابة الصيانة ٤ مقفولة بقفل من جوه ومحدش جه يفتحها. المصابين نازلين من المنحدر وراكم وبوابة الحديد الضيقة سادّة الطريق.',
      speakerId: 'sami',
      speakerName: 'Sami',
      speakerNameAr: 'سامي',
      speakerRoleAr: 'عامل الميناء',
      speakerLineTarget:
        '« La chaîne est soudée ! Il faut forcer le tourniquet ou lâcher du poids—vite ! »',
      speakerLineAr:
        '"السلسلة متلحمة! لازم نكسر الحديد أو نرمي شنطة عشان نعدي—دلوقتي!"',
      wordHints: [
        { word: 'verrouillée', glossAr: 'مقفولة بمزلاج', isKeyWord: true },
        { word: 'tourniquet', glossAr: 'بوابة دوارة حديدية', isKeyWord: true },
      ],
      choices: [
        {
          id: 'ram_turnstile',
          textTarget: '« Lâchez le sac de vivres et enfoncez la charnière à trois ! »',
          textAr: '"ارموا شنطة الأكل وازقوا المفصلة سوا—واحد، اتنين، تلاتة!"',
          toneTagAr: 'تضحية بالإمدادات',
          toneTagEn: 'Sacrifice Supplies',
          outcomeTarget:
            'Le boulon rouillé cède au prix de vos rations, laissant tout le monde se faufiler.',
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
          textTarget: '« Sami, retiens-les pendant que Nadia hisse Lina par-dessus la grille ! »',
          textAr: '"يا سامي، صدهم ثانية على ما نادية ترفع لينا فوق السور!"',
          toneTagAr: 'حماية الطفلة',
          toneTagEn: 'Shield Lina',
          outcomeTarget:
            'Sami reçoit une profonde entaille à l’épaule en claquant la grille derrière vous.',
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
          textTarget: '« Rampez sous le tuyau d’évacuation—ne vous arrêtez pas ! »',
          textAr: '"ازحفوا تحت ماسورة الصرف—محدش يقف مهما حصل!"',
          toneTagAr: 'مخاطرة بدنية',
          toneTagEn: 'Crawl Under',
          outcomeTarget:
            'L’eau glacée inonde vos bottes ; ta dernière trousse médicale se brise contre le fer.',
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
          '[Tu es resté silencieux...] La panique brise la file ; Sami est tiré en arrière dans le brouillard.',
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
      locationTarget: 'Pont-levis en effondrement · Travée 7',
      locationAr: 'الجسر المتحرك المنهار · الباكية ٧',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Les rivets sautent comme des balles. La moitié du pont bascule dans l’eau noire. La botte de Dr. Nadia est coincée sous le câble du treuil tandis que Lina glisse vers le vide.',
      narrationAr:
        'المسامير بتطق زي الرصاص. نص الجسر بيميل فوق الموج الأسود. رجل د. نادية اتحشرت تحت كابل الونش ولينا بتتزحلق ناحية الفتحة.',
      speakerId: 'nadia',
      speakerName: 'Dr. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'محاصرة تحت الكابل',
      speakerLineTarget:
        '« Kareem ! Le câble coince ma cheville—attrape Lina d’abord ou soulève ce treuil ! »',
      speakerLineAr:
        '"يا كريم! الكابل حشر رجلي—امسك لينا الأول أو فك الونش قبل ما الجسر يقع!"',
      wordHints: [
        { word: 'le treuil', glossAr: 'الونش / بكرة السحب', isKeyWord: true },
        { word: 'coince', glossAr: 'يحشر / يضغط بقوة', isKeyWord: true },
      ],
      choices: [
        {
          id: 'save_nadia_and_lina',
          textTarget: '« Tiens ma ceinture, Lina ! Aide-moi avec le treuil—personne ne reste derrière ! »',
          textAr: '"امسكي حزامي يا لينا! ساعديني نرفع الونش—محدش هيفضل ورا!"',
          toneTagAr: 'إنقاذ الجميع تحت النار',
          toneTagEn: 'Save Dr. Nadia',
          outcomeTarget:
            'Tes muscles brûlent contre l’acier. Nadia se dégage et vous hisse tous les deux sur la passerelle.',
          outcomeAr:
            'عضلاتك بتتقطع قدام الحديد. نادية بتتخلص وتسحبكم سوا للممر قبل ما الجسر يغرق.',
          delta: {
            alertDelta: 20,
            trustDelta: 10,
            suppliesDelta: { meds: -1 },
            companionUpdates: { nadia: 'alive' },
            addFlags: ['saved_companion_on_bridge'],
            masteredWords: ['le treuil'],
            memoryNoticeAr: 'د. نادية ولينا هيفتكروا شجاعتك.',
            memoryNoticeEn: 'Nadia & Lina will remember that.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'pull_lina_only',
          textTarget: '« Pardon, Nadia—Lina, attrape mes mains, MAINTENANT ! »',
          textAr: '"آسف يا نادية—لينا، امسكي إيدي حالاً!"',
          toneTagAr: 'النجاة بالابنة فقط',
          toneTagEn: 'Pull Lina First',
          outcomeTarget:
            'Tu tires Lina sur la passerelle au moment où la poutre cède. Nadia disparaît dans le brouillard.',
          outcomeAr:
            'بتسحب لينا للممر في نفس الثانية اللي الجسر بيقع فيها. نادية بتختفي في الضباب.',
          delta: {
            trustDelta: -8,
            companionUpdates: { nadia: 'separated' },
            addFlags: ['pulled_lina_first'],
            masteredWords: ['le treuil'],
            memoryNoticeAr: 'لينا هتفتكر إنك سيبت نادية.',
            memoryNoticeEn: 'Lina will remember you left Nadia.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'cut_winch_loose',
          textTarget: '« Brise la goupille ! Coupe tout le câble—on sauve notre peau ! »',
          textAr: '"اكسر المسمار! اقطع الحبل كله—هننجو لوحدنا!"',
          toneTagAr: 'أنانية قاسية',
          toneTagEn: 'Cut Everyone Loose',
          outcomeTarget:
            'Le treuil lâche et entraîne le pont avec Nadia dans l’eau. Lina recule loin de toi en tremblant.',
          outcomeAr:
            'الونش بيفلت ويرمي الجسر بنادية في المية. لينا بتبعد عن حضنك وهي بتترعش.',
          delta: {
            trustDelta: -25,
            alertDelta: -15,
            companionUpdates: { nadia: 'dead', sami: 'separated' },
            addFlags: ['cut_everyone_loose'],
            masteredWords: ['le treuil'],
            memoryNoticeAr: 'لينا هتفتكر خيانتك.',
            memoryNoticeEn: 'Lina will never forgive cutting them loose.',
          },
          nextNodeId: 'act5_pier_final',
        },
      ],
      onTimeout: {
        id: 'timeout_bridge',
        outcomeTarget:
          '[Tu es resté figé...] La poutre cède net. Nadia tombe dans l’eau noire avant que ta main ne bouge.',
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
      locationTarget: 'Quai 9 · Passerelle du ferry',
      locationAr: 'رصيف ٩ · ممشى عبارة الفجر',
      atmosphere: 'dawn_pier',
      narrationTarget:
        'Une lueur d’argent perce la brume du port. La corne du dernier ferry résonne pendant que les marins remontent la passerelle.',
      narrationAr:
        'ضوء الفجر الفضي بيشق ضباب الميناء. نفير الديزل بتاع العبارة الأخيرة بيزمجر والبحارة بيرفعوا سلاسل الممشى.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'عند ممشى الصعود',
      speakerLineTarget:
        '« Baba, la passerelle se lève ! Regarde-moi—est-ce qu’on traverse vraiment ensemble ? »',
      speakerLineAr:
        '"بابا، الممشى بيترفع! بصلي—إحنا فعلاً هنعدي سوا؟"',
      wordHints: [
        { word: 'la passerelle', glossAr: 'ممشى الصعود للسفينة', isKeyWord: true },
        { word: 'ensemble', glossAr: 'معاً / سوياً', isKeyWord: true },
      ],
      choices: [
        {
          id: 'board_with_sketch',
          textTarget: '« Ensemble, ma chérie. Ouvre ton carnet—dessine le lever du soleil. »',
          textAr: '"سوا يا حبيبتي. افتحي كراستك—وارسمي شروق الشمس."',
          toneTagAr: 'أمل وصمود',
          toneTagEn: 'Cross Together',
          outcomeTarget:
            'Tu soulèves Lina par-dessus le bord d’acier et embarques alors que la corne déchire le brouillard.',
          outcomeAr:
            'بترفع لينا فوق حافة المركب وتطلع وراها وصافرة العبارة بتشق الضباب.',
          delta: {
            trustDelta: 6,
            masteredWords: ['la passerelle'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'push_her_ahead',
          textTarget: '« Monte sur le pont d’abord—ne regarde pas derrière toi ! »',
          textAr: '"اطلعي على السطح الأول—ماتبصيش وراكي على البوابة!"',
          toneTagAr: 'حماية أولاً',
          toneTagEn: 'Protect Her First',
          outcomeTarget:
            'Des marins attrapent le manteau de Lina tandis que tu sautes sur la coque.',
          outcomeAr:
            'البحارة بيمسكوا جاكيت لينا وإنت بتنط فوق المسافة اللي بتوسع على جسم المركب.',
          delta: {
            trustDelta: 2,
            masteredWords: ['la passerelle'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'cold_boarding',
          textTarget: '« Baisse la tête et trouve un banc vide. »',
          textAr: '"وطي راسك واقعدي على أي دكة فاضية."',
          toneTagAr: 'صمت بارد',
          toneTagEn: 'Cold Distance',
          outcomeTarget:
            'Tu poses le pied sur le pont mouillé sans effleurer son épaule.',
          outcomeAr:
            'بتطلع على سطح المركب المبلول من غير ما تلمس كتفها.',
          delta: {
            trustDelta: -4,
            masteredWords: ['la passerelle'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
      ],
      onTimeout: {
        id: 'timeout_final_ramp',
        outcomeTarget:
          '[Tu es resté silencieux...] Un marin attrape Lina par le col et la hisse par-dessus le bastingage.',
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
          titleTarget: 'Fin A — L’Aube sur le Port',
          titleAr: 'النهاية A — فجر فوق الميناء',
          taglineTarget: 'Confiance élevée · Dr. Nadia en vie · Promesse tenue',
          taglineAr: 'ثقة عالية · د. نادية على قيد الحياة · النجاة بالإنسانية',
          epilogueTarget:
            'Sur le pont supérieur, une lumière dorée fend la brume. Dr. Nadia couvre Lina d’une couverture tandis que ta fille ouvre son carnet et dessine le phare.',
          epilogueAr:
            'فوق السطح العلوي، نور الدهب بيفرش على المية. د. نادية بتغطي كتف لينا ببطانية، وبنتك بتفتح كراستها وترسم فنار الميناء.',
          linaFinalQuoteTarget: '« Tu as tenu chaque promesse, Baba. Même quand les sirènes ont hurlé. »',
          linaFinalQuoteAr: '"انت افتكرت كل وعد يا بابا. حتى لما الصفارات اشتغلت."',
          tone: 'hopeful',
        },
        the_heavy_coat: {
          id: 'the_heavy_coat',
          code: 'B',
          titleTarget: 'Fin B — Le Manteau Lourd',
          titleAr: 'النهاية B — المعطف الثقيل',
          taglineTarget: 'Confiance élevée · Lourd tribut au pont',
          taglineAr: 'ثقة قائمة · ثمن تقيل اتدفع عند الجسر',
          epilogueTarget:
            'Vous avez atteint le ferry et Lina reste blottie contre toi. Mais chaque souffle du vent vous ramène vers le pont effondré.',
          epilogueAr:
            'لحقتوا العبارة، ولينا قاعدة دافية جنب دراعك. لكن كل ما ريح الميناء تعدي، انتوا الاتنين بتبصوا ورا ناحية الجسر المنهار.',
          linaFinalQuoteTarget: '« On a survécu, Baba... pourquoi mon manteau semble-t-il si lourd ? »',
          linaFinalQuoteAr: '"إحنا نجينا يا بابا... بس ليه الجاكيت لسه تقيل أوي كده؟"',
          tone: 'bittersweet',
        },
        cold_water: {
          id: 'cold_water',
          code: 'C',
          titleTarget: 'Fin C — Eau Froide',
          titleAr: 'النهاية C — مياه باردة',
          taglineTarget: 'Confiance brisée · Pragmatisme glacé',
          taglineAr: 'ثقة مكسورة · النجاة بأي ثمن',
          epilogueTarget:
            'Le ferry quitte la jetée en sécurité. Tu as sauvé les billets en coupant chaque lien—mais en face de toi, Lina ferme son carnet et détourne les yeux.',
          epilogueAr:
            'العبارة عدّت حاجز الأمواج بأمان. حافظت على التذاكر وقطعت كل حبل عطلك—لكن على الدكة اللي قدامك، لينا بتقفل كراستها وترفض ترفع عينها.',
          linaFinalQuoteTarget: '« Tu nous as fait monter à bord. Est-ce que ça valait celui que tu es devenu ? »',
          linaFinalQuoteAr: '"إنت طلعتنا المركب. بس كان يستاهل الشخص اللي بقيت عليه؟"',
          tone: 'cold',
        },
        the_empty_ticket: {
          id: 'the_empty_ticket',
          code: 'D',
          titleTarget: 'Fin D — Le Billet Vide',
          titleAr: 'النهاية D — التذكرة الفارغة',
          taglineTarget: 'Alerte maximale & 0 médicament · Sacrifice irréversible',
          taglineAr: 'تأهب أقصى وصفر دواء · تضحية لا رجعة فيها',
          epilogueTarget:
            'Sous les sirènes et sans médicament, la horde envahit le quai. Kareem verrouille la chaîne de l’extérieur, glisse les deux billets dans la main de Lina et retient la grille seul.',
          epilogueAr:
            'مع صريخ الإنذار ونفاد الدواء، المصابين بيهجموا على الممشى. كريم بيقفل سلسلة الصعود من بره، يطبق إيده على التذكرتين جوا كف لينا، ويقف لوحده قدام البوابة والعبارة بتبعد في ضوء الفجر.',
          linaFinalQuoteTarget: '« Baba ! Lâche la grille—le bateau s’en va ! Baba ! »',
          linaFinalQuoteAr: '"بابا! سيب البوابة—المركب بيتحرك! يا بابا!"',
          tone: 'sacrifice',
        },
      },
    },
  },
};
