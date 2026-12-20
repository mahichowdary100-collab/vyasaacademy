/* ============================================================
   Vyasa Guru - Knowledge Base
   ------------------------------------------------------------
   Single source of truth for the chatbot's deterministic
   answers. UMD module: works in the browser (window.VyasaChatbotKB)
   and in Node (module.exports) so the frontend fallback and the
   server-side API share the same verified content.

   Every fact below is taken from the Vyasa Academy website
   (index.html, study-data.json, indexable-urls.txt). Nothing is
   invented. Fee, results, ratings, reviews and guarantees are
   intentionally NOT present and resolve to a contact prompt.
   ============================================================ */
(function (root, factory) {
  if (typeof module === "object" && module.exports) {
    module.exports = factory(require("../cbse-study-material/class-8/curriculum-index.js"));
  } else {
    root.VyasaChatbotKB = factory(root.VyasaClass8Curriculum);
  }
}(typeof self !== "undefined" ? self : this, function (class8) {
  "use strict";

  /* ---------- Verified academy facts ---------- */
  var FACTS = {
    name: "Vyasa Academy",
    tagline: "Learn \u2022 Understand \u2022 Excel",
    founded: "2020",
    location: "53/2D, Vyasa Academy, Raghavendra Layout, Hulimavu, Bangalore - 560076",
    phone: "+91 94949 01006",
    whatsappLink: "https://wa.me/919494901006",
    email: "vyasacareeracademy@gmail.com",
    hours: "Monday - Saturday, 4:00 PM - 9:00 PM",
    classes: "Class 6 to Class 12 (VI - XII)",
    boards: "CBSE and ICSE (also PU, KCET and Olympiad coaching)",
    subjects: "Mathematics, Physics, Chemistry, Biology and Science",
    streams: "Science, Commerce and Humanities",
    areasServed: ["Hulimavu", "Bilekahalli", "MICO Layout", "JP Nagar", "Arekere", "Bannerghatta Road", "Bangalore"],
    facultyShort: "Mahendra Babu Chennupati (Founder, Mathematics, 10+ years), Venu Chennupati (Co-Founder, JEE Mathematics), and a dedicated Chemistry, Biology, Physics and Mathematics faculty."
  };

  var CLASS10_MATHS = {
    slug: "class-10",
    subject: "mathematics",
    chapters: [
      { slug: "real-numbers", label: "Real Numbers" },
      { slug: "polynomials", label: "Polynomials" },
      { slug: "pair-of-linear-equations-in-two-variables", label: "Pair of Linear Equations in Two Variables" },
      { slug: "quadratic-equations", label: "Quadratic Equations" },
      { slug: "arithmetic-progressions", label: "Arithmetic Progressions" },
      { slug: "triangles", label: "Triangles" },
      { slug: "coordinate-geometry", label: "Coordinate Geometry" },
      { slug: "introduction-to-trigonometry", label: "Introduction to Trigonometry" },
      { slug: "some-applications-of-trigonometry", label: "Some Applications of Trigonometry" },
      { slug: "circles", label: "Circles" },
      { slug: "areas-related-to-circles", label: "Areas Related to Circles" },
      { slug: "surface-areas-and-volumes", label: "Surface Areas and Volumes" },
      { slug: "statistics", label: "Statistics" },
      { slug: "probability", label: "Probability" }
    ]
  };

  var CLASS10_SCIENCE = {
    slug: "class-10",
    subject: "science",
    chapters: [
      { slug: "chemical-reactions-and-equations", label: "Chemical Reactions and Equations" },
      { slug: "acids-bases-and-salts", label: "Acids, Bases and Salts" },
      { slug: "metals-and-non-metals", label: "Metals and Non-metals" },
      { slug: "carbon-and-its-compounds", label: "Carbon and its Compounds" },
      { slug: "life-processes", label: "Life Processes" },
      { slug: "control-and-coordination", label: "Control and Coordination" },
      { slug: "how-do-organisms-reproduce", label: "How do Organisms Reproduce?" },
      { slug: "heredity", label: "Heredity" },
      { slug: "light-reflection-and-refraction", label: "Light - Reflection and Refraction" },
      { slug: "the-human-eye-and-the-colourful-world", label: "The Human Eye and the Colourful World" },
      { slug: "electricity", label: "Electricity" },
      { slug: "magnetic-effects-of-electric-current", label: "Magnetic Effects of Electric Current" },
      { slug: "our-environment", label: "Our Environment" }
    ]
  };

  /* ---------- Available (real-content) resources per Class 10 chapter.
     Derived from indexable-urls.txt - do not add an entry unless the
     built page is truly indexable content. ---------- */
  var AVAILABLE = {
    "real-numbers": ["notes", "practice-paper", "quiz", "test"],
    "polynomials": ["notes", "practice-paper", "quiz", "test"],
    "pair-of-linear-equations-in-two-variables": ["notes", "practice-paper", "quiz", "test"],
    "quadratic-equations": ["notes", "practice-paper", "quiz", "test"],
    "arithmetic-progressions": ["notes", "quiz"],
    "triangles": ["notes", "quiz", "test"],
    "coordinate-geometry": ["notes", "quiz"],
    "introduction-to-trigonometry": ["notes", "quiz"],
    "some-applications-of-trigonometry": ["quiz"]
  };

  var AVAILABLE_SCIENCE = {
    "chemical-reactions-and-equations": ["notes"],
    "acids-bases-and-salts": ["notes"],
    "metals-and-non-metals": ["notes"],
    "carbon-and-its-compounds": ["notes"],
    "life-processes": ["notes"],
    "control-and-coordination": ["notes"],
    "how-do-organisms-reproduce": ["notes"],
    "heredity": ["notes"],
    "light-reflection-and-refraction": ["notes"],
    "the-human-eye-and-the-colourful-world": ["notes"],
    "electricity": ["notes"],
    "magnetic-effects-of-electric-current": ["notes"],
    "our-environment": ["notes"]
  };

  var RESOURCE_LABELS = {
    "notes": "Notes",
    "practice-paper": "Practice Paper",
    "quiz": "Quiz",
    "test": "Chapter Test"
  };

  var LINK = {
    home: "https://www.vyasaacademy.in/",
    sm: "https://www.vyasaacademy.in/cbse-study-material/",
    maths: "https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/",
    science: "https://www.vyasaacademy.in/cbse-study-material/class-10/science/",
    blogMaths: "https://www.vyasaacademy.in/blog/mathematics/",
    blogScience: "https://www.vyasaacademy.in/blog/science/"
  };

  function chapterLink(class10, chapterSlug) {
    return "https://www.vyasaacademy.in/cbse-study-material/class-10/" + class10.subject + "/" + chapterSlug + "/";
  }
  function chapterResourceLink(class10, chapterSlug, resSlug) {
    return chapterLink(class10, chapterSlug) + resSlug + "/";
  }

  function chapterSearchMap(mathsChapters, scienceChapters) {
    var map = {};
    for (var i = 0; i < mathsChapters.length; i++) {
      var c = mathsChapters[i];
      map[c.slug] = { slug: c.slug, label: c.label, subject: "maths", class10: CLASS10_MATHS };
    }
    for (var j = 0; j < scienceChapters.length; j++) {
      var s = scienceChapters[j];
      map[s.slug] = { slug: s.slug, label: s.label, subject: "science", class10: CLASS10_SCIENCE };
    }
    return map;
  }
  var CHAPTER_INDEX = chapterSearchMap(CLASS10_MATHS.chapters, CLASS10_SCIENCE.chapters);

  /* ---------- URL fragment for a found chapter ---------- */
  function findChapter(q) {
    var keys = Object.keys(CHAPTER_INDEX);
    for (var i = 0; i < keys.length; i++) {
      var slug = keys[i];
      var info = CHAPTER_INDEX[slug];
      var label = info.label.toLowerCase();
      var cooked = label.replace(/[^a-z0-9]+/g, " ");
      var spacing = label.split(" ").join(" ");
      if (q.indexOf(label) !== -1 || (label.length > 8 && q.indexOf(spacing) !== -1) || q.indexOf(cooked) !== -1) {
        return { info: info };
      }
      var words = label.split(" ");
      if (words.length > 1 && q.indexOf(words.join(" ")) !== -1) return { info: info };
    }
    return null;
  }

  function resourceSentence(class10, chapterSlug, availableMap) {
    var avail = availableMap[chapterSlug] || [];
    if (!avail.length) {
      return "Study resources are being added for this chapter. You can still visit the chapter page: " + chapterLink(class10, chapterSlug);
    }
    var parts = [];
    for (var i = 0; i < avail.length; i++) {
      parts.push(RESOURCE_LABELS[avail[i]] + " (" + chapterResourceLink(class10, chapterSlug, avail[i]) + ")");
    }
    return "Available now: " + parts.join(", ") + ". You can also open the chapter page: " + chapterLink(class10, chapterSlug);
  }

  /* ---------- Academic explainers (Class 10 level) ---------- */
  var TOPICS = {
    ap: {
      title: "Arithmetic Progressions (AP)",
      summary: "An arithmetic progression is a sequence in which the difference between any two consecutive terms is constant. That fixed difference is called the common difference (d). The nth term is a + (n - 1)d and the sum of the first n terms is n/2 [2a + (n - 1)d], where a is the first term.",
      example: "Example: 2, 5, 8, 11, 14 is an AP with first term 2 and common difference 3. The 10th term = 2 + (10 - 1) x 3 = 29. Try writing the first 6 terms of an AP with a = 5 and d = 4, then check the chapter notes.",
      link: "https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/arithmetic-progressions/",
      suggest: "You can practise this in the Arithmetic Progressions study material (notes and quiz): https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/arithmetic-progressions/"
    },
    quadratic: {
      title: "Quadratic Equations",
      summary: "A quadratic equation is of the form ax2 + bx + c = 0 where a, b and c are real numbers and a is not 0. You can solve it by factorisation or with the quadratic formula: x = [-b +- sqrt(b2 - 4ac)] / 2a. The expression b2 - 4ac is the discriminant: if it is positive there are two distinct real roots, if zero the roots are equal, and if negative there are no real roots.",
      example: "Example: solve x2 - 5x + 6 = 0. It factorises as (x - 2)(x - 3) = 0, so x = 2 or x = 3. Check by substituting each value back into the equation.",
      link: "https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/quadratic-equations/",
      suggest: "Practise more with the Quadratic Equations resources on the site: https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/quadratic-equations/"
    },
    distance: {
      title: "Distance Formula",
      summary: "The distance between two points A(x1, y1) and B(x2, y2) is given by sqrt((x2 - x1)2 + (y2 - y1)2). It comes straight from the Pythagoras theorem applied to the right triangle formed by the points in the coordinate plane.",
      example: "Example: distance between A(1, 2) and B(4, 6) = sqrt((4 - 1)2 + (6 - 2)2) = sqrt(9 + 16) = 5 units.",
      link: "https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/coordinate-geometry/",
      suggest: "This is part of Coordinate Geometry. Notes and a quiz are available here: https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/coordinate-geometry/"
    },
    elevation: {
      title: "Angle of Elevation and Depression",
      summary: "When you look up at an object, the angle between the horizontal line of sight and the line to the object is the angle of elevation. When you look down, it is the angle of depression. These are used with trigonometric ratios, most often tan = opposite/adjacent, to find heights and horizontal distances.",
      example: "Example: if the angle of elevation of a tower is 45 degrees when viewed from a point 20 m away, then tan 45 degrees = height / 20, so height = 20 m.",
      link: "https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/some-applications-of-trigonometry/",
      suggest: "This is the core of Some Applications of Trigonometry. There is a quiz with verified CBSE questions here: https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/some-applications-of-trigonometry/quiz/"
    }
  };

  var FOLLOW_UP_PATTERNS = [
    /example/, /give me an example/, /show me an example/, /more detail/, /tell me more/, /explain further/, /elaborate/, /can you elaborate/, /what about it/, /could you explain/, /explain more/
  ];

  /* ---------- Intent list (checked in order) ---------- */
  var INTENTS = [
    {
      id: "greet",
      keywords: [/^hi\b/, /^hello\b/, /^hey\b/, /greetings/, /^namaste/, /good morning/, /good afternoon/, /good evening/],
      make: function () {
        return {
          text: "Hello! I am Vyasa Guru. Ask me about our classes (VI - XII), subjects (Mathematics, Physics, Chemistry, Biology and Science), admissions, contact details, or the free CBSE study material on our website. How can I help?",
          topic: null
        };
      }
    },
    {
      id: "classes",
      keywords: [/what classes/, /which classes/, /classes do you offer/, /classes offered/, /what classes do you teach/, /grades do you teach/, /standards do you teach/, /do you teach class/, /which standards/, /which grades/, /what standards/, /what grades/, /classes (6|vi|six).*(12|xii|twelve)/, /6 to 12/, /vi to xii/],
      make: function () {
        return {
          text: "Vyasa Academy offers tuition for Classes 6 to 12 (VI - XII) for CBSE and ICSE. Courses are split into Foundation (VI - VIII), Board Preparation (IX - X) and Advanced (XI - XII) batches, and we also provide KCET and Olympiad coaching. Tree-structured CBSE study material (notes, practice papers, quizzes and chapter tests) is free on our website for Classes 6 to 12: https://www.vyasaacademy.in/cbse-study-material/",
          topic: null
        };
      }
    },
    {
      id: "subjects",
      keywords: [/what subjects/, /which subjects/, /subjects do you teach/, /subjects offered/, /subjects you cover/, /what do you teach/, /do you teach maths/, /physics|chemistry|biology/, /do you teach science/],
      make: function () {
        return {
          text: "We teach Mathematics, Physics, Chemistry, Biology and Science for CBSE and ICSE students from Class 6 to Class 12, with KCET and Olympiad coaching. The website also offers chapter-wise CBSE study material for Mathematics and Science: https://www.vyasaacademy.in/cbse-study-material/",
          topic: null
        };
      }
    },
    {
      id: "join",
      keywords: [/how (do|can) i join/, /how (do|can) i (enroll|enrol|take) admission/, /admission/, /enroll/, /enrol/, /admissions process/, /how to join/, /how to take admission/, /how can my (child|son|daughter) join/, /apply/],
      make: function () {
        return {
          text: "Here is how admission works at Vyasa Academy: 1) Enquiry and registration - call us or fill the enquiry form and we will schedule a visit. 2) Assessment - a brief diagnostic assessment to understand the student's strengths. 3) Batch allocation - we assign the right batch and faculty based on class, curriculum and assessment. 4) Enrolment - complete the formalities and join. Seats are limited per batch. For the next step, contact us at +91 94949 01006 or +91 94949 01006 on WhatsApp: https://wa.me/919494901006",
          topic: null
        };
      }
    },
    {
      id: "location",
      keywords: [/located/, /location/, /address/, /nearest/, /where (is|are) (the )?(academy|school|you|your)/, /where (do|can) i (reach|come|visit)/, /your place/, /near me/],
      make: function () {
        return {
          text: "Vyasa Academy is at: 53/2D, Vyasa Academy, Raghavendra Layout, Hulimavu, Bangalore - 560076. We serve Hulimavu, Bilekahalli, MICO Layout, JP Nagar, Arekere, Bannerghatta Road and surrounding Bangalore areas. You can see the map on our homepage: https://www.vyasaacademy.in/#contact",
          topic: null
        };
      }
    },
    {
      id: "contact",
      keywords: [/contact/, /phone/, /whatsapp/, /phone number/, /contact number/, /call/, /reach (you|the academy|them)/, /email/, /mail/, /get in touch/, /talk to/],
      make: function () {
        return {
          text: "You can reach Vyasa Academy at: Phone / WhatsApp: +91 94949 01006 (https://wa.me/919494901006), Email: vyasacareeracademy@gmail.com. We are open Monday - Saturday, 4:00 PM - 9:00 PM.",
          topic: null
        };
      }
    },
    {
      id: "hours",
      keywords: [/timing/, /hours/, /when are you open/, /what time/, /opening time/, /closing time/, /open on sunday/, /working days/, /weekend/],
      make: function () {
        return {
          text: "Vyasa Academy is open Monday - Saturday, 4:00 PM - 9:00 PM. We are closed on Sundays.",
          topic: null
        };
      }
    },
    {
      id: "faculty",
      keywords: [/faculty/, /teachers/, /who teaches/, /mentors/, /trainers/, /founder/, /co-founder/],
      make: function () {
        return {
          text: "Vyasa Academy's faculty includes: Mahendra Babu Chennupati (Founder - Mathematics, CBSE, ICSE, KCET and Olympiads, 10+ years), Venu Chennupati (Co-Founder - JEE Mathematics, KCET, CBSE and ICSE, 9 years), Rashmi (Chemistry, M.Sc, B.Ed, 7 years), Nishi Srivastava (Biology, 15 years), Ramya (Physics, 8 years), Bharathi (Mathematics, 12 years) and Poojitha (Mathematics, 2 years).",
          topic: null
        };
      }
    },
    {
      id: "fee",
      keywords: [/fee/, /fees/, /cost/, /price/, /charge/, /what is the fee/, /pricing/],
      make: function () {
        return {
          text: "I don't have that information yet. Please contact Vyasa Academy directly at +91 94949 01006 or vyasacareeracademy@gmail.com for the current fee details.",
          topic: null
        };
      }
    },
    {
      id: "results",
      keywords: [/result/, /results/, /topper/, /rating/, /ratings/, /review/, /reviews/, /success rate/, /percentage/, /rank/, /award/, /placement/, /guarantee/, /cracked/, /scored 9/, /scored 10/],
      make: function () {
        return {
          text: "I don't have verified information about individual results, ratings or reviews to share. Please contact Vyasa Academy directly at +91 94949 01006 if you would like to speak with us.",
          topic: null
        };
      }
    },
    {
      id: "kcet",
      keywords: [/kcet/, /olympiad/, /jee/, /competitive exam/],
      make: function () {
        return {
          text: "Yes - Vyasa Academy provides KCET and Olympiad coaching alongside regular CBSE and ICSE tuition for Classes 6 to 12. JEE Mathematics coaching is also available. For details and batch timing, contact +91 94949 01006.",
          topic: null
        };
      }
    },
    {
      id: "icse",
      keywords: [/icse/],
      make: function () {
        return {
          text: "Vyasa Academy offers tuition for both CBSE and ICSE students. The free study material on our website is currently built for CBSE (NCERT) classes 6 to 12. For ICSE-specific help, contact +91 94949 01006.",
          topic: null
        };
      }
    },
    {
      id: "ap",
      keywords: [/arithmetic progress/, /\bap\b/, /what is ap/, /common difference/],
      make: function (state) {
        var t = TOPICS.ap;
        state.topic = "ap";
        return { text: t.summary + " " + t.suggest, topic: "ap" };
      }
    },
    {
      id: "quadratic",
      keywords: [/quadratic/, /find the roots/, /discriminant/],
      make: function (state) {
        var t = TOPICS.quadratic;
        state.topic = "quadratic";
        return { text: t.summary + " " + t.suggest, topic: "quadratic" };
      }
    },
    {
      id: "coordinate",
      keywords: [/distance formula/, /distance between/, /coordinates/, /section formula/, /midpoint/],
      make: function (state) {
        var t = TOPICS.distance;
        state.topic = "distance";
        return { text: t.summary + " " + t.suggest, topic: "distance" };
      }
    },
    {
      id: "elevation",
      keywords: [/angle of elevation/, /angle of depression/, /height of (a |the )?(tower|building|tree|pole)/, /line of sight/],
      make: function (state) {
        var t = TOPICS.elevation;
        state.topic = "elevation";
        return { text: t.summary + " " + t.suggest, topic: "elevation" };
      }
    },
    {
      id: "chapter_find",
      keywords: [],
      find: findChapter,
      make: function (state, q, found) {
        var cls = found.info.class10;
        var slug = found.info.slug;
        var isMaths = found.info.subject === "maths";
        var avail = isMaths ? AVAILABLE[slug] : AVAILABLE_SCIENCE[slug];
        var chapterName = found.info.label;
        var sentence;
        if (avail && avail.indexOf("notes") !== -1) {
          sentence = "Yes - the " + chapterName + " chapter notes are available here: " + chapterResourceLink(cls, slug, "notes");
        } else if (avail && avail.length) {
          sentence = "The " + chapterName + " chapter has resources on our site. " + resourceSentence(cls, slug, isMaths ? AVAILABLE : AVAILABLE_SCIENCE);
        } else {
          sentence = "Study material for " + chapterName + " is being added and is not available yet. You can check the chapter page: " + chapterLink(cls, slug);
        }
        if (isMaths && avail && avail.indexOf("quiz") !== -1) {
          sentence += " There is also a quiz: " + chapterResourceLink(cls, slug, "quiz");
        }
        return { text: sentence + ". Would you like to explore the Class 10 " + (isMaths ? "Mathematics" : "Science") + " hub instead? " + (isMaths ? "https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/" : "https://www.vyasaacademy.in/cbse-study-material/class-10/science/"), topic: null };
      }
    },
    {
      id: "sm_general",
      keywords: [/study material/, /study-material/, /sm\b/, /practice paper/, /practice papers/, /quiz\b/, /chapter test/, /notes\b/, /free (material|resources|study)/, /downloads/, /download/],
      make: function () {
        return {
          text: "We have free chapter-wise CBSE study material for Classes 6 to 12 (Mathematics and Science) - each chapter can have Notes, a Practice Paper, a Quiz and a Chapter Test. Start here: https://www.vyasaacademy.in/cbse-study-material/ For Class 10: Mathematics at https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/ and Science at https://www.vyasaacademy.in/cbse-study-material/class-10/science/",
          topic: null
        };
      }
    },
    {
      id: "ch10_maths",
      keywords: [/class 10 maths chapter/, /class 10 (math|mathematics) chapter/, /maths chapters/, /mathematics chapters/, /chapters.*class 10/, /what chapters/, /list.*chapters/, /all (the )?chapters/, /which chapters/],
      make: function () {
        var list = [];
        for (var i = 0; i < CLASS10_MATHS.chapters.length; i++) {
          list.push((i + 1) + ". " + CLASS10_MATHS.chapters[i].label);
        }
        return {
          text: "Class 10 Mathematics has 14 chapters on our site: " + list.join("; ") + ". Explore them all with notes, quizzes, practice papers and tests here: https://www.vyasaacademy.in/cbse-study-material/class-10/mathematics/",
          topic: null
        };
      }
    },
    {
      id: "ch10_science",
      keywords: [/class 10 science/, /science chapter/, /science notes/, /science material/, /science quiz/, /science study/, /electricity/, /magnetic effects/, /heredity/, /life processes/, /chemical reactions/],
      make: function () {
        return {
          text: "Yes. We have Class 10 Science study material with notes for all 13 chapters (Chemical Reactions and Equations, Acids Bases and Salts, Metals and Non-metals, Carbon and its Compounds, Life Processes, Control and Coordination, How do Organisms Reproduce?, Heredity, Light - Reflection and Refraction, The Human Eye and the Colourful World, Electricity, Magnetic Effects of Electric Current, Our Environment). Start here: https://www.vyasaacademy.in/cbse-study-material/class-10/science/",
          topic: null
        };
      }
    },
    {
      id: "chapters_other",
      keywords: [/chapters available/, /material.*class (6|7|8|9|11|12)/, /class 11/, /class 12/, /class 9/, /class 8/, /class 7/, /class 6/],
      make: function (state, q) {
        var m = q.match(/class\s*(\d{1,2})/);
        var num = m ? m[1] : null;
        var clsList = ["6", "7", "8", "9", "11", "12"];
        if (num && clsList.indexOf(num) !== -1) {
          return {
            text: "CBSE study material for Class " + num + " (Mathematics and Science) is available on our website, and new chapters are being added regularly. Open it here: https://www.vyasaacademy.in/cbse-study-material/class-" + num + "/",
            topic: null
          };
        }
        return {
          text: "We publish CBSE study material for Classes 6 to 12, with chapter-level content being added regularly. Pick your class here: https://www.vyasaacademy.in/cbse-study-material/",
          topic: null
        };
      }
    },
    {
      id: "sm_general",
      keywords: [/blog/, /article/, /exam tip/, /study tip/, /how to prepare/, /board exam/, /preparation (guide|strategy|tips)/],
      make: function () {
        return {
          text: "The Vyasa Academy blog has practical guides for students - board exam preparation, study techniques and subject-specific strategy. Browse it here: https://www.vyasaacademy.in/blog/ (Mathematics guides: https://www.vyasaacademy.in/blog/mathematics/ and Science guides: https://www.vyasaacademy.in/blog/science/)",
          topic: null
        };
      }
    },
    {
      id: "help",
      keywords: [/help/, /what can you do/, /who are you/, /what are you/, /about you/, /how do you work/, /assistant/],
      make: function () {
        return {
          text: "I am Vyasa Guru. I can answer questions about our classes, subjects, admissions, contact details, and point you to the right CBSE study material - notes, practice papers, quizzes and chapter tests. You can also ask me to explain a Class 10 topic like arithmetic progressions, quadratic equations, the distance formula, or angle of elevation.",
          topic: null
        };
      }
    }
  ];

  function isFollowUp(q, state) {
    if (!state || !state.topic) return false;
    for (var i = 0; i < FOLLOW_UP_PATTERNS.length; i++) {
      if (FOLLOW_UP_PATTERNS[i].test(q)) return true;
    }
    return q.indexOf("example") !== -1 || q.indexOf("more") !== -1;
  }

  function class8Answer(query) {
    if (!class8 || !/\b(?:class|grade)\s*(?:8|viii)\b/i.test(query)) return null;
    var dataRoute = "https://www.vyasaacademy.in/cbse-study-material/class-8/mathematics/tales-by-dots-and-lines/";
    var concernsScience = /\b(?:science|curiosity)\b/.test(query);
    if (!concernsScience) {
      var dataTopics = [
        [/\b(?:game of hex|hex game)\b/, "game/#hex", "In Hex, take turns filling empty cells. A player wins by connecting their assigned opposite edges with edge-neighbouring pieces."],
        [/\bspreadsheet(?: formulas?)?\b/, "activities/#spreadsheet", "A worksheet cell uses a column letter and row number. For example, =AVERAGE(B2:B6) averages the numeric values from B2 through B6, skipping blanks."],
        [/\b(?:mean as a balance point|balance point)\b/, "activities/#balance", "The mean balances the sums of distances on either side. Add the signed distances from the mean and the total is zero."],
        [/\b(?:arithmetic mean|fair shar(?:e|ing))\b/, "notes/#fair", "Add every observation and divide by the count. This gives the equal share you would obtain if the total were redistributed."],
        [/\bmedian\b/, "notes/#odd", "Sort the data. Take the middle value for an odd count; take the average of the two middle values for an even count."],
        [/\bfrequency tables?\b/, "notes/#weighted", "Multiply each value by its frequency, add the products and divide by the total frequency. Use cumulative counts to locate median ranks."],
        [/\b(?:graph scales?|misleading graphs?)\b/, "activities/#scale", "Changes in the plotted scale affect apparent steepness. Read the tick values and compare differences from the data."],
        [/\b(?:line graphs?|data interpretation)\b/, "notes/#plot", "Align dates, read the axis units and compare recorded points. Use a gap where a reading was not taken."]
      ];
      var dataTopic = dataTopics.find(function (entry) { return entry[0].test(query); });
      if (dataTopic) return {text:dataTopic[2] + " " + dataRoute + dataTopic[1], topic:null, source:"knowledge"};
    }
    if (!/\b(?:maths|mathematics|ganita)\b/.test(query)) {
      var inquiryTopics = [
        [/\bpuri (?:experiment|investigation|puffing)\b/, "activities/#puri", "The virtual puri activity compares recorded outcomes and modelled conditions. Its data illustrate scientific inquiry."],
        [/\b(?:fair test(?:ing)?|variables?)\b/, "activities/#fair-test", "A fair comparison changes the chosen factor and keeps other relevant conditions the same."],
        [/\b(?:scientific instruments?|measurement units?)\b/, "activities/#instruments", "Choose an instrument that measures the intended quantity, then read and record its unit."],
        [/\b(?:hypothes[ie]s|predictions?)\b/, "notes/#hypothesis", "A hypothesis is a testable possible explanation. A prediction describes an expected observation."],
        [/\b(?:scientific curiosity|scientific investigations?|observation and inference|evidence.based conclusion|scientific uncertainty)\b/, "notes/", "Begin with an observation, ask a focused question and compare evidence before drawing a limited conclusion."]
      ];
      var inquiry = inquiryTopics.find(function (entry) { return entry[0].test(query); });
      if (inquiry) {
        var scienceInquiryRoute = "https://www.vyasaacademy.in/cbse-study-material/class-8/science/exploring-the-investigative-world-of-science/";
        return {text:inquiry[2] + " " + scienceInquiryRoute + inquiry[1],topic:null,source:"knowledge"};
      }
    }
    if (!/\b(?:maths|mathematics|ganita)\b/.test(query)) {
      var microTopics = [
        [/\b(?:microscope|microscopy|magnification)\b/, "activities/#microscope", "For a compound microscope, multiply the eyepiece by the objective to get total magnification. Resolution is the ability to tell nearby details apart."],
        [/\b(?:plant cell|animal cell|cheek cells|onion cells)\b/, "notes/#compare", "Both typical plant and animal cells have a membrane, cytoplasm and nucleus. Green plant cells can also have chloroplasts and have a supporting cell wall."],
        [/\b(?:nucleoid|bacterial cells?)\b/, "activities/#bacterial", "A bacterial nucleoid contains DNA without a membrane-bound nucleus."],
        [/\b(?:rhizobium|nitrogen fixation)\b/, "notes/#nodules", "Rhizobium can associate with legume roots, and nitrogen fixation can help supply biologically usable nitrogen."],
        [/\b(?:microalgae|spirogyra|paramecium|amoeba)\b/, "activities/#pond", "Use a prepared field and compare recorded structures before identifying an organism."],
        [/\b(?:curd formation|fermentation|yeast)\b/, "activities/#food", "Yeast can release carbon dioxide as it uses sugars. In curd, lactic acid bacteria acidify milk, which changes its proteins."]
      ];
      var micro = microTopics.find(function (entry) { return entry[0].test(query); });
      if (micro) return {text:micro[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/the-invisible-living-world/"+micro[1],topic:null,source:"knowledge"};
    }
    if (/\b(?:diagnose me|my symptoms|what medicine should i take|prescribe|do i have (?:dengue|malaria|flu|diabetes)|what dose)\b/.test(query)) {
      return {text:"Vyasa Guru can explain Class 8 science, but cannot diagnose or prescribe. For personal health concerns, speak with a trusted adult or qualified healthcare professional.",topic:null,source:"knowledge"};
    }
    var healthTopics = [
      [/\b(?:ultimate treasure|dimensions of health|well.?being)\b/, "notes/#health", "Physical, mental and social wellbeing all contribute to health."],
      [/\b(?:balanced diet|nutrient deficiency|scurvy|nutrition studio)\b/, "notes/#nutrition", "Different foods supply energy and nutrients. Scurvy is associated with vitamin C deficiency."],
      [/\b(?:hand hygiene|handwashing|personal hygiene|healthy habits)\b/, "activities/#hygiene", "The classroom tracer model compares hand hygiene records. Tracer marks are not measures of disease risk."],
      [/\b(?:communicable|non.communicable|signs and symptoms)\b/, "notes/#disease", "Communicable diseases can spread directly or indirectly. Asthma and diabetes are non-communicable examples."],
      [/\b(?:pathogens?|disease.causing agents?)\b/, "notes/#pathogens", "Pathogens cause disease. The chapter classifies examples involving bacteria, viruses, protozoa and worms."],
      [/\b(?:disease transmission|respiratory particles|water.borne)\b/, "activities/#transmission", "Different infections can spread through respiratory particles, food or water, contact or vectors. Prevention depends on the route."],
      [/\b(?:malaria|dengue|disease vectors?|mosquito)\b/, "activities/#vectors", "An infected mosquito can act as a vector. The malaria parasite differs from the dengue virus."],
      [/\b(?:community health|sanitation|disease prevention)\b/, "notes/#sanitation", "Sanitation and safe water reduce contamination. Community facilities can support individual prevention."],
      [/\b(?:immunity|immune system|immune memory|antibodies)\b/, "activities/#immunity", "Immune memory can lead to a quicker response on encountering the same target again."],
      [/\b(?:vaccination|vaccines?|smallpox)\b/, "notes/#vaccination", "Vaccination prepares the immune system to recognise a particular target and can reduce disease risk."],
      [/\b(?:antibiotic|antibiotics|antimicrobial resistance)\b/, "notes/#medicine", "Antibiotics act against bacteria. In antibiotic resistance, bacteria can survive the effect of a drug."]
    ];
    var health = healthTopics.find(function (entry) { return entry[0].test(query); });
    if (health && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:health[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/health-the-ultimate-treasure/"+health[1],topic:null,source:"knowledge"};
    }
    var electricityTopics = [
      [/\b(?:oersted|ørsted|compass deflection)\b/, "activities/#oersted", "A nearby wire adds a magnetic field when current flows. Compare the compass’s on and off directions."],
      [/\b(?:electromagnets?|iron core|magnetic crane)\b/, "notes/#electromagnets", "Current through a coil makes a magnetic field. An iron core can strengthen it and reversing current swaps the poles."],
      [/\b(?:circuit builder|circuit symbols|closed circuits?)\b/, "activities/#builder", "A complete path through a source and load lets current flow. Use the virtual builder to inspect the connections."],
      [/\b(?:electric bell|magnetic field explorer|relay model)\b/, "activities/#bell", "A bell’s coil pulls the armature, which opens the contact. The spring returns it and the cycle repeats."],
      [/\b(?:heating effect|nichrome|heating element)\b/, "activities/#heating", "A resistor can transfer electrical energy into heat. Use a virtual comparison to change one factor at a time."],
      [/\b(?:voltaic|lemon cell|dry cells?|electrolyte|rechargeable batter)\w*/, "notes/#voltaic", "A Voltaic cell uses different electrodes and an electrolyte. Chemical reactions supply energy to the circuit."],
      [/\b(?:short circuit|electrical overload|miniature circuit breaker|electric fuse)\b/, "activities/#breaker", "An overload and a short are different faults. Explore the virtual protection lab and report damaged electrical equipment to an adult."]
    ];
    var electricity = electricityTopics.find(function (entry) { return entry[0].test(query); });
    if (electricity && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:electricity[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/electricity-magnetic-and-heating-effects/"+electricity[1],topic:null,source:"knowledge"};
    }
    var forcesTopics = [
      [/\b(?:force vectors?|resultant force|tug.of.war|push and pull)\b/, "activities/#vectors", "Add forces pointing in the same direction. Opposite collinear forces subtract. Force arrows refer to one chosen object."],
      [/\b(?:friction|rolling resistance|stopping distance)\b/, "activities/#friction", "Friction acts against relative slipping or the tendency to slip. Compare surfaces with the same object and launch conditions."],
      [/\b(?:mass and weight|spring balance|lunar weight|falling objects|gravity laboratory)\b/, "activities/#weight", "A spring balance measures weight in newtons. The same object has unchanged mass and weighs less on the Moon."],
      [/\b(?:buoyancy|upthrust|floating and sinking)\b/, "activities/#buoyancy", "An object floating at rest has upthrust equal to its weight. Try changing the density in the virtual model."],
      [/\b(?:electrostatic forces?|like charges|charged balloons)\b/, "activities/#electrostatic", "Like charges repel and unlike charges attract. A charged object can also attract a neutral object by redistributing charge."]
    ];
    var forces = forcesTopics.find(function (entry) { return entry[0].test(query); });
    if (forces && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:forces[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/exploring-forces/"+forces[1],topic:null,source:"knowledge"};
    }
    var weatherTopics = [
      [/\b(?:contact area|force per unit area|pascal|liquid pressure)\b/, "notes/#pressure", "Pressure is perpendicular force per unit area. In static water, gauge pressure increases with depth."],
      [/\b(?:atmospheric pressure|suction cup|sea breeze|land breeze)\b/, "activities/#breeze", "Pressure differences drive the model airflow. A sea breeze moves from sea to land at the surface."],
      [/\b(?:thunderstorms?|lightning and thunder)\b/, "notes/#lightning", "Lightning is a discharge. The rapid heating and expansion of nearby air creates thunder."],
      [/\b(?:cyclones?|storm surge|eyewall|tropical storms?)\b/, "activities/#cyclone", "Explore a fictional classroom model of cyclone development and coastal hazards. Use IMD and local authorities for real warnings."]
    ];
    var weather = weatherTopics.find(function (entry) { return entry[0].test(query); });
    if (weather && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:weather[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/pressure-winds-storms-and-cyclones/"+weather[1],topic:null,source:"knowledge"};
    }
    var celestialTimeTopics = [
      [/\b(?:moon phases?|waxing|waning|lunar phases?)\b/, "activities/#phase", "The lit fraction changes as the Moon moves around Earth. Ordinary phases come from viewing and lighting geometry."],
      [/\b(?:solar days?|sidereal days?|solar noon|sundial|gnomon)\b/, "activities/#sun-path", "Local solar noon is when the Sun reaches its greatest height for the day. A vertical post then gives its shortest shadow."],
      [/\b(?:lunisolar|luni.solar|saka calendar|indian national calendar|tithi|leap years?)\b/, "activities/#calendar-india", "Civil calendars use explicit correction rules. Model tithi is a separate calculation using twelve-degree sectors."],
      [/\b(?:star map|planetarium|north celestial pole|polaris)\b/, "activities/#planetarium", "Observer latitude and star time determine which catalogue stars are above the geometric horizon."],
      [/\b(?:artificial satellites?|cartosat|astrosat)\b/, "notes/#satellites", "Satellites support communication, navigation, weather observations, mapping and astronomy."]
    ];
    var celestialTime = celestialTimeTopics.find(function (entry) { return entry[0].test(query); });
    if (celestialTime && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:celestialTime[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/keeping-time-with-the-skies/"+celestialTime[1],topic:null,source:"knowledge"};
    }
    var opticsScienceTopics = [
      [/\b(?:reflection|angle of incidence|angle of reflection)\b/, "activities/#reflection", "Measure incidence and reflection from the normal. The angles are equal."],
      [/\b(?:concave mirror|convex mirror|spherical mirrors?)\b/, "activities/#spherical", "A concave mirror can converge parallel light. A convex mirror spreads reflected rays and gives a wider field."],
      [/\b(?:refraction|apparent depth|glass slab)\b/, "activities/#refraction", "Light may change direction at an angled boundary between transparent media."],
      [/\b(?:convex lens|concave lens|ray diagram|light image formation)\b/, "activities/#convex-lens", "A convex lens converges a parallel bundle. Trace actual rays and backward extensions to classify images."]
    ];
    var opticsScience = opticsScienceTopics.find(function (entry) { return entry[0].test(query); });
    if (opticsScience && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:opticsScience[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/light-mirrors-and-lenses/"+opticsScience[1],topic:null,source:"knowledge"};
    }
    var solutionScienceTopics = [
      [/\b(?:solutes?|solvents?|miscible|immiscible)\b/, "notes/#definition", "A solution has a uniform composition. A solute is dispersed in a solvent."],
      [/\b(?:saturat(?:ion|ed)|solubility|dissolution rate|dissolving speed|dilution)\b/, "activities/#saturation", "Solubility describes the equilibrium amount. Stirring can change the rate of reaching that amount."],
      [/\b(?:dissolved oxygen|dissolved gases|carbonated water)\b/, "activities/#gas", "At comparable gas pressure, cooler water generally holds more dissolved oxygen at equilibrium."],
      [/\b(?:density|meniscus|displacement|floating egg|saltwater egg)\b/, "activities/#density", "Density is mass divided by volume. Compare the average density of the object with that of the liquid."],
      [/\b(?:crystallisation|crystallization|crystals from solution)\b/, "activities/#crystals", "Cooling or removing solvent can reduce capacity, leaving some solute as crystals."]
    ];
    var solutionScience = solutionScienceTopics.find(function (entry) { return entry[0].test(query); });
    if (solutionScience && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:solutionScience[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/the-amazing-world-of-solutes-solvents-and-solutions/"+solutionScience[1],topic:null,source:"knowledge"};
    }
    var chemistryTopics = [
      [/\b(?:classification of matter|pure substances?|elements? compounds? (?:and )?mixtures?|homogeneous|heterogeneous|alloys?|air composition)\b/, "notes/#mixtures", "A pure substance has a definite identity. Mixtures have variable composition and may be uniform or non-uniform."],
      [/\b(?:periodic table|chemical symbols?|atomic number|metals? and non.metals?)\b/, "activities/#periodic", "Use names, symbols and proton count to distinguish elements in the interactive periodic table."],
      [/\b(?:atom counting|chemical formulae?|chemical formulas?|molecules?|fixed composition)\b/, "activities/#formula", "Subscripts count atoms or formula units. A coefficient multiplies the entire formula."],
      [/\b(?:chemical combination|iron sulfide|iron and sulfur)\b/, "activities/#combination", "Iron and sulfur retain their identities when physically mixed. Iron sulfide has a fixed composition and different properties."],
      [/\b(?:magnetic separation|filtration|evaporation|distillation|sedimentation)\b/, "activities/#separation", "Choose a separation method that exploits a property difference, then account for where the components go."]
    ];
    var chemistry = chemistryTopics.find(function (entry) { return entry[0].test(query); });
    if (chemistry && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:chemistry[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/nature-of-matter/"+chemistry[1],topic:null,source:"knowledge"};
    }
    var matterTopics = [
      [/\b(?:particulate nature|particle arrangement|states of matter)\b/, "activities/#arrangement", "Typical solid particles vibrate near fixed sites, liquid particles can pass one another, and gas particles spread through the available space."],
      [/\b(?:diffusion|liquid diffusion|gas diffusion)\b/, "activities/#liquid-diffusion", "Random particle motion tends to spread a tracer from higher concentration toward lower concentration. Compare controlled model trials."],
      [/\b(?:gas compression|ideal gas pressure|sealed syringe)\b/, "activities/#compression", "Reducing a sealed gas volume brings the same particles closer. At fixed temperature, the ideal model pressure increases."],
      [/\b(?:state changes?|melting curve|cooling curve|solid liquid gas)\b/, "activities/#transform", "Changes of state alter arrangement and motion. The same substance remains through a physical change of state."]
    ];
    var matter = matterTopics.find(function (entry) { return entry[0].test(query); });
    if (matter && !/\b(?:quiz|question bank|chapter test|practice paper|solutions?|mind map)\b/.test(query)) {
      return {text:matter[2]+" https://www.vyasaacademy.in/cbse-study-material/class-8/science/particulate-nature-of-matter/"+matter[1],topic:null,source:"knowledge"};
    }
    if (!/(?:textbook|ncert|chapters?|curriculum|study material|notes|solutions?|quiz|question bank|practice paper|chapter test|revision|laborator|mind map|area tycoon|ganita prakash|curiosity|syllabus)/i.test(query)) return null;
    var normalize = function (value) {
      return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
    };
    var knownSubject = /\b(?:maths?|mathematics|ganita prakash)\b/.test(query) ? "mathematics"
      : /\b(?:science|curiosity)\b/.test(query) ? "science" : "";
    var base = "https://www.vyasaacademy.in/cbse-study-material/class-8/";
    var number = query.match(/\bchapter\s*(\d{1,2})\b/);
    var part = query.match(/\bpart\s*(2|ii|1|i)\b/);
    var normalized = " " + normalize(query) + " ";
    var choices = class8.subjects.filter(function (subject) { return !knownSubject || subject.slug === knownSubject; });
    for (var i = 0; i < choices.length; i++) {
      var subject = choices[i];
      var chapter = subject.chapters.find(function (item) {
        if (knownSubject && number) {
          if (part) {
            var partNumber = ["2", "ii"].includes(part[1]) ? "II" : "I";
            return item.part === partNumber && item.textbookChapter === Number(number[1]);
          }
          return item.number === Number(number[1]);
        }
        var label = normalize(item.label);
        if (item.slug === "area") return subject.slug === "mathematics" && /\barea\b/.test(query) && knownSubject !== "science";
        return label.length > 7 && normalized.includes(" " + label + " ");
      });
      if (chapter) {
        if (chapter.slug === "area" && subject.slug === "mathematics") {
          var areaLinks = [
            [/\bsolutions?\b/, "solutions/", "textbook solutions"],
            [/\bnotes\b/, "notes/", "chapter notes"],
            [/\bquizz?e?s?\b/, "quiz/", "chapter quiz"],
            [/\bquestion bank\b/, "question-bank/", "question bank"],
            [/\bpractice papers?\b/, "practice-paper/", "practice papers"],
            [/\bchapter tests?\b/, "test/", "chapter test"],
            [/\bmind map\b/, "mind-map/", "mind map"],
            [/\b(?:lab|labs|laboratory|laboratories|activities)\b/, "activities/", "interactive area laboratories"],
            [/\b(?:area tycoon|game|games)\b/, "game/", "Area Tycoon game"],
            [/\brevision\b/, "quick-revision/", "quick revision"]
          ];
          var areaLink = areaLinks.find(function (entry) { return entry[0].test(query); });
          if (areaLink) {
            return {text:"Open the Class 8 Area " + areaLink[2] + ". " + base + "mathematics/area/" + areaLink[1], topic:null, source:"knowledge"};
          }
        }
        var suffix = chapter.part ? " (Part " + chapter.part + ", textbook Chapter " + chapter.textbookChapter + ")" : "";
        return {text:"Open Class 8 " + subject.label + " Chapter " + chapter.number + ", " + chapter.label + suffix + ". The page shows current resource availability. " + base + subject.slug + "/" + chapter.slug + "/", topic:null, source:"knowledge"};
      }
    }
    if (choices.length === 1) {
      var selected = choices[0];
      return {text:"Class 8 " + selected.label + " uses " + selected.textbook + " and has " + selected.chapters.length + " chapters. Explore the " + class8.academicYear + " chapter list and resource availability here. " + base + selected.slug + "/", topic:null, source:"knowledge"};
    }
    return {text:"Explore the Class 8 NCERT " + class8.academicYear + " curriculum and choose Mathematics or Science. " + base, topic:null, source:"knowledge"};
  }

  /* ---------- Public API ---------- */
  return {
    FACTS: FACTS,
    CLASS10_MATHS: CLASS10_MATHS,
    CLASS10_SCIENCE: CLASS10_SCIENCE,
    AVAILABLE: AVAILABLE,
    AVAILABLE_SCIENCE: AVAILABLE_SCIENCE,
    LINKS: LINK,

    answer: function (message, state) {
      var q = String(message || "").toLowerCase().trim().replace(/\s+/g, " ");

      // Class 7 Science Chapter 12 resource routes.
      if (/\bearth[,\s]+moon[,\s]+and (?:the )?sun\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*12\b/.test(q))) {
        var class7OrbitScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-12/";
        var class7OrbitScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var orbitScienceRoute = class7OrbitScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 12 — Earth, Moon, and the Sun. Explore the chapter here: "+class7OrbitScienceBase+(orbitScienceRoute ? orbitScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 11 resource routes.
      if (/\blight[,:]?\s+shadows and reflections?\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*11\b/.test(q))) {
        var class7LightScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-11/";
        var class7LightScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var lightScienceRoute = class7LightScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 11 — Light: Shadows and Reflections. Explore the chapter here: "+class7LightScienceBase+(lightScienceRoute ? lightScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 10 resource routes.
      if (/\blife processes in plants\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*10\b/.test(q))) {
        var class7PlantScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-10/";
        var class7PlantScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var plantScienceRoute = class7PlantScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 10 — Life Processes in Plants. Explore the chapter here: "+class7PlantScienceBase+(plantScienceRoute ? plantScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 9 resource routes.
      if (/\blife processes in animals\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?9\b/.test(q))) {
        var class7AnimalScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-09/";
        var class7AnimalScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var animalScienceRoute = class7AnimalScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 9 — Life Processes in Animals. Explore the chapter here: "+class7AnimalScienceBase+(animalScienceRoute ? animalScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 8 resource routes.
      if (/\bmeasurement of time and motion\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?8\b/.test(q))) {
        var class7MotionScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-08/";
        var class7MotionScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var motionScienceRoute = class7MotionScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 8 — Measurement of Time and Motion. Explore the chapter here: "+class7MotionScienceBase+(motionScienceRoute ? motionScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 7 resource routes.
      if (/\bheat transfer in nature\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?7\b/.test(q))) {
        var class7HeatScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-07/";
        var class7HeatScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var heatScienceRoute = class7HeatScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 7 — Heat Transfer in Nature. Explore the chapter here: "+class7HeatScienceBase+(heatScienceRoute ? heatScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 6 resource routes.
      if (/\badolescence,?\s*[:–-]?\s*a stage of growth and change\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?6\b/.test(q))) {
        var class7AdolescenceScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-06/";
        var class7AdolescenceScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var adolescenceScienceRoute = class7AdolescenceScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 6 — Adolescence: A Stage of Growth and Change. Explore the chapter here: "+class7AdolescenceScienceBase+(adolescenceScienceRoute ? adolescenceScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 5 resource routes.
      if (/\bchanges around us,?\s*[:–-]?\s*physical and chemical\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?5\b/.test(q))) {
        var class7ChangesScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-05/";
        var class7ChangesScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var changesScienceRoute = class7ChangesScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 5 — Changes Around Us: Physical and Chemical. Explore the chapter here: "+class7ChangesScienceBase+(changesScienceRoute ? changesScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 4 resource routes.
      if (/\bworld of metals and non[- ]metals\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?4\b/.test(q))) {
        var class7MetalsScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-04/";
        var class7MetalsScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var metalsScienceRoute = class7MetalsScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 4 — The World of Metals and Non-metals. Explore the chapter here: "+class7MetalsScienceBase+(metalsScienceRoute ? metalsScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 3 resource routes.
      if (/\belectricity,?\s*[:–-]?\s*circuits and their components\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*0?3\b/.test(q))) {
        var class7CircuitScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-03/";
        var class7CircuitScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var circuitScienceRoute = class7CircuitScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 3 — Electricity: Circuits and their Components. Explore the chapter here: "+class7CircuitScienceBase+(circuitScienceRoute ? circuitScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 2 resource routes.
      if (/\bexploring substances\b|\bacidic,? basic,? and neutral\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*2\b/.test(q))) {
        var class7AcidScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-02/";
        var class7AcidScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var acidScienceRoute = class7AcidScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 2 — Exploring Substances: Acidic, Basic, and Neutral. Explore the chapter here: "+class7AcidScienceBase+(acidScienceRoute ? acidScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Science Chapter 1 resource routes.
      if (/\b(?:the )?ever[- ]evolving world of science\b/.test(q) ||
          (/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\bscience\b/.test(q) && /\bchapter\s*1\b/.test(q))) {
        var class7EverScienceBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/science/chapter-01/";
        var class7EverScienceRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/games?/, "game/"], [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var everScienceRoute = class7EverScienceRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Science Chapter 1 — The Ever-Evolving World of Science. Explore the chapter here: "+class7EverScienceBase+(everScienceRoute ? everScienceRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 15 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*15\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:simple equations?|linear equations?|equation balance|brahmagupta)\b/.test(q)))) ||
          /\b(?:finding the unknown|balance engineer|market equation master|blueprint builder|equation escape|signed tile workshop|equation bot)\b/.test(q))) {
        var class7FindUnknownBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-15/";
        var class7FindUnknownRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/brahmagupta/, "activities/#tool-brahma"],
          [/game|balance engineer|market equation master|blueprint builder|equation escape|signed tile workshop|equation bot/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var findUnknownRoute = class7FindUnknownRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 15 — Finding the Unknown. Explore the chapter here: "+class7FindUnknownBase+(findUnknownRoute ? findUnknownRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 14 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*14\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:perpendicular bisectors?|tessellations?|tangrams?|domino tiling)\b/.test(q)))) ||
          /\b(?:constructions and tilings|compass workshop|arch architect|honeycomb builder|tangram studio|domino detective|geometry bot)\b/.test(q))) {
        var class7ConstructBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-14/";
        var class7ConstructRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/domino puzzle/, "activities/#tool-domino"],
          [/game|compass workshop|arch architect|honeycomb builder|tangram studio|domino detective|geometry bot/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var constructRoute = class7ConstructRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 14 — Constructions and Tilings. Explore the chapter here: "+class7ConstructBase+(constructRoute ? constructRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 13 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*13\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:median|data handling|dot plots?|clustered bar graphs?|outliers?)\b/.test(q)))) ||
          /\b(?:connecting the dots|sports data arena|market price detective|weather data observatory|transit dispatch analytics|case of the missing data|beat the data bot)\b/.test(q))) {
        var class7ConnectBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-13/";
        var class7ConnectRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/lock puzzle/, "activities/#lab-16"],
          [/game|sports data arena|market price detective|weather data observatory|transit dispatch analytics|case of the missing data|data bot/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var connectRoute = class7ConnectRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 13 — Connecting the Dots… Explore the chapter here: "+class7ConnectBase+(connectRoute ? connectRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 12 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*12\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:decimal division|repeating decimals|leap years|decimal multiplication|hidato)\b/.test(q)))) ||
          /\b(?:another peek beyond the point|ribbon workshop|decimal bot|decimal market master|leap year observatory|escape the decimal loop)\b/.test(q))) {
        var class7BeyondBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-12/";
        var class7BeyondRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/hidato/, "activities/#lab-16"],
          [/game|ribbon workshop|decimal bot|decimal market master|leap year observatory|escape the decimal loop/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var beyondRoute = class7BeyondRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 12 — Another Peek Beyond the Point. Explore the chapter here: "+class7BeyondBase+(beyondRoute ? beyondRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 11 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*11\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:hcf|lcm|factors?|factorisation|factorization)\b/.test(q)))) ||
          /\b(?:finding common ground|factor city|prime galaxy|lcm railway empire|factory tycoon|factor bot|factorverse|mystery colours)\b/.test(q))) {
        var class7GroundBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-11/";
        var class7GroundRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/mystery colours/, "activities/#lab-16"],
          [/game|factor city|prime galaxy|railway empire|factory tycoon|factor bot|factorverse/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var groundRoute = class7GroundRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 11 — Finding Common Ground. Explore the chapter here: "+class7GroundBase+(groundRoute ? groundRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 10 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*10\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:integers?|zero pairs?|signed arithmetic|carrom)\b/.test(q)))) ||
          /\b(?:operations with integers|integer grand prix|integer tycoon|integer galaxy|kingdom of zero|integer bot|terhüchü)\b/.test(q))) {
        var class7IntegerBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-10/";
        var class7IntegerRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/terhüchü/, "activities/#lab-16"],
          [/game|grand prix|tycoon|integer galaxy|kingdom of zero|integer bot/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var integerRoute = class7IntegerRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 10 — Operations with Integers. Explore the chapter here: "+class7IntegerBase+(integerRoute ? integerRoute[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 9 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*9\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:geometric twins|congruen(?:ce|t)|superimposition)\b/.test(q)))) ||
          /\b(?:mirror world|the lost temple of congruence|robo factory|geometry city|geometric twins)\b/.test(q))) {
        var class7TwinsBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-09/";
        var class7TwinsRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/game|mirror world|lost temple|robo factory|geometry city|bridge builder|geometry bot/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var twinsMatch = class7TwinsRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 9 — Geometric Twins. Explore "+(twinsMatch ? twinsMatch[1].replace(/[-\/]/g," ").trim() : "the chapter resources")+" here: "+class7TwinsBase+(twinsMatch ? twinsMatch[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 8 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*8\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:working with fractions|fraction(?:s|al)?|reciprocals?)\b/.test(q)))) ||
          /\b(?:fraction pizza empire|fraction island|fraction supermarket|fraction factory|fraction bot|brahmagupta.?s lost treasure)\b/.test(q))) {
        var class7FractionsBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-08/";
        var class7FractionRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/game|pizza empire|fraction island|supermarket|factory|fraction bot|lost treasure/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var ffMatch = class7FractionRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 8 — Working with Fractions. Explore "+(ffMatch ? ffMatch[1].replace(/[-\/]/g," ").trim() : "the chapter resources")+" here: "+class7FractionsBase+(ffMatch ? ffMatch[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 7 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          /\b(?:chapter\s*7\b|triangle|triangles|altitudes?|three intersecting lines)\b/.test(q)) ||
          /\b(?:triangle bridge builder|geometry architect tycoon|triangle escape|mountain surveyor expedition|geometry engineering simulator|triangle bot)\b/.test(q))) {
        var class7TriangleBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-07/";
        var class7TriangleRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/game|bridge builder|architect tycoon|triangle escape|surveyor expedition|engineering simulator|triangle bot/, "game/"],
          [/lab|activities|interactive/, "activities/"], [/notes/, "notes/"]
        ];
        var triMatch = class7TriangleRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 7 — A Tale of Three Intersecting Lines. Explore "+(triMatch ? triMatch[1].replace(/[-\\/]/g," ").trim() : "the chapter resources")+" here: "+class7TriangleBase+(triMatch ? triMatch[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 6 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          /\b(?:chapter\s*6\b|number play|magic squares?|cryptarithms?|parity|virahanka)\b/.test(q)) ||
          /\b(?:magic square kingdom|parity factory|cryptarithm detective|fibonacci world|number grid escape|number bot)\b/.test(q))) {
        var numberPlayBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-06/";
        var numberPlayRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/game|kingdom|parity factory|detective|fibonacci world|escape|bot/, "game/"],
          [/lab|activities|interactive|composer/, "activities/"], [/notes/, "notes/"]
        ];
        var numberPlayMatch = numberPlayRoutes.find(function(entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 6 — Number Play. Explore "+(numberPlayMatch ? numberPlayMatch[1].replace(/[-\/]/g," ").trim() : "the chapter resources")+" here: "+numberPlayBase+(numberPlayMatch ? numberPlayMatch[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 5 resource routes.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) &&
          (/\bchapter\s*5\b/.test(q) || (!/\bchapter\s*\d+\b/.test(q) && /\b(?:geometry|linear pairs?|transversals?)\b/.test(q)))) ||
          /\b(?:parallel and intersecting lines|railway empire|metro city|laser geometry|sky tower|illusion island|geometry bot)\b/.test(q))) {
        var parallelBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-05/";
        var parallelRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/game|railway|metro city|laser|sky tower|island|bot/, "game/"],
          [/lab|activities|interactive|protractor/, "activities/"], [/notes/, "notes/"]
        ];
        var parallelMatch = parallelRoutes.find(function (entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 5 — Parallel and Intersecting Lines. Explore the "+(parallelMatch ? parallelMatch[1].replace(/[-\/]/g," ").trim() : "chapter resources")+" here: "+parallelBase+(parallelMatch ? parallelMatch[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 4 resource routes, without interfering with other class queries.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\b(?:chapter\s*4\b|expressions using letter[- ]numbers|algebra factory|algebra city|robot engineering|algebra escape|algebra galaxy|algebra bot|algebra\b)\b/.test(q)) ||
          /\b(?:expressions using letter[- ]numbers|algebra factory|algebra city|robot engineering laboratory|algebra escape room|algebra galaxy|algebra bot)\b/.test(q))) {
        var letterBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-04/";
        var letterRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam|test/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/lab|activities|interactive/, "activities/"], [/game|gaming|factory|robot|escape|galaxy|bot/, "game/"], [/notes/, "notes/"]
        ];
        var match = letterRoutes.find(function (entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 4 — Expressions Using Letter-Numbers. Explore the "+(match ? match[1].replace(/[-\/]/g," ").trim() : "chapter resources")+" here: "+letterBase+(match ? match[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 3 resource routes, without interfering with other class queries.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\b(?:chapter\s*3\b|a peek beyond the point|decimal gaming universe|decimal grand prix)\b/.test(q)) ||
          /\b(?:a peek beyond the point|decimal gaming universe|decimal grand prix)\b/.test(q))) {
        var decimalBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-03/";
        var decimalRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam|test/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/lab|activities|interactive/, "activities/"], [/game|gaming|grand prix/, "game/"], [/notes/, "notes/"]
        ];
        var match = decimalRoutes.find(function (entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 3 — A Peek Beyond the Point. Explore the "+(match ? match[1].replace(/[-\/]/g," ").trim() : "chapter resources")+" here: "+decimalBase+(match ? match[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 2 resource routes, without interfering with other class queries.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\b(?:chapter\s*2\b|arithmetic expressions|expression quest)\b/.test(q)) ||
          /\b(?:arithmetic expressions|expression quest)\b/.test(q))) {
        var arithmeticBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-02/";
        var arithmeticRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam|test/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/lab|activities|interactive/, "activities/"], [/game|quest/, "game/"], [/notes/, "notes/"]
        ];
        var match = arithmeticRoutes.find(function (entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 2 — Arithmetic Expressions. Explore the "+(match ? match[1].replace(/[-\/]/g," ").trim() : "chapter resources")+" here: "+arithmeticBase+(match ? match[1] : ""),topic:null,source:"knowledge"};
      }
      // Class 7 Chapter 1 resource routes, without interfering with other class queries.
      if (!/\bscience\b/.test(q) && ((/\b(?:class|grade)\s*(?:7|vii)\b/.test(q) && /\b(?:chapter\s*1\b|large numbers|number tycoon|place value)\b/.test(q)) ||
          /\b(?:large numbers around us|number tycoon)\b/.test(q))) {
        var largeBase = "https://www.vyasaacademy.in/cbse-study-material/class-7/mathematics/chapter-01/";
        var largeRoutes = [
          [/quiz/, "quiz/"], [/practice paper/, "practice-paper/"], [/chapter test|exam|test/, "test/"],
          [/solutions?|ncert answers?/, "solutions/"], [/question bank/, "question-bank/"], [/mind map/, "mind-map/"],
          [/revision|flashcards/, "quick-revision/"], [/lab|activities|interactive/, "activities/"], [/game|tycoon/, "game/"], [/notes/, "notes/"]
        ];
        var match = largeRoutes.find(function (entry) { return entry[0].test(q); });
        return {text:"Class 7 Mathematics Chapter 1 — Large Numbers Around Us. Explore the "+(match ? match[1].replace(/[-\/]/g," ").trim() : "chapter resources")+" here: "+largeBase+(match ? match[1] : ""),topic:null,source:"knowledge"};
      }
      var curriculumAnswer = class8Answer(q);
      if (curriculumAnswer) return curriculumAnswer;

      /* Follow-up that refers to the previous topic */
      if (isFollowUp(q, state) && state.topic && TOPICS[state.topic]) {
        var t = TOPICS[state.topic];
        return {
          text: t.example + " " + t.suggest,
          topic: state.topic,
          source: "knowledge"
        };
      }

      var i, intent;
      for (i = 0; i < INTENTS.length; i++) {
        intent = INTENTS[i];
        if (intent.keywords && intent.keywords.length) {
          for (var k = 0; k < intent.keywords.length; k++) {
            if (intent.keywords[k].test(q)) {
              var res = intent.make(state, q, null);
              if (res && res.text) {
                res.source = "knowledge";
                return res;
              }
            }
          }
        }
        if (intent.find) {
          var found = intent.find(q);
          if (found) {
            var r2 = intent.make(state, q, found);
            if (r2 && r2.text) {
              r2.source = "knowledge";
              return r2;
            }
          }
        }
      }

      return null;
    },

    noAnswerText: "I don't have that information yet. Please contact Vyasa Academy directly.",
    uncertainText: "I don't have enough verified information to answer that accurately. Please contact Vyasa Academy at +91 94949 01006 if you would like direct help.",
    staleQuery: function () {
      return null;
    }
  };
}));
