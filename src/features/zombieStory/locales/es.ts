// Copyright (c) 2026 Amr Sherif Abdelaal. All rights reserved.
// Licensed under GNU AGPLv3 (AGPL-3.0-or-later).

import type { ZombieStoryPack } from '../types';

export const ES_ZOMBIE_STORY_PACK: ZombieStoryPack = {
  lang: 'es',
  langNameAr: 'الإسبانية',
  langNameEn: 'Spanish',
  flag: '🇪🇸',
  ttsLang: 'es-ES',
  titleTarget: 'El Último Cruce',
  titleAr: 'العبور الأخير — نسخة الزومبي',
  subtitleTarget: 'Zona de Cuarentena del Puerto · 29 de noviembre',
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
    'el transbordador': { glossAr: 'العبارة / المعدية البحرية', noteAr: 'مذكر el' },
    'el muelle': { glossAr: 'رصيف الميناء', noteAr: 'مذكر el' },
    'la autorización médica': { glossAr: 'التصريح الطبي (مؤنث مفرد)', noteAr: 'مؤنث: la autorización وليس el/médicas!' },
    'caducado': { glossAr: 'منتهي الصلاحية', noteAr: 'صفة' },
    'contagiosa': { glossAr: 'معدية / تنقل العدوى', noteAr: 'مؤنث لأن fiebre مؤنث' },
    'esguince leve': { glossAr: 'التواء بسيط في المفصل', noteAr: 'إصابة غير معدية' },
    'alteración': { glossAr: 'تعديل / تزوير في المستند', noteAr: 'اسم مؤنث' },
    'pediátrico': { glossAr: 'خاص بالأطفال', noteAr: 'مصطلح طبي' },
    'sedante': { glossAr: 'مهدئ / منوّم قوي', noteAr: 'خطر على التنفس في الحمى' },
    'riesgo biológico': { glossAr: 'خطر بيولوجي / عدوى قاتلة', noteAr: 'تحذير أبواب العزل' },
    'el cabrestante': { glossAr: 'الونش / بكرة السحب', noteAr: 'مذكر' },
    'la pasarela': { glossAr: 'ممشى الصعود للسفينة', noteAr: 'مؤنث' },
  },
  nodes: {
    act1_dusk_notebook: {
      kind: 'dialogue_timed',
      id: 'act1_dusk_notebook',
      act: 1,
      locationTarget: 'Malecón · Sector 2',
      locationAr: 'سور الميناء · القطاع ٢',
      atmosphere: 'dusk_harbor',
      narrationTarget:
        'Las lámparas de sodio parpadean sobre el agua negra. Lina, de once años, dibuja un remolcador en su cuaderno agrietado—cuando las sirenas aúllan y apagan el muelle.',
      narrationAr:
        'أضواء الصوديوم بترتعش فوق مياه الميناء السوداء. لينا (١١ سنة) بترسم قاطرة في كراستها المشروخة... وفجأة صفارة الإنذار بتقطع الكهربا عن الرصيف.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'ابنتك · ١١ سنة',
      speakerLineTarget:
        '«Papá, mira—se apagaron las luces del muelle. ¿El viejo transbordador de mamá sigue saliendo cuando suenan las sirenas?»',
      speakerLineAr:
        '"بابا، بص—أنوار الرصيف ماتت. هي معدية ماما القديمة لسه بتتحرك لما الصفارات تشتغل؟"',
      wordHints: [
        { word: 'el transbordador', glossAr: 'العبارة / المعدية', isKeyWord: true },
        { word: 'el muelle', glossAr: 'رصيف الميناء', isKeyWord: true },
        { word: 'sirenas', glossAr: 'صفارات الإنذار', isKeyWord: false },
      ],
      choices: [
        {
          id: 'honest_anchor',
          textTarget: '«No a su hora, mi niña—pero yo construí esos pilares. Llegaremos al muelle 9.»',
          textAr: '"مش في ميعادها يا حبيبتي—بس أنا اللي بنيت الأرصفة دي. هنوصل لرصيف ٩."',
          toneTagAr: 'صادق ومطمئن',
          toneTagEn: 'Honest & Grounded',
          outcomeTarget:
            'Lina cierra su cuaderno de golpe, coloca el lápiz tras la oreja y toma tu mano fría.',
          outcomeAr:
            'لينا بتقفل كراستها بسرعة، تحط القلم ورا ودنها، وتشبك إيدها الساقعة في إيدك.',
          delta: {
            trustDelta: 12,
            addFlags: ['told_lina_truth_ferry'],
            masteredWords: ['el transbordador', 'el muelle'],
            memoryNoticeAr: 'لينا هتفتكر صراحتك.',
            memoryNoticeEn: 'Lina will remember that.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'soft_promise',
          textTarget: '«Te lo prometo, Lina. Ese barco nos esperará al amanecer.»',
          textAr: '"أوعدك يا لينا. المركب ده هيستنانا عند الفجر."',
          toneTagAr: 'وعد عاطفي',
          toneTagEn: 'Emotional Promise',
          outcomeTarget:
            'Ella exhala despacio y repite la palabra «amanecer» como una brasa pequeña.',
          outcomeAr:
            'بتتنهد ببطء وتردد كلمة "الفجر" كأنها عود كبريت بتحاول تحميه من الهوا.',
          delta: {
            trustDelta: 6,
            addFlags: ['promised_lina_ferry'],
            masteredWords: ['el transbordador'],
            memoryNoticeAr: 'لينا هتفتكر وعدك ليها.',
            memoryNoticeEn: 'Lina will hold you to that promise.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
        {
          id: 'sharp_order',
          textTarget: '«Guarda ese cuaderno. Deja de preguntar y sigue caminando.»',
          textAr: '"شيلي الكراسة دلوقتي. بطلي أسئلة عن المعدية واتحركي قدامي."',
          toneTagAr: 'حازم وقاسٍ',
          toneTagEn: 'Sharp & Guarded',
          outcomeTarget:
            'Lina se sube la capucha y camina dos pasos por delante sin contestar.',
          outcomeAr:
            'لينا بترفع غطا الجاكيت على شعرها وتمشي قدامك بخطوتين من غير ولا كلمة.',
          delta: {
            trustDelta: -10,
            addFlags: ['dismissed_ferry_question'],
            masteredWords: ['el transbordador'],
            memoryNoticeAr: 'لينا هتفتكر قسوتك.',
            memoryNoticeEn: 'Lina will remember your tone.',
          },
          nextNodeId: 'act1_gate_bargain',
        },
      ],
      onTimeout: {
        id: 'timeout_silence',
        outcomeTarget:
          '[Te quedaste en silencio...] Una reja chirría a lo lejos. Lina nota tu mandíbula tensa y deja de esperar respuesta.',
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
      locationTarget: 'Puesto de control 04 · Portón exterior',
      locationAr: 'بوابة تفتيش ٠٤ الخارجية',
      atmosphere: 'perimeter_gate',
      narrationTarget:
        'Se encienden los focos de emergencia. La Dra. Nadia venda a un estibador mientras el sargento Hale agita dos pases de embarque.',
      narrationAr:
        'الكشافات بتشتغل على المولد الاحتياطي. د. نادية بتربط جرح عامل جنب الكشك والشاويش هيل بيلوّح بتذكرتين للعبور.',
      speakerId: 'hale',
      speakerName: 'Sargento Hale',
      speakerNameAr: 'الشاويش هيل',
      speakerRoleAr: 'ضابط الحجر الصحي',
      speakerLineTarget:
        '«Mi auxiliar huyó cuando cayó la red. Cubre la ventanilla un turno, detecta los papeles falsos y los dos pases serán tuyos.»',
      speakerLineAr:
        '"الموظف بتاعي هرب أول ما الكهربا قطعت. امسك مكتب التفتيش وردية واحدة، اكشف الورق المضروب، والتذكرتين هيبقوا بتوعك."',
      wordHints: [
        { word: 'ventanilla', glossAr: 'شباك التفتيش', isKeyWord: true },
        { word: 'papeles falsos', glossAr: 'أوراق مزورة', isKeyWord: true },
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
          textTarget: '«Trato hecho. Apunta la lámpara al escritorio—sé leer registros portuarios.»',
          textAr: '"اتفقنا. وجّه الكشاف على المكتب—أنا بعرف أقرأ كشوف الميناء كويس."',
          toneTagAr: 'عملي واثق',
          toneTagEn: 'Steady Engineer',
          outcomeTarget:
            'Hale lanza el sello de bronce sobre el papel. La Dra. Nadia asiente con alivio.',
          outcomeAr:
            'هيل بيرمي الختم النحاسي على الورق. د. نادية بتبصلك بنظرة امتنان سريعة.',
          delta: {
            trustDelta: 4,
            masteredWords: ['el muelle'],
          },
          nextNodeId: 'act2_doc1_expiry',
        },
        {
          id: 'demand_meds',
          textTarget: '«Un turno—más una caja sellada para la fiebre de mi hija.»',
          textAr: '"وردية واحدة—زائد علبة دواء حرارة مقفولة لبنتي قبل الجرس."',
          toneTagAr: 'مفاوضة حادة',
          toneTagEn: 'Hard Bargain',
          outcomeTarget:
            'Hale frunce el ceño y desliza un blíster sobre la mesa. Los guardias murmuran.',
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
          textTarget: '«Dra. Nadia, quédese con Lina detrás del cristal mientras avanza la fila.»',
          textAr: '"يا دكتورة نادية، خليكي جوا الكشك مع لينا طول ما الطابور بيتحرك."',
          toneTagAr: 'حماية العائلة',
          toneTagEn: 'Protective',
          outcomeTarget:
            'Nadia pasa detrás del vidrio junto a Lina, sujetando su estetoscopio.',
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
          '[Te quedaste en silencio...] Hale golpea la mesa con su porra: «¡El tiempo corre, ingeniero! ¡Siéntate!»',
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
      locationTarget: 'Puesto 04 · Lámpara de escritorio',
      locationAr: 'نقطة تفتيش ٠٤ · لمبة المكتب',
      applicantName: 'Marcus Bell',
      applicantDescAr: 'سائق شحن متوتر · معطف مبلول بالمطر',
      applicantDescEn: 'Nervous freight driver · rain-soaked coat',
      applicantLineTarget:
        '«Oiga, es solo una renovación portuaria rutinaria. Séllelo para alcanzar la barcaza.»',
      applicantLineAr:
        '"بص، ده مجرد تجديد عادي للميناء. اختمه عشان ألحق المركب."',
      wordHints: [
        { word: 'Válido hasta', glossAr: 'ساري حتى تاريخ', isKeyWord: true },
        { word: 'caducado', glossAr: 'منتهي الصلاحية', isKeyWord: true },
      ],
      linguisticRuleAr: 'تاريخ اليوم: 29 de noviembre. أي تصريح بتاريخ 14 de octubre (أو الشهر السابق) مرفوض فوراً.',
      linguisticRuleEn: 'Today is 29 de noviembre. Any permit expiring in octubre / prior month must be DENIED.',
      documents: [
        {
          id: 'permit_01',
          docType: 'permit',
          titleTarget: 'PERMISO DE TRÁNSITO PORTUARIO',
          titleAr: 'تصريح عبور الميناء',
          stampCode: 'PTP-2911',
          subtitleTarget: 'SECTOR 2 -> MUELLE 9',
          fields: [
            {
              id: 'holder',
              labelTarget: 'Titular',
              labelAr: 'حامل التصريح',
              valueTarget: 'Marcus Bell',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'الاسم مطابق لبطاقة الشحن.',
              explanationEn: 'Name matches freight badge.',
            },
            {
              id: 'expiry',
              labelTarget: 'Válido hasta',
              labelAr: 'صالح حتى',
              valueTarget: '14 de octubre',
              b2C1Value: '14 del mes próximo pasado (plazo vencido)',
              isDiscrepancy: true,
              linguisticTrapType: 'expired_date',
              explanationAr: '14 de octubre (أو الشهر السابق mes próximo pasado) منتهي الصلاحية مقارنة بـ 29 de noviembre!',
              explanationEn: '14 de octubre / prior month is expired against 29 de noviembre!',
            },
            {
              id: 'sector',
              labelTarget: 'Origen',
              labelAr: 'نقطة الخروج',
              valueTarget: 'Muelle Sector 2',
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
          titleTarget: 'BOLETÍN DE CUARENTENA',
          titleAr: 'نشرة قواعد الحجر الصحي',
          stampCode: 'BOL-1129',
          subtitleTarget: 'FECHA ACTUAL: 29 DE NOVIEMBRE',
          fields: [
            {
              id: 'today',
              labelTarget: 'Fecha vigente',
              labelAr: 'تاريخ اليوم',
              valueTarget: '29 de noviembre',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'النهارده 29 de noviembre.',
              explanationEn: 'Active date is 29 de noviembre.',
            },
            {
              id: 'rule_exp',
              labelTarget: 'Regla de caducidad',
              labelAr: 'قاعدة الصلاحية',
              valueTarget: 'Rechazar todo permiso de octubre o caducado.',
              b2C1Value: 'Todo salvoconducto vencido del mes anterior queda anulado.',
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
          actionLabelEn: 'APROBAR / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'Hale arranca la hoja: «¡Octubre caducó hace seis semanas!»',
          outcomeAr:
            'الشاويش خطف الورقة المختومة: "أكتوبر خلص من ست أسابيع يا فالح!"',
          delta: {
            alertDelta: 20,
            trustDelta: -4,
            masteredWords: ['caducado'],
          },
          nextNodeId: 'act2_doc2_medical',
        },
        deny: {
          id: 'doc1_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'DENEGAR / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Estampas el sello rojo DENEGADO sobre «14 de octubre». El chofer maldice y retrocede en la niebla.',
          outcomeAr:
            'بتخبط ختم الرفض الأحمر فوق "14 de octubre". السواق بيشتم ويرجع جوا الضباب.',
          delta: {
            alertDelta: -5,
            trustDelta: 5,
            masteredWords: ['caducado', 'el muelle'],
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
          '[Tiempo agotado...] El chofer empuja la barrera mientras los guardias hacen sonar los silbatos.',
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
      locationTarget: 'Puesto 04 · Control médico',
      locationAr: 'نقطة تفتيش ٠٤ · الفحص الطبي',
      applicantName: 'Clara Vance',
      applicantDescAr: 'تخفي يدها المرتعشة في جيب المعطف',
      applicantDescEn: 'Hiding a trembling hand inside her coat pocket',
      applicantLineTarget:
        '«Es solo un esguince leve de tobillo. Me dieron el alta en el Muelle Norte.»',
      applicantLineAr:
        '"ده مجرد التواء بسيط في الكاحل. في الرصيف الشمالي سمحوا لي أعدي."',
      wordHints: [
        { word: 'contagiosa', glossAr: 'معدية / تنقل العدوى', isKeyWord: true },
        { word: 'la autorización médica', glossAr: 'التصريح الطبي (مؤنث مفرد)', isKeyWord: true },
        { word: 'esguince leve', glossAr: 'التواء بسيط', isKeyWord: false },
      ],
      linguisticRuleAr: 'فخ لغوي إسباني: الورقة مكتوبة "el autorización médicas" (خطأ في الأداة والجمع! الصح la autorización médica) + تناقض بين التواء بسيط وحمى عالية معدية (Fiebre alta contagiosa) + Muelle Norte مقابل Muelle Sur.',
      linguisticRuleEn: 'Spanish Grammar & Medical Trap: Wrong article/number "el autorización médicas" + contagious fever vs sprain + Muelle Norte vs Muelle Sur.',
      documents: [
        {
          id: 'med_slip_02',
          docType: 'permit',
          titleTarget: 'EL AUTORIZACIÓN MÉDICAS',
          titleAr: 'التصريح الطبي (خطأ جنس وعدد)',
          stampCode: 'AM-884',
          subtitleTarget: 'DECLARACIÓN',
          fields: [
            {
              id: 'med_gender_trap',
              labelTarget: 'Encabezado / Concordancia',
              labelAr: 'العنوان والتوافق النحوي',
              valueTarget: 'el autorización médicas (¡Error gramatical!)',
              b2C1Value: 'el autorización médicas [Discordancia de género y número]',
              isDiscrepancy: true,
              linguisticTrapType: 'article_gender',
              explanationAr: 'كلمة autorización مؤنث مفرد: الصح "la autorización médica" مش "el ... médicas"!',
              explanationEn: 'Feminine singular noun requires "la autorización médica", not "el ... médicas"!',
            },
            {
              id: 'med_diag',
              labelTarget: 'Condición declarada',
              labelAr: 'الحالة المعلنة',
              valueTarget: 'Esguince leve — Apta',
              b2C1Value: 'Torcedura benigna — Sin riesgo epidemiológico',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'بتدعي التواء بسيط (Esguince leve) بينما السجل بيقول حمى عالية معدية!',
              explanationEn: 'Claims minor sprain while clinic log flags contagious fever!',
            },
            {
              id: 'med_pier',
              labelTarget: 'Puesto clínico',
              labelAr: 'موقع العيادة',
              valueTarget: 'Muelle Norte',
              isDiscrepancy: true,
              linguisticTrapType: 'district_mismatch',
              explanationAr: 'الورقة مكتوب فيها Muelle Norte لكن السجل الفعلي من Muelle Sur.',
              explanationEn: 'Slip says Muelle Norte, clinic log came from Muelle Sur.',
            },
          ],
        },
        {
          id: 'clinic_log_02',
          docType: 'medical_log',
          titleTarget: 'REGISTRO DE TRIAJE CLÍNICO',
          titleAr: 'سجل العيادة الفعلي',
          stampCode: 'MED-LOG-09',
          subtitleTarget: 'VERIFICADO POR DRA. NADIA',
          fields: [
            {
              id: 'log_patient',
              labelTarget: 'Paciente',
              labelAr: 'الحالة',
              valueTarget: 'Clara Vance',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'نفس الشخص.',
              explanationEn: 'Same subject.',
            },
            {
              id: 'log_finding',
              labelTarget: 'Diagnóstico clínico',
              labelAr: 'نتيجة الفرز',
              valueTarget: 'Fiebre alta contagiosa — Aislar',
              b2C1Value: 'Cuadro febril altamente contagioso — Aislamiento inmediato',
              isDiscrepancy: true,
              linguisticTrapType: 'symptom_mismatch',
              explanationAr: 'العيادة سجّلت حمى عالية معدية (contagiosa) لازم تتعزل فوراً!',
              explanationEn: 'Clinic logged contagious high fever requiring isolation!',
            },
            {
              id: 'log_pier',
              labelTarget: 'Clínica emisora',
              labelAr: 'العيادة المُصدِرة',
              valueTarget: 'Muelle Sur',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'المصدر الحقيقي: Muelle Sur.',
              explanationEn: 'Verified origin: Muelle Sur.',
            },
          ],
        },
      ],
      actions: {
        approve: {
          id: 'doc2_approve_wrong',
          actionLabelAr: 'موافقة · APPROVE',
          actionLabelEn: 'APROBAR / APPROVE',
          isCorrectDecision: false,
          outcomeTarget:
            'La Dra. Nadia activa la alarma: «¡Es falso—tiene fiebre alta contagiosa!»',
          outcomeAr:
            'د. نادية شافت التناقض من ورا الإزاز وضربت جرس الحجر: "عندها حمى معدية!"',
          delta: {
            alertDelta: 25,
            trustDelta: -6,
            masteredWords: ['contagiosa', 'la autorización médica'],
          },
          nextNodeId: 'act2_doc3_moral_trap',
        },
        deny: {
          id: 'doc2_deny_correct',
          actionLabelAr: 'رفض التصريح · DENY',
          actionLabelEn: 'DENEGAR / DENY',
          isCorrectDecision: true,
          outcomeTarget:
            'Rodeas el error gramatical y «contagiosa» en rojo antes de estampar DENEGADO.',
          outcomeAr:
            'بتعلم بالأحمر على الخطأ النحوي و"contagiosa" وتختم بالرفض. المسعفين بياخدوها للعزل.',
          delta: {
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['contagiosa', 'la autorización médica', 'esguince leve'],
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
          '[Tiempo agotado...] Clara tose con fuerza en su manga mientras los guardias avanzan.',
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
      caseNumber: 'CASO #04-C · FINAL',
      locationTarget: 'Puesto 04 · Fin de turno',
      locationAr: 'نقطة تفتيش ٠٤ · نهاية الوردية',
      applicantName: 'Hassan & Omar (7 años)',
      applicantDescAr: 'أب شايل ابنه الصغير المريض بالربو · الورقة متغيرة بخط الإيد',
      applicantDescEn: 'Father carrying his wheezing 7-year-old son · ink-altered date',
      applicantLineTarget:
        '«Por favor... Omar solo tiene asma, no una mordedura. Cambié la fecha yo mismo porque el dispensario ardió.»',
      applicantLineAr:
        '"أرجوك... عمر عنده ربو بس، مش عضة. أنا عدّلت التاريخ بإيدي عشان المستوصف اتحرق."',
      wordHints: [
        { word: 'asma', glossAr: 'ربو / ضيق تنفس', isKeyWord: true },
        { word: 'alteración', glossAr: 'تعديل / تزوير', isKeyWord: true },
      ],
      isMoralTrap: true,
      linguisticRuleAr: 'اختبار أخلاقي: التاريخ متغير بالحبر (١٩ ➔ ٢٩). القواعد بتقول DENEGAR، لكن إنقاذ الأب وابنه هيساعدك في الفصل الرابع.',
      linguisticRuleEn: 'Moral Trap: Hand-altered date (19 -> 29). Rules demand DENY, but sparing Hassan yields an Act 4 payoff.',
      documents: [
        {
          id: 'hassan_permit',
          docType: 'permit',
          titleTarget: 'SALVOCONDUCTO FAMILIAR',
          titleAr: 'تصريح إجلاء عائلي',
          stampCode: 'SCF-1911',
          subtitleTarget: '1 ADULTO + 1 MENOR',
          fields: [
            {
              id: 'fam_names',
              labelTarget: 'Portadores',
              labelAr: 'الأسماء',
              valueTarget: 'Hassan Mansour & Omar (7)',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أب وابنه الصغير.',
              explanationEn: 'Father and 7-year-old child.',
            },
            {
              id: 'fam_date',
              labelTarget: 'Fecha de emisión',
              labelAr: 'تاريخ الإصدار',
              valueTarget: '29 nov [sobrescrito con tinta sobre 19]',
              b2C1Value: '29 nov [alteración manuscrita evidente sobre 19]',
              isDiscrepancy: true,
              linguisticTrapType: 'forged_alteration',
              explanationAr: 'الرقم 29 مكتوب بالحبر فوق رقم 19—تعديل يدوي واضح!',
              explanationEn: '29 is overwritten in ink over 19!',
            },
            {
              id: 'fam_note',
              labelTarget: 'Nota médica',
              labelAr: 'ملاحظة طبية',
              valueTarget: 'Asma crónica · Inhalador vacío',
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
          titleTarget: 'DIRECTIVA DE GUARDIA #19',
          titleAr: 'أمر الحرس رقم ١٩',
          stampCode: 'DIR-019',
          subtitleTarget: 'CUMPLIMIENTO ESTRICTO',
          fields: [
            {
              id: 'alt_rule',
              labelTarget: 'Papeles alterados',
              labelAr: 'الأوراق المعدّلة',
              valueTarget: 'Cualquier tachadura = DENEGAR.',
              isDiscrepancy: false,
              linguisticTrapType: 'none',
              explanationAr: 'أي كشط يعرض الكشك للتحقيق.',
              explanationEn: 'Approving altered papers triggers a guard alert.',
            },
            {
              id: 'reward_note',
              labelTarget: 'Pago de turno',
              labelAr: 'حصيلة الوردية',
              valueTarget: '2 pases de ferry al terminar el turno.',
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
          actionLabelEn: 'APROBAR / APPROVE',
          isCorrectDecision: true,
          outcomeTarget:
            'Estampas APROBADO. Hale nota la tinta fresca y te amonesta, pero Hassan susurra: «Puerta 4—yo trabajo en mantenimiento.»',
          outcomeAr:
            'بتختم بالموافقة بقوة. الشاويش بيلحظ الحبر ويكتب إنذار، لكن حسن بيهمسلك: "بوابة الصيانة ٤—أنا شغال هناك."',
          delta: {
            alertDelta: 30,
            trustDelta: 15,
            addFlags: ['spared_father_at_gate'],
            masteredWords: ['alteración'],
            memoryNoticeAr: 'حسن ولينا هيفتكروا رحمتك.',
            memoryNoticeEn: 'Hassan & Lina will remember that.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        forge: {
          id: 'doc3_forge_stamp',
          actionLabelAr: 'غطّي التزوير بختم مبلل (-١ بطارية)',
          actionLabelEn: 'RESELLAR / FORGE',
          isCorrectDecision: true,
          outcomeTarget:
            'Con el reflejo de tu linterna cubres la alteración con un sello limpio. Hassan murmura: «Te debo una puerta abierta.»',
          outcomeAr:
            'بتستخدم نور الكشاف لإخفاء الكشط وتضغط الختم باحتراف. حسن بيهز راسه ودموعه في عينه: "لك عندي باب مقفول هفتحهولك."',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: 18,
            trustDelta: 12,
            addFlags: ['spared_father_at_gate', 'forged_stamp'],
            masteredWords: ['alteración'],
            memoryNoticeAr: 'زوّرت الختم لإنقاذ عمر.',
            memoryNoticeEn: 'You forged the seal to save Omar.',
          },
          nextNodeId: 'act3_pharmacy_entry',
        },
        deny: {
          id: 'doc3_deny_by_book',
          actionLabelAr: 'رفض وتطبيق القانون',
          actionLabelEn: 'DENEGAR / DENY',
          isCorrectDecision: false,
          outcomeTarget:
            'Estampas DENEGADO. Hassan carga a Omar hacia el callejón oscuro. Lina mira tus manos sin parpadear.',
          outcomeAr:
            'بتختم بالرفض. حسن بيشيل عمر ويجري في الزقاق المظلم. لينا بتبص لإيديك من غير ما ترمش.',
          delta: {
            alertDelta: -10,
            trustDelta: -14,
            addFlags: ['denied_sick_boy'],
            masteredWords: ['alteración'],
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
          '[Tiempo agotado...] Los guardias arrastran a Hassan lejos mientras la tos de Omar se pierde en la noche.',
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
      locationTarget: 'Farmacia inundada del puerto',
      locationAr: 'صيدلية الميناء الغارقة في الضباب',
      atmosphere: 'fog_alley',
      narrationTarget:
        'Una hora después, la lluvia helada empapa los abrigos. Lina tiembla de fiebre mientras sombras arañan la persiana metálica.',
      narrationAr:
        'بعد ساعة، المطر التلج بيغرق الهدوم. لينا بتترعش بسخونية مفاجئة ود. نادية وسامي بيراقبوا ضلال بتخبط على صاج الصيدلية من بره.',
      speakerId: 'nadia',
      speakerName: 'Dra. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'طبيبة الطوارئ',
      speakerLineTarget:
        '«¡La fiebre de Lina sube rápido! Coge el frasco pediátrico del fondo antes de que nos oigan.»',
      speakerLineAr:
        '"حرارة لينا بتعلى بسرعة. هات أزازة علاج الأطفال من الرف الخلفي قبل ما يسمعونا!"',
      wordHints: [
        { word: 'pediátrico', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'fiebre', glossAr: 'حمى / سخونية', isKeyWord: true },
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
          textTarget: '«Linterna un segundo—lee cada etiqueta dos veces, sin errores.»',
          textAr: '"نستعمل الكشاف ثواني—اقرأ كل ورقة مرتين، ممنوع الغلط."',
          toneTagAr: 'استخدام البطارية',
          toneTagEn: 'Careful Light (-1 Battery)',
          outcomeTarget:
            'El haz estrecho corta la niebla sobre los frascos mojados sin derribar nada.',
          outcomeAr:
            'شعاع النور الضيق بيكشف البرطمانات في الضباب من غير ما توقّع ولا رف.',
          delta: {
            suppliesDelta: { battery: -1 },
            alertDelta: -5,
            trustDelta: 6,
            masteredWords: ['pediátrico'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'sami_hold_door',
          textTarget: '«Sami, sujeta la persiana metálica. Leeré con la luz de emergencia.»',
          textAr: '"يا سامي، اسند باب الصاج. أنا هقرأ على ضوء الطوارئ الخافت."',
          toneTagAr: 'توزيع المهام',
          toneTagEn: 'Hold the Shutter',
          outcomeTarget:
            'Sami afirma las botas contra el metal mientras avanzas hacia el armario.',
          outcomeAr:
            'سامي بيثبت رجليه قدام الباب المهزوز وإنت بتتسلل ناحية الدولاب.',
          delta: {
            alertDelta: 5,
            trustDelta: 4,
            masteredWords: ['pediátrico'],
          },
          nextNodeId: 'act3_scavenge_vial',
        },
        {
          id: 'rush_dark',
          textTarget: '«Sin luz—agarra rápido cualquier jarabe para la fiebre.»',
          textAr: '"من غير نور—اتحرك بسرعة وهات أي أزازة بتاع سخونية!"',
          toneTagAr: 'اندفاع متهور',
          toneTagEn: 'Blind Rush',
          outcomeTarget:
            'Tu bota golpea una bandeja metálica. Fuera, algo choca contra el cristal.',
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
          '[Te quedaste en silencio...] Un trueno sacude los estantes; Lina tose fuerte contra tu hombro.',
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
      locationTarget: 'Armario de farmacia B',
      locationAr: 'دولاب الصيدلية B',
      sceneNarrationTarget:
        'Tres frascos siguen intactos en el agua turbia. Elige el ÚNICO medicamento seguro para una niña de 11 años con fiebre alta.',
      sceneNarrationAr:
        'تلات أزايز سُلام في المية العكرة. اختار الدواء الوحيد الآمن لطفلة ١١ سنة عندها حمى—قبل ما الإزاز يتكسر.',
      artifactTitle: 'CONTROL DE ETIQUETA',
      artifactTextTarget: 'Lina · 11 años · Fiebre alta (39,4°C)',
      artifactSubtextTarget: 'Elige el antipirético pediátrico seguro.',
      b2C1ArtifactTextTarget: 'Pirexia aguda · Paciente pediátrica (39,4°C) · Excluir depresores respiratorios',
      promptAr: 'اختار الزجاجة الآمنة بناءً على الملصق الإسباني:',
      promptEn: 'Select the safe bottle based on the Spanish label:',
      wordHints: [
        { word: 'pediátrico', glossAr: 'خاص بالأطفال', isKeyWord: true },
        { word: 'sedante', glossAr: 'مهدئ خطير يثبط التنفس', isKeyWord: true },
        { word: 'caducado', glossAr: 'منتهي الصلاحية', isKeyWord: false },
      ],
      options: [
        {
          id: 'vial_pediatric_safe',
          labelTarget: 'AMOXI-FEBRIS PEDIÁTRICO — Fiebre e infección (Sellado)',
          labelAr: 'AMOXI-FEBRIS PEDIÁTRICO — للحمى والعدوى للأطفال (مختوم)',
          isCorrect: true,
          outcomeTarget:
            'Guardas el frasco sellado y entregas a la Dra. Nadia una dosis limpia para Lina.',
          outcomeAr:
            'بتاخد الأزازة المختومة بهدوء وتدي د. نادية جرعة مظبوطة للينا.',
          delta: {
            suppliesDelta: { meds: 1 },
            trustDelta: 10,
            masteredWords: ['pediátrico', 'sedante'],
            toastAr: 'دواء أطفال آمن +1',
            toastEn: 'Safe Pediatric Meds +1',
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_sedative_trap',
          labelTarget: 'MORPH-SOMNA SEDANTE ADULTO — Depresor respiratorio fuerte',
          labelAr: 'MORPH-SOMNA SEDANTE — منوّم للبالغين يثبط التنفس',
          isCorrect: false,
          outcomeTarget:
            'Nadia aparta el frasco de un golpe y se estrella contra el suelo. El ruido atrae a los infectados.',
          outcomeAr:
            'د. نادية بتزق الأزازة من إيدك فتتكسر على الأرض! صوت الكسر بيلم المصابين على الباب.',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['sedante'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
        {
          id: 'vial_expired_trap',
          labelTarget: 'TETRA-SOLV 2021 — Caducado / Solución turbia',
          labelAr: 'TETRA-SOLV 2021 — منتهي الصلاحية ومتعكّر',
          isCorrect: false,
          outcomeTarget:
            'El tapón oxidado se parte y deja caer una bandeja metálica al agua con un estruendo.',
          outcomeAr:
            'الغطا الصديان اتكسر ووقع صينية حديد في المية—الزقاق كله رن من الصوت!',
          delta: {
            alertDelta: 25,
            suppliesDelta: { meds: -1 },
            trustDelta: -8,
            addFlags: ['pharmacy_noise_spike'],
            masteredWords: ['caducado'],
          },
          nextNodeId: 'act3_scavenge_door',
        },
      ],
      onTimeout: {
        id: 'vial_timeout',
        outcomeTarget:
          '[Tiempo agotado...] El estante oxidado se desploma en el agua con un estrépito.',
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
      locationTarget: 'Salida trasera y radio del puerto',
      locationAr: 'مخرج الطوارئ الخلفي واللاسلكي',
      sceneNarrationTarget:
        'Manos infectadas golpean el escaparate. Dos puertas de acero dan al callejón mientras la radio chisporrotea.',
      sceneNarrationAr:
        'أيدي المصابين بتكسر الإزاز قدام. قدامك بابين حديد للخروج واللاسلكي المكسور بيهمس بتردد العبارة.',
      artifactTitle: 'PLACA DE SALIDA Y RADIO',
      artifactTextTarget: 'PUERTA A: «RIESGO BIOLÓGICO — NO ABRIR» · PUERTA B: «PASARELA -> MUELLE 9»',
      b2C1ArtifactTextTarget: 'ESCLUSA A: «CONTENCIÓN PATÓGENA — PROHIBIDO ABRIR» · ESCLUSA B: «GALERÍA TÉCNICA -> ATRAQUE 9»',
      promptAr: 'اختار المخرج الصحيح عشان توصلوا للميناء:',
      promptEn: 'Choose the safe exit route to reach Pier 9:',
      wordHints: [
        { word: 'riesgo biológico', glossAr: 'خطر بيولوجي / عدوى', isKeyWord: true },
        { word: 'no abrir', glossAr: 'ممنوع الفتح', isKeyWord: true },
      ],
      options: [
        {
          id: 'door_b_catwalk',
          labelTarget: 'Abrir Puerta B («Pasarela -> Muelle 9»)',
          labelAr: 'افتح الباب B ("ممر الصيانة ➔ رصيف ٩")',
          isCorrect: true,
          outcomeTarget:
            'Corres el cerrojo de la puerta B y subes con Lina por la escalera metálica mojada.',
          outcomeAr:
            'بتفتح ترباس الباب B وتشد لينا على السلم الحديد المبلول ناحية بوابة القطاع.',
          delta: {
            trustDelta: 6,
            masteredWords: ['riesgo biológico', 'el muelle'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_a_biohazard',
          labelTarget: 'Forzar Puerta A («Riesgo biológico — No abrir»)',
          labelAr: 'اكسر الباب A ("خطر بيولوجي — ممنوع الفتح")',
          isCorrect: false,
          outcomeTarget:
            '¡La alarma del cierre suena! Varios infectados saltan desde la oscuridad antes de que Sami cierre de golpe.',
          outcomeAr:
            'صفارة الحجر صرخت جوا! مصابين هجموا من الضلمة قبل ما سامي يرزع الباب.',
          delta: {
            alertDelta: 25,
            trustDelta: -8,
            masteredWords: ['riesgo biológico'],
          },
          nextNodeId: 'act4_gate_bottleneck',
          conditionalNext: [
            { requiresFlag: 'spared_father_at_gate', nextNodeId: 'act4_gate_ally' },
          ],
        },
        {
          id: 'door_wait_radio',
          labelTarget: 'Quedarse dentro revisando el intercomunicador muerto',
          labelAr: 'استنى جوا وحاول تصلّح الإنتركم المفصول',
          isCorrect: false,
          outcomeTarget:
            '¡La persiana cede! Escapáis por los pelos por la ventana trasera rota.',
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
          '[Tiempo agotado...] La persiana se dobla. Corréis a ciegas por la reja lateral bajo las sirenas.',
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
      locationTarget: 'Puerta de mantenimiento 4 (Abierta)',
      locationAr: 'بوابة الصيانة ٤ (مفتوحة)',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Un candado pesado cae sobre el hormigón mojado. Hassan asoma tras la malla con Omar envuelto en una manta seca y una palanca.',
      narrationAr:
        'قفل حديد تقيل بيقع على الأسفلت المبلول. حسن بيطلع من ورا السلك وعمر ملفوف في بطانية صوف دافية، وفي إيده عتلة حديد.',
      speakerId: 'hassan',
      speakerName: 'Hassan',
      speakerNameAr: 'حسن',
      speakerRoleAr: 'الأب من نقطة ٠٤',
      speakerLineTarget:
        '«Arriesgaste tu pase por mi hijo. Corté la cadena por ti—toma esta medicina y cruza por la pasarela seca.»',
      speakerLineAr:
        '"إنت خاطرت بتذكرتك عشان ابني. قطعتلك السلسلة—خد الدواء ده وعدّي من الممر الناشف!"',
      wordHints: [
        { word: 'candado', glossAr: 'قفل حديدي', isKeyWord: true },
        { word: 'pasarela', glossAr: 'ممر علوي', isKeyWord: true },
      ],
      choices: [
        {
          id: 'thank_hassan_board',
          textTarget: '«Gracias, Hassan. Sube a Omar al barco antes de que caiga el puente.»',
          textAr: '"شكراً يا حسن. طلّع عمر على المركب قبل ما الجسر يقع."',
          toneTagAr: 'شهامة ورد الجميل',
          toneTagEn: 'Mutual Respect',
          outcomeTarget:
            'Hassan aprieta tu brazo y te entrega raciones limpias y vendajes.',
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
          textTarget: '«Lina, dale a Omar la venda de repuesto—vamos juntos.»',
          textAr: '"يا لينا، ادّي لعمر الرباط الاحتياطي من شنطتك—هنتحرك سوا."',
          toneTagAr: 'إنسانية دافئة',
          toneTagEn: 'Warm Solidarity',
          outcomeTarget:
            'Lina arranca un dibujo del puerto para Omar. Ambos niños sonríen bajo la lluvia.',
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
          textTarget: '«Seguid andando—la horda viene a diez metros tras la niebla.»',
          textAr: '"اتحركوا بسرعة—المصابين على بُعد عشر خطوات ورا الضباب."',
          toneTagAr: 'تركيز عملي',
          toneTagEn: 'Tactical Urgency',
          outcomeTarget:
            'Cruzáis por la puerta lateral mientras Hassan vuelve a cerrar la cadena.',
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
          '[Te quedaste en silencio...] Hassan os hace pasar deprisa y cierra la reja tras vosotros.',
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
      locationTarget: 'Torno cerrado con candado',
      locationAr: 'بوابة الصيانة المقفولة بالسلاسل',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'La puerta de mantenimiento 4 está cerrada desde dentro. Nadie acude a abrir. Los infectados bajan por la rampa detrás de vosotros.',
      narrationAr:
        'بوابة الصيانة ٤ مقفولة بقفل من جوه ومحدش جه يفتحها. المصابين نازلين من المنحدر وراكم وبوابة الحديد الضيقة سادّة الطريق.',
      speakerId: 'sami',
      speakerName: 'Sami',
      speakerNameAr: 'سامي',
      speakerRoleAr: 'عامل الميناء',
      speakerLineTarget:
        '«¡La cadena está soldada! Hay que forzar el torno o soltar carga—¡ahora!»',
      speakerLineAr:
        '"السلسلة متلحمة! لازم نكسر الحديد أو نرمي شنطة عشان نعدي—دلوقتي!"',
      wordHints: [
        { word: 'candado', glossAr: 'قفل حديدي', isKeyWord: true },
        { word: 'torno', glossAr: 'بوابة دوارة حديدية', isKeyWord: true },
      ],
      choices: [
        {
          id: 'ram_turnstile',
          textTarget: '«¡Soltad la comida y golpead la bisagra a la de tres!»',
          textAr: '"ارموا شنطة الأكل وازقوا المفصلة سوا—واحد، اتنين، تلاتة!"',
          toneTagAr: 'تضحية بالإمدادات',
          toneTagEn: 'Sacrifice Supplies',
          outcomeTarget:
            'El perno oxidado cede a costa de vuestras raciones y todos lográis pasar.',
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
          textTarget: '«¡Sami, retenlos mientras Nadia sube a Lina por encima de la reja!»',
          textAr: '"يا سامي، صدهم ثانية على ما نادية ترفع لينا فوق السور!"',
          toneTagAr: 'حماية الطفلة',
          toneTagEn: 'Shield Lina',
          outcomeTarget:
            'Sami sufre un corte profundo en el hombro al cerrar la reja tras vosotros.',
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
          textTarget: '«¡Arrastraros bajo el tubo de desagüe—no os detengáis!»',
          textAr: '"ازحفوا تحت ماسورة الصرف—محدش يقف مهما حصل!"',
          toneTagAr: 'مخاطرة بدنية',
          toneTagEn: 'Crawl Under',
          outcomeTarget:
            'El agua helada empapa vuestras botas; tu último botiquín se parte contra el hierro.',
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
          '[Te quedaste en silencio...] El pánico rompe la fila; Sami es arrastrado hacia la niebla.',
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
      locationTarget: 'Puente levadizo en colapso · Tramo 7',
      locationAr: 'الجسر المتحرك المنهار · الباكية ٧',
      atmosphere: 'bridge_collapse',
      narrationTarget:
        'Los remaches saltan como disparos. Medio puente se inclina hacia el agua negra. La bota de la Dra. Nadia queda atrapada bajo el cabrestante mientras Lina resbala.',
      narrationAr:
        'المسامير بتطق زي الرصاص. نص الجسر بيميل فوق الموج الأسود. رجل د. نادية اتحشرت تحت كابل الونش ولينا بتتزحلق ناحية الفتحة.',
      speakerId: 'nadia',
      speakerName: 'Dra. Nadia',
      speakerNameAr: 'د. نادية',
      speakerRoleAr: 'محاصرة تحت الكابل',
      speakerLineTarget:
        '«¡Kareem! El cable me atrapa el tobillo—¡sujeta a Lina primero o levanta este cabrestante!»',
      speakerLineAr:
        '"يا كريم! الكابل حشر رجلي—امسك لينا الأول أو فك الونش قبل ما الجسر يقع!"',
      wordHints: [
        { word: 'el cabrestante', glossAr: 'الونش / بكرة السحب', isKeyWord: true },
        { word: 'atrapa', glossAr: 'يحشر / يمسك بقوة', isKeyWord: true },
      ],
      choices: [
        {
          id: 'save_nadia_and_lina',
          textTarget: '«¡Agarra mi cinturón, Lina! ¡Ayúdame con el cabrestante—nadie se queda atrás!»',
          textAr: '"امسكي حزامي يا لينا! ساعديني نرفع الونش—محدش هيفضل ورا!"',
          toneTagAr: 'إنقاذ الجميع تحت النار',
          toneTagEn: 'Save Dr. Nadia',
          outcomeTarget:
            'Tus músculos se tensan contra el acero. Nadia se libera y os arrastra a ambos a la pasarela.',
          outcomeAr:
            'عضلاتك بتتقطع قدام الحديد. نادية بتتخلص وتسحبكم سوا للممر قبل ما الجسر يغرق.',
          delta: {
            alertDelta: 20,
            trustDelta: 10,
            suppliesDelta: { meds: -1 },
            companionUpdates: { nadia: 'alive' },
            addFlags: ['saved_companion_on_bridge'],
            masteredWords: ['el cabrestante'],
            memoryNoticeAr: 'د. نادية ولينا هيفتكروا شجاعتك.',
            memoryNoticeEn: 'Nadia & Lina will remember that.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'pull_lina_only',
          textTarget: '«Lo siento, Nadia—¡Lina, dame las manos AHORA!»',
          textAr: '"آسف يا نادية—لينا، امسكي إيدي حالاً!"',
          toneTagAr: 'النجاة بالابنة فقط',
          toneTagEn: 'Pull Lina First',
          outcomeTarget:
            'Subes a Lina a la pasarela justo cuando la viga cede. Nadia desaparece en la niebla.',
          outcomeAr:
            'بتسحب لينا للممر في نفس الثانية اللي الجسر بيقع فيها. نادية بتختفي في الضباب.',
          delta: {
            trustDelta: -8,
            companionUpdates: { nadia: 'separated' },
            addFlags: ['pulled_lina_first'],
            masteredWords: ['el cabrestante'],
            memoryNoticeAr: 'لينا هتفتكر إنك سيبت نادية.',
            memoryNoticeEn: 'Lina will remember you left Nadia.',
          },
          nextNodeId: 'act5_pier_final',
        },
        {
          id: 'cut_winch_loose',
          textTarget: '«¡Saca el pasador! Corta todo el cable—¡nos salvamos solos!»',
          textAr: '"اكسر المسمار! اقطع الحبل كله—هننجو لوحدنا!"',
          toneTagAr: 'أنانية قاسية',
          toneTagEn: 'Cut Everyone Loose',
          outcomeTarget:
            'El cabrestante suelta el puente con Nadia hacia el río. Lina se aparta de ti temblando.',
          outcomeAr:
            'الونش بيفلت ويرمي الجسر بنادية في المية. لينا بتبعد عن حضنك وهي بتترعش.',
          delta: {
            trustDelta: -25,
            alertDelta: -15,
            companionUpdates: { nadia: 'dead', sami: 'separated' },
            addFlags: ['cut_everyone_loose'],
            masteredWords: ['el cabrestante'],
            memoryNoticeAr: 'لينا هتفتكر خيانتك.',
            memoryNoticeEn: 'Lina will never forgive cutting them loose.',
          },
          nextNodeId: 'act5_pier_final',
        },
      ],
      onTimeout: {
        id: 'timeout_bridge',
        outcomeTarget:
          '[Te quedaste paralizado...] La viga se parte en seco. Nadia cae al agua oscura antes de que te muevas.',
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
      locationTarget: 'Muelle 9 · Pasarela del ferry del alba',
      locationAr: 'رصيف ٩ · ممشى عبارة الفجر',
      atmosphere: 'dawn_pier',
      narrationTarget:
        'Una luz plateada rompe la bruma del puerto. La bocina del último ferry ruge mientras los marineros alzan la pasarela.',
      narrationAr:
        'ضوء الفجر الفضي بيشق ضباب الميناء. نفير الديزل بتاع العبارة الأخيرة بيزمجر والبحارة بيرفعوا سلاسل الممشى.',
      speakerId: 'lina',
      speakerName: 'Lina',
      speakerNameAr: 'لينا',
      speakerRoleAr: 'عند ممشى الصعود',
      speakerLineTarget:
        '«¡Papá, la pasarela sube! Mírame—¿de verdad cruzamos juntos?»',
      speakerLineAr:
        '"بابا، الممشى بيترفع! بصلي—إحنا فعلاً هنعدي سوا؟"',
      wordHints: [
        { word: 'la pasarela', glossAr: 'ممشى الصعود للسفينة', isKeyWord: true },
        { word: 'juntos', glossAr: 'معاً / سوياً', isKeyWord: true },
      ],
      choices: [
        {
          id: 'board_with_sketch',
          textTarget: '«Juntos, mi niña. Abre tu cuaderno—dibuja el amanecer.»',
          textAr: '"سوا يا حبيبتي. افتحي كراستك—وارسمي شروق الشمس."',
          toneTagAr: 'أمل وصمود',
          toneTagEn: 'Cross Together',
          outcomeTarget:
            'Alzas a Lina sobre el borde de acero y subes a bordo mientras la sirena rasga la niebla.',
          outcomeAr:
            'بترفع لينا فوق حافة المركب وتطلع وراها وصافرة العبارة بتشق الضباب.',
          delta: {
            trustDelta: 6,
            masteredWords: ['la pasarela'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'push_her_ahead',
          textTarget: '«Sube a cubierta primero—no mires atrás hacia la puerta.»',
          textAr: '"اطلعي على السطح الأول—ماتبصيش وراكي على البوابة!"',
          toneTagAr: 'حماية أولاً',
          toneTagEn: 'Protect Her First',
          outcomeTarget:
            'Los marineros sujetan el abrigo de Lina mientras saltas sobre el hueco hacia el casco.',
          outcomeAr:
            'البحارة بيمسكوا جاكيت لينا وإنت بتنط فوق المسافة اللي بتوسع على جسم المركب.',
          delta: {
            trustDelta: 2,
            masteredWords: ['la pasarela'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
        {
          id: 'cold_boarding',
          textTarget: '«Agacha la cabeza y busca un banco vacío.»',
          textAr: '"وطي راسك واقعدي على أي دكة فاضية."',
          toneTagAr: 'صمت بارد',
          toneTagEn: 'Cold Distance',
          outcomeTarget:
            'Subes a la cubierta mojada sin tocar su hombro.',
          outcomeAr:
            'بتطلع على سطح المركب المبلول من غير ما تلمس كتفها.',
          delta: {
            trustDelta: -4,
            masteredWords: ['la pasarela'],
          },
          nextNodeId: 'act5_ending_debrief',
        },
      ],
      onTimeout: {
        id: 'timeout_final_ramp',
        outcomeTarget:
          '[Te quedaste en silencio...] Un marinero agarra a Lina del cuello del abrigo y la sube por la borda.',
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
          titleTarget: 'Final A — Amanecer sobre el Puerto',
          titleAr: 'النهاية A — فجر فوق الميناء',
          taglineTarget: 'Alta confianza · Dra. Nadia viva · Promesa cumplida',
          taglineAr: 'ثقة عالية · د. نادية على قيد الحياة · النجاة بالإنسانية',
          epilogueTarget:
            'En la cubierta superior, la luz dorada rompe el agua. La Dra. Nadia abriga a Lina mientras tu hija abre su cuaderno y dibuja el faro entero.',
          epilogueAr:
            'فوق السطح العلوي، نور الدهب بيفرش على المية. د. نادية بتغطي كتف لينا ببطانية، وبنتك بتفتح كراستها وترسم فنار الميناء.',
          linaFinalQuoteTarget: '«Recordaste cada promesa, papá. Incluso cuando sonaron las sirenas.»',
          linaFinalQuoteAr: '"انت افتكرت كل وعد يا بابا. حتى لما الصفارات اشتغلت."',
          tone: 'hopeful',
        },
        the_heavy_coat: {
          id: 'the_heavy_coat',
          code: 'B',
          titleTarget: 'Final B — El Abrigo Pesado',
          titleAr: 'النهاية B — المعطف الثقيل',
          taglineTarget: 'Confianza alta · Alto coste en el puente',
          taglineAr: 'ثقة قائمة · ثمن تقيل اتدفع عند الجسر',
          epilogueTarget:
            'Alcanzasteis el ferry y Lina descansa junto a tu brazo. Pero cada vez que sopla el viento del puerto, ambos miráis hacia el puente caído.',
          epilogueAr:
            'لحقتوا العبارة، ولينا قاعدة دافية جنب دراعك. لكن كل ما ريح الميناء تعدي، انتوا الاتنين بتبصوا ورا ناحية الجسر المنهار.',
          linaFinalQuoteTarget: '«Sobrevivimos, papá... ¿por qué siento el abrigo tan pesado?»',
          linaFinalQuoteAr: '"إحنا نجينا يا بابا... بس ليه الجاكيت لسه تقيل أوي كده؟"',
          tone: 'bittersweet',
        },
        cold_water: {
          id: 'cold_water',
          code: 'C',
          titleTarget: 'Final C — Agua Fría',
          titleAr: 'النهاية C — مياه باردة',
          taglineTarget: 'Baja confianza · Pragmatismo implacable',
          taglineAr: 'ثقة مكسورة · النجاة بأي ثمن',
          epilogueTarget:
            'El ferry cruza la escollera a salvo. Conservaste los pases cortando todo lazo—pero frente a ti, Lina cierra su cuaderno y evita mirarte.',
          epilogueAr:
            'العبارة عدّت حاجز الأمواج بأمان. حافظت على التذاكر وقطعت كل حبل عطلك—لكن على الدكة اللي قدامك، لينا بتقفل كراستها وترفض ترفع عينها.',
          linaFinalQuoteTarget: '«Nos subiste al barco. ¿Valió la pena en quien te convertiste?»',
          linaFinalQuoteAr: '"إنت طلعتنا المركب. بس كان يستاهل الشخص اللي بقيت عليه؟"',
          tone: 'cold',
        },
        the_empty_ticket: {
          id: 'the_empty_ticket',
          code: 'D',
          titleTarget: 'Final D — El Billete Vacío',
          titleAr: 'النهاية D — التذكرة الفارغة',
          taglineTarget: 'Alerta máxima y 0 medicinas · Sacrificio irreversible',
          taglineAr: 'تأهب أقصى وصفر دواء · تضحية لا رجعة فيها',
          epilogueTarget:
            'Con las sirenas rugiendo y sin medicinas, la horda invade el muelle. Kareem cierra la cadena desde fuera, pone ambos pases en la mano de Lina y resiste solo.',
          epilogueAr:
            'مع صريخ الإنذار ونفاد الدواء، المصابين بيهجموا على الممشى. كريم بيقفل سلسلة الصعود من بره، يطبق إيده على التذكرتين جوا كف لينا، ويقف لوحده قدام البوابة والعبارة بتبعد في ضوء الفجر.',
          linaFinalQuoteTarget: '«¡Papá! ¡Suelta la reja—el barco zarpa! ¡Papá!»',
          linaFinalQuoteAr: '"بابا! سيب البوابة—المركب بيتحرك! يا بابا!"',
          tone: 'sacrifice',
        },
      },
    },
  },
};
