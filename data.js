// بيانات القصة، المناطق الثمانية، الحوارات، والأسئلة العلمية
const GAME_STAGES = [
  {
    id: 1,
    zoneName: "الممر المدرسي الباهت",
    theme: {
      bgTop: "#282438",
      bgBottom: "#3d3752",
      wallAccent: "#e6b8c9",
      floorColor: "#4a435e",
      trimColor: "#e8dca8",
      windowGlow: "#f4f1ea",
      propType: "lockers"
    },
    enemy: {
      name: "حارس الخطوات الست (خنفساء الظل العملاقة)",
      spriteKey: "beetle",
      isMonster: false,
      xRatio: 0.68
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "رأسي يؤلمني... هذا الممر يشبه مدرستي، لكن النوافذ تطل على فراغٍ ورديٍّ ساكن. ما هذا الشيء الضخم أمامي؟" },
      { speaker: "حارس الخطوات الست", text: "توقفي أيتها التائهة! لا يعبر هذا الباب إلا من يدرك جوهر تكويننا نحن الحشرات البالغة." }
    ],
    question: {
      prompt: "1. كم عدد أرجل الحشرة البالغة؟",
      type: "mcq",
      options: [
        { id: "a", text: "أ) أربع أرجل" },
        { id: "b", text: "ب) ست أرجل" },
        { id: "c", text: "ج) ثماني أرجل" }
      ],
      correctId: "b",
      explanation: "أحسنتِ! تمتلك الحشرة البالغة ست أرجل مفصلية (ثلاثة أزواج) متصلة بمنطقة الصدر."
    }
  },
  {
    id: 2,
    zoneName: "قاعة الساعات المعلقة",
    theme: {
      bgTop: "#222b38",
      bgBottom: "#364659",
      wallAccent: "#9dbcd4",
      floorColor: "#3f5063",
      trimColor: "#f4f1ea",
      windowGlow: "#9dbcd4",
      propType: "clocks"
    },
    enemy: {
      name: "سيدة الفصوص الثلاثة (دبور البلور العملاق)",
      spriteKey: "wasp",
      isMonster: false,
      xRatio: 0.67
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "كل بابٍ أعبره يكشف جزءًا من ذكرياتي... أذكر صوت معلم الأحياء وهو يشرح تقسيم أجسام المفصليات." },
      { speaker: "سيدة الفصوص الثلاثة", text: "انظري إلى درعي المقسّم بدقة! إن كنتِ تذكرين دروسكِ حقًا، فحددي المناطق الرئيسية التي يتكون منها جسدي." }
    ],
    question: {
      prompt: "2. ما المناطق الرئيسية الثلاث التي يتكون منها جسم الحشرة؟",
      type: "mcq",
      options: [
        { id: "a", text: "أ) الرأس، والصدر، والبطن" },
        { id: "b", text: "ب) الرأس، والذيل، والبطن" },
        { id: "c", text: "ج) الصدر، والبطن، والأجنحة" }
      ],
      correctId: "a",
      explanation: "إجابة دقيقة! ينقسم جسم الحشرة إلى ثلاث مناطق رئيسية: الرأس، والصدر، والبطن."
    }
  },
  {
    id: 3,
    zoneName: "الحديقة الزجاجية المهجورة",
    theme: {
      bgTop: "#2b2433",
      bgBottom: "#463a52",
      wallAccent: "#e8dca8",
      floorColor: "#4f445c",
      trimColor: "#e6b8c9",
      windowGlow: "#e8dca8",
      propType: "arches"
    },
    enemy: {
      name: "شبح الانسلاخ (فرس النبي الشاحب)",
      spriteKey: "mantis",
      isMonster: false,
      xRatio: 0.68
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "أشجار بيضاء بلا أوراق، وفوانيس تطفو في الهواء... هذا المخلوق يبدو وكأنه لم يكتمل نموه بعد." },
      { speaker: "شبح الانسلاخ", text: "في التحول غير الكامل، لا نمرّ بمرحلة السكون داخل شرنقة... هل تعرفين اسم الطور الذي يخرج من البيضة مباشرة؟" }
    ],
    question: {
      prompt: "3. ما الطور الذي يخرج من البيضة في التحول غير الكامل؟",
      type: "mcq",
      options: [
        { id: "a", text: "أ) العذراء" },
        { id: "b", text: "ب) الحورية" },
        { id: "c", text: "ج) اليرقة" }
      ],
      correctId: "b",
      explanation: "صحيح! في التحول غير الكامل تفقس البيضة لتخرج منها «الحورية» التي تشبه الحشرة البالغة لكنها أصغر حجمًا وتفتقر للأجنحة المكتملة."
    }
  },
  {
    id: 4,
    zoneName: "مختبر المرايا المقلوبة",
    theme: {
      bgTop: "#2e1f2d",
      bgBottom: "#4a3047",
      wallAccent: "#ff9ebb",
      floorColor: "#422b40",
      trimColor: "#9dbcd4",
      windowGlow: "#e6b8c9",
      propType: "mirrors"
    },
    enemy: {
      name: "نسّاج الأوهام الثمانية (وحش العنكبيات الغامض)",
      spriteKey: "arachnid_monster",
      isMonster: true,
      xRatio: 0.67
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "مهلًا... هذا الكائن ليس حشرة! ملامحه غريبة وخيالية، وأرجله أكثر عددًا، ولا أرى أي قرون استشعار على رأسه." },
      { speaker: "نسّاج الأوهام الثمانية", text: "أحسنتِ الملاحظة! أنا أنتمي إلى أشباه الحشرات... إلى العنكبيات! أثبتي أنكِ تميزين بيني وبين الحشرات لتعبرين." }
    ],
    question: {
      prompt: "4. بماذا تتميز العنكبيات عن الحشرات؟",
      type: "mcq",
      options: [
        { id: "a", text: "أ) لها قرون استشعار طويلة" },
        { id: "b", text: "ب) لها ثماني أرجل ولا تملك قرون استشعار" },
        { id: "c", text: "ج) جسمها مقسم إلى ثلاث مناطق واضحة" }
      ],
      correctId: "b",
      explanation: "ممتاز! العنكبيات تمتلك ثماني أرجل ولا تملك قرون استشعار، وجسمها مكون من منطقتين (الرأسصدر والبطن)."
    }
  },
  {
    id: 5,
    zoneName: "رواق الأصداء الصامتة",
    theme: {
      bgTop: "#232933",
      bgBottom: "#384252",
      wallAccent: "#e8dca8",
      floorColor: "#454e5e",
      trimColor: "#e6b8c9",
      windowGlow: "#f4f1ea",
      propType: "pillars"
    },
    enemy: {
      name: "مستشعر الذبذبات (عثّة الليل الفضية)",
      spriteKey: "moth",
      isMonster: false,
      xRatio: 0.68
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "الهواء هنا يهتز مع كل خطوة أخطوها... وهذه العثّة العملاقة تحرك قرني استشعارها الريشيين نحو كل همسة." },
      { speaker: "مستشعر الذبذبات", text: "ألتقط أدق الروائح والاهتزازات في هذا الفراغ عبر قرون الاستشعار... فهل عبارتي صحيحة أم خاطئة؟" }
    ],
    question: {
      prompt: "5. تستعمل الحشرات قرون الاستشعار للإحساس بالروائح والاهتزازات.",
      type: "tf",
      options: [
        { id: "true", text: "صح" },
        { id: "false", text: "خطأ" }
      ],
      correctId: "true",
      explanation: "صح! قرون الاستشعار أعضاء حسية أساسية تستخدمها الحشرات للشم والإحساس بالاهتزازات."
    }
  },
  {
    id: 6,
    zoneName: "قاعة العدسات المتكسرة",
    theme: {
      bgTop: "#262338",
      bgBottom: "#3d3859",
      wallAccent: "#9dbcd4",
      floorColor: "#474263",
      trimColor: "#e8dca8",
      windowGlow: "#9dbcd4",
      propType: "eyes"
    },
    enemy: {
      name: "حارس الألف عدسة (اليعسوب الطيفي)",
      spriteKey: "dragonfly",
      isMonster: false,
      xRatio: 0.67
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "عيناه الضخمتان تعكسان صورتي عشرات المرات في آنٍ واحد! يبدو أنه يرى كل حركة أقوم بها." },
      { speaker: "حارس الألف عدسة", text: "يُقال إن العيون المركبة في الحشرات تميز الضوء والظلام فقط دون تكوين صور... ما حكمكِ على هذا الادعاء؟" }
    ],
    question: {
      prompt: "6. العيون المركبة في الحشرات تميز الضوء والظلام فقط دون تكوين صور.",
      type: "tf",
      options: [
        { id: "true", text: "صح" },
        { id: "false", text: "خطأ" }
      ],
      correctId: "false",
      explanation: "العيون البسيطة هي التي تميز الضوء والظلام؛ أما المركبة فتكوّن صورًا وتلتقط الحركة."
    }
  },
  {
    id: 7,
    zoneName: "درج الشرانق المضيئة",
    theme: {
      bgTop: "#2c2530",
      bgBottom: "#473c4d",
      wallAccent: "#e6b8c9",
      floorColor: "#524659",
      trimColor: "#f4f1ea",
      windowGlow: "#e6b8c9",
      propType: "cocoons"
    },
    enemy: {
      name: "فراشة الذاكرة العائدة (فراشة الفجر الشاحبة)",
      spriteKey: "butterfly",
      isMonster: false,
      xRatio: 0.68
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "أقترب من النهاية... أستطيع تذكر اسمي ومختبر المدرسة! بقي القليل لأستعيد كل شيء." },
      { speaker: "فراشة الذاكرة العائدة", text: "رحلتي مرت بأربع محطات كاملة: بيضة ← يرقة ← عذراء ← حشرة كاملة. هل هذا هو الترتيب الصحيح للتحول الكامل؟" }
    ],
    question: {
      prompt: "7. ترتيب مراحل التحول الكامل هو: بيضة ← يرقة ← عذراء ← حشرة كاملة.",
      type: "tf",
      options: [
        { id: "true", text: "صح" },
        { id: "false", text: "خطأ" }
      ],
      correctId: "true",
      explanation: "صح! يمر التحول الكامل بأربع مراحل متتابعة: البيضة، فاليرقة، فالعذراء، ثم الحشرة الكاملة."
    }
  },
  {
    id: 8,
    zoneName: "بوابة الحقيقة الأخيرة",
    theme: {
      bgTop: "#292736",
      bgBottom: "#434057",
      wallAccent: "#e8dca8",
      floorColor: "#4e4b63",
      trimColor: "#9dbcd4",
      windowGlow: "#f4f1ea",
      propType: "final_gate"
    },
    enemy: {
      name: "عملاق القفزات الأخيرة (الجرادة الأسطورية)",
      spriteKey: "grasshopper",
      isMonster: false,
      xRatio: 0.67
    },
    doorXRatio: 0.91,
    introDialogue: [
      { speaker: "الطالبة (أنتِ)", text: "هذا هو الباب الأخير! خلفه يكمن سر دخولي هذا العالم... وهذا الجراد العملاق يستعد للقفز بقوة هائلة." },
      { speaker: "عملاق القفزات الأخيرة", text: "ساقاي الخلفيتان الطويلتان القويتان تمنحانني اندفاعًا لا مثيل له. هل أرجل القفز الخلفية في الجراد مثال على تحور الأرجل لمساعدتها على القفز؟" }
    ],
    question: {
      prompt: "8. أرجل القفز الخلفية في الجراد مثال على تحور الأرجل لمساعدتها على القفز.",
      type: "tf",
      options: [
        { id: "true", text: "صح" },
        { id: "false", text: "خطأ" }
      ],
      correctId: "true",
      explanation: "صح! تحوّرت الأرجل الخلفية في الجراد لتصبح طويلة وعضلية تساعدها على القفز لمسافات بعيدة."
    }
  }
];
