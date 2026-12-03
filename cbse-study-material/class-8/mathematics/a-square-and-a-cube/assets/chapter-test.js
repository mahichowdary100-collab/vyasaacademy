(function () {
  "use strict";
  var chapterConfig = window.VyasaChapterTest || {};

  var TOTAL = chapterConfig.length || 19;
  var TIME_LIMIT = chapterConfig.seconds || 5400;
  var MCQ_LETTERS = ["A", "B", "C", "D"];
  var AR_LETTERS = ["(a)", "(b)", "(c)", "(d)"];
  var AR_OPTIONS = [
    "Both A and R are true and R is the correct explanation of A.",
    "Both A and R are true but R is NOT the correct explanation of A.",
    "A is true but R is false.",
    "A is false but R is true."
  ];

  var SECTIONS = chapterConfig.sections || [
  {
    "id": "A",
    "title": "Multiple choice",
    "marksLabel": "8 × 1 = 8 marks"
  },
  {
    "id": "B",
    "title": "Short answer",
    "marksLabel": "4 × 2 = 8 marks"
  },
  {
    "id": "C",
    "title": "Short answer and reasoning",
    "marksLabel": "4 × 3 = 12 marks"
  },
  {
    "id": "D",
    "title": "Long answer",
    "marksLabel": "2 × 4 = 8 marks"
  },
  {
    "id": "E",
    "title": "Case study",
    "marksLabel": "1 × 4 = 4 marks"
  }
];

  var QUESTIONS = chapterConfig.questions || [
  {
    "id": "square-test-sq001",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "easy",
    "competency": "Multiple choice",
    "topic": "Square numbers",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "How many tiles fill a 11-by-11 square?",
    "options": [
      "121",
      "22",
      "110",
      "132"
    ],
    "answer": 0,
    "concept": "Multiply the number of rows and columns.",
    "solution": "<p>11×11=121. Answer: 121.</p>"
  },
  {
    "id": "square-test-sq006",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "medium",
    "competency": "Multiple choice",
    "topic": "Odd and triangular patterns",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find 1 + 3 + … + 11.",
    "options": [
      "35",
      "42",
      "49",
      "36"
    ],
    "answer": 3,
    "concept": "Use 2n−1 for the last term.",
    "solution": "<p>The last term is 2×6−1. There are 6 terms, so the sum is 6². Answer: 36.</p>"
  },
  {
    "id": "square-test-sq011",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "medium",
    "competency": "Multiple choice",
    "topic": "Square roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the principal square root of 144.",
    "options": [
      "11",
      "13",
      "12",
      "-12"
    ],
    "answer": 2,
    "concept": "Check a candidate by squaring it.",
    "solution": "<p>12²=144. The principal root is positive. Answer: 12.</p>"
  },
  {
    "id": "square-test-sq016",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "challenging",
    "competency": "Multiple choice",
    "topic": "Square roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the principal square root of 961.",
    "options": [
      "32",
      "31",
      "-31",
      "30"
    ],
    "answer": 1,
    "concept": "Check a candidate by squaring it.",
    "solution": "<p>31²=961. The principal root is positive. Answer: 31.</p>"
  },
  {
    "id": "square-test-sq018",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "easy",
    "competency": "Multiple choice",
    "topic": "Cubic numbers",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "How many 1 cm³ blocks fill a cube of edge 5 cm?",
    "options": [
      "25",
      "120",
      "75",
      "125"
    ],
    "answer": 3,
    "concept": "Multiply the blocks per layer by the number of layers.",
    "solution": "<p>Each layer has 25 blocks, and there are 5 layers. Answer: 125.</p>"
  },
  {
    "id": "square-test-sq022",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "medium",
    "competency": "Multiple choice",
    "topic": "Cube roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the real cube root of -125.",
    "options": [
      "5",
      "-6",
      "-4",
      "-5"
    ],
    "answer": 3,
    "concept": "Cubing and cube-rooting preserve the sign.",
    "solution": "<p>(-5)³=-125. Answer: -5.</p>"
  },
  {
    "id": "square-test-sq027",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "medium",
    "competency": "Multiple choice",
    "topic": "Taxicab and differences",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "What is the common sum of 2³+16³ and 9³+15³?",
    "options": [
      "4120",
      "1729",
      "4104",
      "4096"
    ],
    "answer": 2,
    "concept": "Calculate the two cube sums separately.",
    "solution": "<p>8+4096 equals 729+3375. Answer: 4104.</p>"
  },
  {
    "id": "square-test-sq028",
    "section": "A",
    "type": "mcq",
    "marks": 1,
    "difficulty": "challenging",
    "competency": "Multiple choice",
    "topic": "Taxicab and differences",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "For the cube sequence, what is the second difference starting at n=4?",
    "options": [
      "36",
      "30",
      "6",
      "24"
    ],
    "answer": 1,
    "concept": "Compute three consecutive cubes or use 6n+6.",
    "solution": "<p>4³,5³,6³ give first differences 61 and 91. Their difference is 30. Answer: 30.</p>"
  },
  {
    "id": "square-test-sq063",
    "section": "B",
    "type": "subjective",
    "marks": 2,
    "difficulty": "medium",
    "competency": "Short answer",
    "topic": "Square numbers",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": true,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the square gap and the number of interior integers for roots 24 and 25.",
    "options": null,
    "answer": null,
    "concept": "The gap includes the step up to the higher square.",
    "solution": "<p>Expand (n+1)²−n²=2n+1. The gap is 49; excluding the upper endpoint leaves 48 integers.</p><p><strong>Mark scheme.</strong> 1 mark for the square-gap calculation and 1 for the correct strict interior count.</p>"
  },
  {
    "id": "square-test-sq067",
    "section": "B",
    "type": "subjective",
    "marks": 2,
    "difficulty": "medium",
    "competency": "Short answer",
    "topic": "Square roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": true,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "A square garden has area 441 m². Give its side and perimeter.",
    "options": null,
    "answer": null,
    "concept": "Find the nonnegative root first.",
    "solution": "<p>The side is √441=21 m. Four equal sides give 84 m.</p><p><strong>Mark scheme.</strong> 1 mark for determining the square side, and 1 for the perimeter with correct units.</p>"
  },
  {
    "id": "square-test-sq072",
    "section": "B",
    "type": "subjective",
    "marks": 2,
    "difficulty": "medium",
    "competency": "Short answer",
    "topic": "Odd and triangular patterns",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": true,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find Tₙ₋₁ and Tₙ for n=6. Check their sum.",
    "options": null,
    "answer": null,
    "concept": "Use n(n+1)/2 with the appropriate index.",
    "solution": "<p>Tₙ₋₁=15 and Tₙ=21. The sum is 36=6².</p><p><strong>Mark scheme.</strong> 1 mark for the two triangular number values, and 1 for confirming the sum as a square.</p>"
  },
  {
    "id": "square-test-sq075",
    "section": "B",
    "type": "subjective",
    "marks": 2,
    "difficulty": "medium",
    "competency": "Short answer",
    "topic": "Odd and triangular patterns",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": true,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find Tₙ₋₁ and Tₙ for n=12. Check their sum.",
    "options": null,
    "answer": null,
    "concept": "Use n(n+1)/2 with the appropriate index.",
    "solution": "<p>Tₙ₋₁=66 and Tₙ=78. The sum is 144=12².</p><p><strong>Mark scheme.</strong> 1 mark for evaluating both triangle sizes, and 1 for the correct sum and conclusion.</p>"
  },
  {
    "id": "square-test-sq076",
    "section": "C",
    "type": "subjective",
    "marks": 3,
    "difficulty": "medium",
    "competency": "Short answer and reasoning",
    "topic": "Square roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the least multiplier that makes 12 a square, and give the product and its root.",
    "options": null,
    "answer": null,
    "concept": "Identify the odd exponent.",
    "solution": "<p>Factor 12=2²×3. Multiply by 3 to get 36=6². The root is 6.</p><p><strong>Mark scheme.</strong> 1 mark for prime factorisation, 1 for the minimum multiplier, and 1 for the product and its root.</p>"
  },
  {
    "id": "square-test-sq079",
    "section": "C",
    "type": "subjective",
    "marks": 3,
    "difficulty": "medium",
    "competency": "Short answer and reasoning",
    "topic": "Square roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": false,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the least multiplier that makes 99 a square, and give the product and its root.",
    "options": null,
    "answer": null,
    "concept": "Identify the odd exponent.",
    "solution": "<p>Factor 99=3²×11. Multiply by 11 to get 1089=33². The root is 33.</p><p><strong>Mark scheme.</strong> 1 mark for prime factorisation, 1 for the minimum multiplier, and 1 for the product and its root.</p>"
  },
  {
    "id": "square-test-sq082",
    "section": "C",
    "type": "subjective",
    "marks": 3,
    "difficulty": "challenging",
    "competency": "Short answer and reasoning",
    "topic": "Cube roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the least multiplier that makes 675 a perfect cube. Work out its cube root.",
    "options": null,
    "answer": null,
    "concept": "Complete the missing prime in the triplet.",
    "solution": "<p>675=3³×5². Multiply by 5 and take one 3 and one 5, giving cube root 15.</p><p><strong>Mark scheme.</strong> 1 mark for prime factorisation, 1 for the completed triplet, and 1 for the correct cube root.</p>"
  },
  {
    "id": "square-test-sq085",
    "section": "C",
    "type": "subjective",
    "marks": 3,
    "difficulty": "challenging",
    "competency": "Short answer and reasoning",
    "topic": "Cube roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Find the least multiplier that makes 1352 a perfect cube. Work out its cube root.",
    "options": null,
    "answer": null,
    "concept": "Complete the missing prime in the triplet.",
    "solution": "<p>1352=2³×13². Multiply by 13 and take one 2 and one 13, giving cube root 26.</p><p><strong>Mark scheme.</strong> 1 mark for prime factorisation, 1 for the completed triplet, and 1 for the correct cube root.</p>"
  },
  {
    "id": "square-test-sq087",
    "section": "D",
    "type": "subjective",
    "marks": 4,
    "difficulty": "challenging",
    "competency": "Long answer",
    "topic": "Odd and triangular patterns",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Prove that pairing adjacent triangular numbers gives a square, then test it at n=18.",
    "options": null,
    "answer": null,
    "concept": "Add the two formulas with a common denominator.",
    "solution": "<p>Tₙ₋₁+Tₙ=[n(n−1)+n(n+1)]/2=n². At 18 the values are 153 and 171. Their sum is 324=18².</p><p><strong>Mark scheme.</strong> 1 mark for each triangular formula, 1 for algebraic simplification, and 1 for checking the numeric case.</p>"
  },
  {
    "id": "square-test-sq090",
    "section": "D",
    "type": "subjective",
    "marks": 4,
    "difficulty": "challenging",
    "competency": "Long answer",
    "topic": "Odd and triangular patterns",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": false,
    "isCompetency": false,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": false,
    "isPYQ": false,
    "q": "Prove that the n consecutive odd terms beginning at n²−n+1 sum to n³. Illustrate at n=7.",
    "options": null,
    "answer": null,
    "concept": "Average the first and last terms.",
    "solution": "<p>The final term is n²+n−1. The terms&#x27; mean is n², so the total is n³. For n=7 they run from 43 to 55, with sum 7×49=343.</p><p><strong>Mark scheme.</strong> 1 mark for the first term, 1 for the last term, 1 for their average, and 1 for verifying the cube.</p>"
  },
  {
    "id": "square-test-sq099",
    "section": "E",
    "type": "subjective",
    "marks": 4,
    "difficulty": "challenging",
    "competency": "Case study",
    "topic": "Square roots",
    "sourceType": "Original",
    "sourceYear": null,
    "sourceExam": null,
    "isApplication": true,
    "isCompetency": true,
    "isGraphBased": false,
    "isHOTS": true,
    "isCaseBased": true,
    "isPYQ": false,
    "q": "A square garden covers 784 m². (a) Find its side. (b) Find the length of fencing along three sides. (c) A second square has side 1 m longer. Find its extra area.",
    "options": null,
    "answer": null,
    "concept": "Find √784, then compare consecutive squares.",
    "solution": "<p>(a) 28 m because 28²=784. (b) 3×28=84 m. (c) 29²−28²=57 m².</p><p><strong>Mark scheme.</strong> 1 mark for (a), 1 for (b), and 2 for (c), including the calculation and square-unit result.</p>"
  }
];
var TOTAL_MARKS = 40;

  function $(id) { return document.getElementById(id); }
  function esc(s) { return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function ttFrom(s) {
    var m = Math.floor(s / 60);
    var ss = s % 60;
    return (m < 10 ? "0" : "") + m + ":" + (ss < 10 ? "0" : "") + ss;
  }
  function sectionTitle(sid) {
    for (var si = 0; si < SECTIONS.length; si++) { if (SECTIONS[si].id === sid) { return SECTIONS[si].title; } }
    return "";
  }
  function letterFor(q, oi) { return q.type === "ar" ? AR_LETTERS[oi] : MCQ_LETTERS[oi]; }

  var state = {
    answers: {},
    marked: {},
    awarded: {},
    awardedByTopic: {},
    timeLeft: TIME_LIMIT,
    current: 0,
    timerId: null,
    submitted: false,
    finalised: false
  };
  var el = {};
  var firstIndexOfSection = {};

  function answered(q) {
    if (q.type === "mcq" || q.type === "ar") {
      return state.answers[q.id] !== undefined && state.answers[q.id] !== null && state.answers[q.id] !== "";
    }
    return typeof state.answers[q.id] === "string" && state.answers[q.id].trim() !== "";
  }
  function answeredCount() {
    var c = 0;
    for (var i = 0; i < QUESTIONS.length; i++) { if (answered(QUESTIONS[i])) { c++; } }
    return c;
  }
  function unansweredCount() { return TOTAL - answeredCount(); }

  function typeset(scope) {
    if (window.MathJax && MathJax.typesetPromise) {
      try { MathJax.typesetPromise(scope ? [scope] : []).catch(function () { }); } catch (e) { }
    }
  }

  function qMetaHTML(q) {
    var src = q.sourceType === "CBSE PYQ"
      ? '<span class="ct-tag srcp">CBSE PYQ &middot; ' + esc(q.sourceYear) + '</span>'
      : '<span class="ct-tag srco">Original</span>';
    var dif = q.difficulty.charAt(0).toUpperCase() + q.difficulty.slice(1);
    return '<div class="ct-meta">'
      + '<span class="ct-tag sec">Section ' + esc(q.section) + '</span>'
      + '<span class="ct-tag marks">' + q.marks + ' Mark' + (q.marks > 1 ? "s" : "") + '</span>'
      + src
      + '<span class="ct-tag diff">' + esc(dif) + '</span>'
      + '</div>';
  }

  function optionHTML(q, oi) {
    var checked = "";
    if (state.answers[q.id] !== undefined && String(state.answers[q.id]) === String(oi)) { checked = " checked"; }
    return '<label class="ct-o"><input type="radio" name="' + q.id + '" value="' + oi + '"' + checked + '>'
      + '<span class="ct-o-radio"></span><span class="ct-o-key">' + esc(letterFor(q, oi)) + '</span>'
      + '<span class="ct-o-val">' + q.options[oi] + '</span></label>';
  }

  function qBodyHTML(q) {
    var inner = '<div class="ct-qtext">' + q.q + '</div>';
    if (q.type === "mcq" || q.type === "ar") {
      inner += '<div class="ct-opts">';
      for (var oi = 0; oi < q.options.length; oi++) { inner += optionHTML(q, oi); }
      inner += '</div>';
    } else {
      var cur = typeof state.answers[q.id] === "string" ? state.answers[q.id] : "";
      inner += '<label class="ct-ta-label" for="ta-' + q.id + '">Write your answer below. Show all working where asked.</label>'
        + '<textarea class="ct-ta" id="ta-' + q.id + '" rows="7" placeholder="Type your answer and working here">' + esc(cur) + '</textarea>';
    }
    return inner;
  }

  function cardFootHTML(q, i) {
    return '<div class="ct-card-foot">'
      + '<button type="button" class="ct-markbtn ' + (state.marked[q.id] ? "marked" : "") + '" data-markbtn="' + q.id + '">'
      + (state.marked[q.id] ? '<i class="fas fa-flag"></i> Unmark' : '<i class="fas fa-flag"></i> Mark for Review') + '</button>'
      + '<button type="button" class="secondary" data-prev="' + i + '"' + (i === 0 ? " disabled" : "") + '>Previous</button>'
      + '<button type="button" data-next="' + i + '"' + (i === QUESTIONS.length - 1 ? " disabled" : "") + '>Next</button>'
      + '<button type="button" data-submit="' + i + '">Submit Test</button>'
      + '</div>';
  }

  function buildCards() {
    var html = "";
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      html += '<article class="ct-card" id="ctq-' + q.id + '" data-idx="' + i + '" aria-label="Question ' + (i + 1) + '">'
        + qMetaHTML(q) + qBodyHTML(q) + cardFootHTML(q, i) + '</article>';
    }
    el.cards.innerHTML = html;
    for (var j = 0; j < QUESTIONS.length; j++) { wireCard(QUESTIONS[j]); }
    updateProgress();
    typeset(el.cards);
  }

  function wireCard(q) {
    var card = $('ctq-' + q.id);
    if (!card) { return; }
    var inputs = card.querySelectorAll('input[type="radio"]');
    for (var k = 0; k < inputs.length; k++) {
      inputs[k].addEventListener('change', function (ev) {
        state.answers[q.id] = ev.target.value;
        updateProgress(); updatePalette();
      });
    }
    var ta = $('ta-' + q.id);
    if (ta) {
      ta.addEventListener('input', function () {
        state.answers[q.id] = ta.value;
        updateProgress(); updatePalette();
      });
    }
    var mb = card.querySelector('[data-markbtn]');
    if (mb) { mb.addEventListener('click', function () { toggleMark(q.id); }); }
    var prev = card.querySelector('[data-prev]');
    if (prev) { prev.addEventListener('click', function () { showQ(Number(prev.getAttribute('data-prev'))); }); }
    var next = card.querySelector('[data-next]');
    if (next) { next.addEventListener('click', function () { showQ(Number(next.getAttribute('data-next'))); }); }
    var sub = card.querySelector('[data-submit]');
    if (sub) { sub.addEventListener('click', function () { requestSubmit(); }); }
  }

  function buildPalette() {
    var html = "";
    for (var si = 0; si < SECTIONS.length; si++) {
      html += '<div class="ct-pal-sec">Section ' + SECTIONS[si].id + '</div>';
      for (var i = 0; i < QUESTIONS.length; i++) {
        if (QUESTIONS[i].section === SECTIONS[si].id) {
          html += '<button type="button" class="ct-pal-btn" data-goto="' + i + '" aria-label="Go to question ' + (i + 1) + '">' + (i + 1) + '<span class="ct-pal-dot"></span></button>';
        }
      }
    }
    el.palGrid.innerHTML = html;
    var btns = el.palGrid.querySelectorAll('[data-goto]');
    for (var b = 0; b < btns.length; b++) {
      btns[b].addEventListener('click', function () { showQ(Number(this.getAttribute('data-goto'))); });
    }
    updatePalette();
  }

  function updatePalette() {
    var btns = el.palGrid.querySelectorAll('[data-goto]');
    for (var i = 0; i < btns.length; i++) {
      var idx = Number(btns[i].getAttribute('data-goto'));
      var q = QUESTIONS[idx];
      var cls = "ct-pal-btn";
      if (answered(q)) { cls += " ans"; }
      if (state.marked[q.id]) { cls += " mark"; }
      if (idx === state.current) { cls += " cur"; }
      btns[i].className = cls;
    }
  }

  function updateProgress() {
    var n = answeredCount();
    var pct = Math.round((n / TOTAL) * 100);
    el.progFill.style.width = pct + "%";
    el.progTrack.setAttribute('aria-valuenow', String(n));
    el.counter.textContent = "Question " + (state.current + 1) + " of " + TOTAL;
  }

  function showQ(i) {
    if (i < 0 || i >= QUESTIONS.length) { return; }
    state.current = i;
    var cards = el.cards.querySelectorAll('.ct-card');
    for (var c = 0; c < cards.length; c++) { cards[c].classList.remove('is-active'); }
    var card = $('ctq-' + QUESTIONS[i].id);
    if (card) { card.classList.add('is-active'); }
    var prev = card.querySelector('[data-prev]');
    var next = card.querySelector('[data-next]');
    if (prev) { prev.disabled = (i === 0); }
    if (next) { next.disabled = (i === QUESTIONS.length - 1); }
    updateProgress();
    updatePalette();
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { }
  }

  function toggleMark(qid) {
    state.marked[qid] = !state.marked[qid];
    var mb = el.cards.querySelector('[data-markbtn="' + qid + '"]');
    if (mb) {
      mb.classList.toggle('marked', state.marked[qid]);
      mb.innerHTML = state.marked[qid]
        ? '<i class="fas fa-flag"></i> Unmark'
        : '<i class="fas fa-flag"></i> Mark for Review';
    }
    updatePalette();
  }

  function firstQOfSection(sid) {
    for (var i = 0; i < QUESTIONS.length; i++) { if (QUESTIONS[i].section === sid) { return i; } }
    return 0;
  }

  function wireChips() {
    var chips = document.querySelectorAll('.ct-chip');
    for (var i = 0; i < chips.length; i++) {
      chips[i].addEventListener('click', function () {
        showQ(firstQOfSection(this.getAttribute('data-sec')));
      });
    }
  }

  function renderTimer() {
    el.timerText.textContent = "Time Left: " + ttFrom(state.timeLeft);
    el.timer.classList.toggle('warn', state.timeLeft <= 300);
    el.timer.classList.toggle('crit', state.timeLeft <= 60);
  }

  function announce(msg) {
    if (el.timerLive) { el.timerLive.textContent = msg; }
  }

  function tick() {
    state.timeLeft--;
    if (state.timeLeft < 0) { state.timeLeft = 0; }
    renderTimer();
    if (state.timeLeft === 300) { announce("Time left: 5 minutes."); }
    if (state.timeLeft === 60) { announce("Time left: 1 minute."); }
    if (state.timeLeft === 0) {
      if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
      submitTest(true);
    }
  }

  function startTimer() {
    if (state.timerId) { return; }
    state.timerId = setInterval(tick, 1000);
  }

  function stopTimer() {
    if (state.timerId) { clearInterval(state.timerId); state.timerId = null; }
  }

  function showView(name) {
    var views = ["startView", "testView", "reviewView", "resultView"];
    for (var i = 0; i < views.length; i++) {
      var v = $(views[i]);
      if (v) { v.classList.toggle('is-active', views[i] === name); }
    }
  }

  function startTest() {
    showView('testView');
    renderTimer();
    startTimer();
    showQ(0);
  }

  var dlg;
  function ensureDialog() {
    if (dlg) { return; }
    dlg = document.createElement('dialog');
    dlg.id = 'ctDialog';
    dlg.innerHTML = '<div class="ct-modal-body" id="ctDlgBody"></div>';
    document.body.appendChild(dlg);
  }
  function openDialog(title, msgHTML, okLabel, onOk) {
    ensureDialog();
    dlg.innerHTML = '<div class="ct-modal-body"><h3>' + esc(title) + '</h3><p>' + msgHTML + '</p>'
      + '<div class="ct-modal-actions"><button type="button" id="dlgOk">' + esc(okLabel) + '</button>'
      + '<button type="button" class="secondary" id="dlgCancel">Cancel</button></div></div>';
    var ok = dlg.querySelector('#dlgOk');
    var cancel = dlg.querySelector('#dlgCancel');
    ok.addEventListener('click', function () { dlg.close(); onOk(); });
    cancel.addEventListener('click', function () { dlg.close(); });
    try { dlg.showModal(); } catch (e) { }
  }

  function requestSubmit() {
    if (state.finalised) { return; }
    var un = unansweredCount();
    var msg;
    if (un > 0) {
      msg = 'You have <strong>' + un + '</strong> unanswered question' + (un > 1 ? "s" : "") + '. Unanswered questions score 0 marks. You can cancel to go back and answer them.';
    } else {
      msg = 'You have answered all ' + TOTAL + ' questions.';
    }
    openDialog('Submit test?', msg + '<br>After submitting you will review the solutions and award yourself marks for the subjective sections.', 'Submit Test', function () { submitTest(false); });
  }

  function submitTest(auto) {
    if (state.submitted && !auto) { return; }
    stopTimer();
    state.submitted = true;
    buildReview();
    showView('reviewView');
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { }
  }

  function exactQuestion(q) {
    return typeof q.exact === 'string' && typeof window.VyasaAlgebra?.equivalent === 'function';
  }

  function correctAutomaticAnswer(q) {
    if (!exactQuestion(q)) return Number(state.answers[q.id]) === q.answer;
    try { return window.VyasaAlgebra.equivalent(state.answers[q.id], q.exact); }
    catch (_) { return false; }
  }

  function reviewStatus(q) {
    if (!answered(q)) { return { cls: "na", label: "Not answered" }; }
    if (q.type === "mcq" || q.type === "ar" || exactQuestion(q)) {
      return correctAutomaticAnswer(q) ? { cls: "ok", label: "Correct" } : { cls: "no", label: "Incorrect" };
    }
    return { cls: "sc", label: "Self-check" };
  }

  function reviewCardHTML(q, i) {
    var st = reviewStatus(q);
    var html = '<div class="ct-rv" id="ctrv-' + q.id + '">'
      + '<div class="ct-rv-head">Q' + (i + 1) + ' <span class="ct-rv-status ' + st.cls + '">' + st.label + '</span>'
      + ' <span class="ct-tag sec">Section ' + esc(q.section) + '</span>'
      + ' <span class="ct-tag marks">' + q.marks + ' mark' + (q.marks > 1 ? "s" : "") + '</span></div>'
      + '<div class="ct-rv-q">' + q.q + '</div>';
    if (q.type === "mcq" || q.type === "ar") {
      if (answered(q)) {
        var a = Number(state.answers[q.id]);
        html += '<div class="ct-rv-row"><span class="ct-rv-label">Your answer:</span><div class="ct-rv-ans">' + esc(letterFor(q, a)) + '. ' + q.options[a] + '</div></div>';
      }
      html += '<div class="ct-rv-row"><span class="ct-rv-label">Correct answer:</span><div class="ct-rv-ans">' + esc(letterFor(q, q.answer)) + '. ' + q.options[q.answer] + '</div></div>';
    } else {
      if (answered(q)) {
        html += '<div class="ct-rv-row"><span class="ct-rv-label">Your answer:</span><div class="ct-rv-ans">' + esc(state.answers[q.id]) + '</div></div>';
      }
      if (exactQuestion(q)) {
        html += '<div class="ct-rv-row"><span class="ct-rv-label">Accepted form:</span><div class="ct-rv-ans">' + esc(q.exact) + '</div></div>';
      }
      var topicParts = chapterConfig.topicNames && q.topicMarks ? Object.keys(q.topicMarks) : [];
      if (exactQuestion(q)) {
        // The exact expression is scored automatically.
      } else if (topicParts.length > 1) {
        var saved = state.awardedByTopic[q.id] || {};
        topicParts.forEach(function(part) {
          var max = q.topicMarks[part];
          var id = 'aw-' + q.id + '-' + part;
          html += '<div class="ct-selfsel"><label for="' + id + '">Award marks for ' + esc(chapterConfig.topicNames[part]) + ':</label>'
            + '<select id="' + id + '" data-award-question="' + q.id + '" data-award-topic="' + part + '">';
          for (var i = 0; i <= max; i++) {
            html += '<option value="' + i + '"' + (i === (saved[part] || 0) ? ' selected' : '') + '>' + i + ' / ' + max + '</option>';
          }
          html += '</select></div>';
        });
      } else {
        var sel = state.awarded[q.id] !== undefined ? Number(state.awarded[q.id]) : 0;
        html += '<div class="ct-selfsel"><label for="aw-' + q.id + '">Award yourself marks (out of ' + q.marks + '):</label><select id="aw-' + q.id + '">';
        for (var m = 0; m <= q.marks; m++) {
          html += '<option value="' + m + '"' + (m === sel ? " selected" : "") + '>' + m + ' / ' + q.marks + '</option>';
        }
        html += '</select></div>';
      }
    }
    html += '<div class="ct-rv-sol"><span class="ct-rv-label">Model solution &amp; mark scheme</span>' + q.solution + '</div>';
    html += '</div>';
    return html;
  }

  function buildReview() {
    var auto = 0, inc = 0, unansA = 0;
    var hasExact = QUESTIONS.some(exactQuestion);
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      if (q.type === "mcq" || q.type === "ar" || exactQuestion(q)) {
        if (!answered(q)) { unansA++; }
        else if (correctAutomaticAnswer(q)) { auto++; }
        else { inc++; }
      }
    }
    el.reviewSummary.innerHTML = '<div class="ct-rs-line">' + (hasExact ? 'Multiple-choice and exact-answer questions' : 'Section A') + ' auto-scoring: <strong>' + auto + '</strong> correct, <strong>' + inc + '</strong> incorrect' + (unansA ? ', <strong>' + unansA + '</strong> unanswered' : '') + '.</div>'
      + '<div class="ct-rs-line">For the remaining written questions, compare your answer with the model solution and award marks using the marking scheme.</div>';
    var list = "";
    for (var j = 0; j < QUESTIONS.length; j++) { list += reviewCardHTML(QUESTIONS[j], j); }
    el.reviewList.innerHTML = list;
    wireReview();
    typeset(el.reviewList);
  }

  function wireReview() {
    var selfs = el.reviewList.querySelectorAll('.ct-selfsel select');
    for (var i = 0; i < selfs.length; i++) {
      (function (sel) {
        sel.addEventListener('change', function () {
          var id = sel.dataset.awardQuestion || sel.id.replace('aw-', '');
          if (sel.dataset.awardTopic) {
            var parts = state.awardedByTopic[id] || {};
            parts[sel.dataset.awardTopic] = Number(sel.value);
            state.awardedByTopic[id] = parts;
            state.awarded[id] = Object.values(parts).reduce(function(sum, value) { return sum + value; }, 0);
          } else {
            state.awarded[id] = Number(sel.value);
          }
        });
      })(selfs[i]);
    }
  }

  function finaliseResults() {
    state.finalised = true;
    var autoMarks = 0, selfMarks = 0, cor = 0, inc = 0, una = 0;
    for (var i = 0; i < QUESTIONS.length; i++) {
      var q = QUESTIONS[i];
      if (q.type === "mcq" || q.type === "ar" || exactQuestion(q)) {
        if (!answered(q)) { una++; }
        else if (correctAutomaticAnswer(q)) { autoMarks += q.marks; cor++; }
        else { inc++; }
      } else {
        if (!answered(q)) { una++; }
        else {
          var aw = state.awarded[q.id] !== undefined ? Number(state.awarded[q.id]) : 0;
          selfMarks += aw;
        }
      }
    }
    var total = autoMarks + selfMarks;
    var pct = Math.round((total / TOTAL_MARKS) * 100);
    showResult(total, pct, autoMarks, selfMarks, cor, inc, una);
  }

  function showResult(score, pct, autoMarks, selfMarks, cor, inc, una) {
    var band, msg;
    if (pct >= 85) { band = '<span class="ct-band exc">Excellent</span>'; msg = 'Outstanding work! Your grasp of the chapter is very strong. Revise any small slips, then move on to the next chapter.'; }
    else if (pct >= 70) { band = '<span class="ct-band vg">Very Good</span>'; msg = 'Great effort. A quick revision of the questions you missed will take you to excellence.'; }
    else if (pct >= 55) { band = '<span class="ct-band gd">Good</span>'; msg = 'A solid attempt. Go back to the chapter Notes and rework the questions you missed before retrying the test.'; }
    else if (pct >= 35) { band = '<span class="ct-band ni">Needs Improvement</span>'; msg = 'You need more practice. Re-read the Notes, attempt the Practice Paper, then retry this test.'; }
    else { band = '<span class="ct-band sp">Start Again</span>'; msg = 'Do not be discouraged. Revise the chapter thoroughly, work through the Practice Paper step by step, and then come back to this test.'; }
    var timeUsed = TIME_LIMIT - state.timeLeft;
    var chips = '';
    var autoTotal = QUESTIONS.reduce(function(sum, q) {
      return sum + (q.type === 'mcq' || q.type === 'ar' || exactQuestion(q) ? q.marks : 0);
    }, 0);
    var selfTotal = TOTAL_MARKS - autoTotal;
    chips += '<div class="ct-rchip good"><div class="ct-rn">' + autoMarks + ' / ' + autoTotal + '</div><div class="ct-rl">Automatically scored</div></div>';
    chips += '<div class="ct-rchip"><div class="ct-rn">' + selfMarks + ' / ' + selfTotal + '</div><div class="ct-rl">Self-assessed</div></div>';
    chips += '<div class="ct-rchip good"><div class="ct-rn">' + cor + '</div><div class="ct-rl">Correct (auto)</div></div>';
    chips += '<div class="ct-rchip warn"><div class="ct-rn">' + inc + '</div><div class="ct-rl">Incorrect (auto)</div></div>';
    chips += '<div class="ct-rchip ' + (una > 0 ? "warn" : "good") + '"><div class="ct-rn">' + una + '</div><div class="ct-rl">Unanswered</div></div>';
    chips += '<div class="ct-rchip"><div class="ct-rn">' + ttFrom(timeUsed) + '</div><div class="ct-rl">Time taken</div></div>';
    $('ctScore').textContent = score + ' / 40';
    $('ctPct').textContent = pct + '%';
    $('ctBand').innerHTML = band;
    $('ctMsg').textContent = msg;
    $('ctResultNote').innerHTML = 'Automatic score: ' + autoMarks + '/' + autoTotal + '. Self-assessed score: ' + selfMarks + '/' + selfTotal + '.';
    $('ctResultGrid').innerHTML = chips;
    if (chapterConfig.topicNames) {
      var totals = {};
      var subtopicsToRevisit = new Set();
      QUESTIONS.forEach(function(q) {
        var ids = Object.keys(q.topicMarks || {});
        ids.forEach(function(id) {
          if (!totals[id]) totals[id] = [0, 0];
          totals[id][1] += q.topicMarks[id];
          var earned = 0;
          if (answered(q)) {
            if (q.type === 'mcq' || q.type === 'ar' || exactQuestion(q)) earned = correctAutomaticAnswer(q) ? q.topicMarks[id] : 0;
            else if (ids.length === 1) earned = Number(state.awarded[q.id] || 0);
            else earned = (state.awardedByTopic[q.id] || {})[id] || 0;
          }
          totals[id][0] += earned;
          if (earned < q.topicMarks[id] && chapterConfig.subtopics) {
            (q.subtopicIds || []).filter(function(subtopic) {
              return subtopic.startsWith(id + '.');
            }).forEach(function(subtopic) { subtopicsToRevisit.add(subtopic); });
          }
        });
      });
      var report = $('testTopicResults');
      var revision = Object.keys(totals).filter(function(id) { return totals[id][0] < totals[id][1]; });
      var summary = Object.keys(chapterConfig.topicNames).map(function(id) {
        return chapterConfig.topicNames[id] + ' ' + totals[id].join('/');
      }).join(' · ');
      report.textContent = summary + (revision.length ? ' · Review: ' + revision.map(function(id) {
        return chapterConfig.topicNames[id];
      }).join(', ') : '');
      var diagnostic = $('testSubtopicResults');
      if (diagnostic && chapterConfig.subtopics) {
        diagnostic.textContent = subtopicsToRevisit.size
          ? 'Revisit the subtopics associated with missed marks: ' + Array.from(subtopicsToRevisit, function(id) { return chapterConfig.subtopics[id]; }).join('; ') + '.'
          : 'Full marks across the assessed topics.';
      }
    } else {
      var byTopic = {};
      QUESTIONS.forEach(function(q) {
        if (!byTopic[q.topic]) byTopic[q.topic] = [0,0];
        byTopic[q.topic][1] += q.marks;
        if (answered(q)) {
          byTopic[q.topic][0] += q.type === "mcq" ? (Number(state.answers[q.id]) === q.answer ? q.marks : 0) : Number(state.awarded[q.id] || 0);
        }
      });
      $('testTopicResults').textContent = Object.keys(byTopic).map(function(topic) {
        return topic + " " + byTopic[topic].join("/");
      }).join(" · ");
    }
    showView('resultView');
    try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { }
  }

  function backToTest() {
    state.submitted = false;
    state.finalised = false;
    showView('testView');
    renderTimer();
    startTimer();
    showQ(state.current);
  }

  function init() {
    el.counter = $('ctCounter');
    el.timer = $('ctTimer');
    el.timerText = $('ctTimerText');
    el.timerLive = $('ctTimerLive');
    el.progTrack = $('ctProgTrack');
    el.progFill = $('ctProgFill');
    el.cards = $('ctCards');
    el.palGrid = $('ctPalGrid');
    el.reviewSummary = $('ctReviewSummary');
    el.reviewList = $('ctReviewList');
    buildCards();
    buildPalette();
    wireChips();
    $('btnStart').addEventListener('click', startTest);
    $('btnFinalise').addEventListener('click', finaliseResults);
    $('btnBackToTest').addEventListener('click', backToTest);
    $('btnReviewAgain').addEventListener('click', function () { showView('reviewView'); try { window.scrollTo({ top: 0, behavior: "smooth" }); } catch (e) { } });
    $('btnRetry').addEventListener('click', function () { window.location.reload(); });
    showView('startView');
    renderTimer();
  }

  if (document.readyState === "loading") {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
