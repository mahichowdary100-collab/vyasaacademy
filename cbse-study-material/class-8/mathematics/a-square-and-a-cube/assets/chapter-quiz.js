(function () {
  "use strict";
  var chapterConfig = window.VyasaChapterQuiz || {};

  var TOTAL = chapterConfig.length || 30;
  var TIME_LIMIT = chapterConfig.seconds || 1800;

  var QUESTIONS = chapterConfig.questions || [
  {
    "id": "q1",
    "topic": "Square numbers",
    "difficulty": "Easy",
    "correct": "a"
  },
  {
    "id": "q2",
    "topic": "Square numbers",
    "difficulty": "Easy",
    "correct": "d"
  },
  {
    "id": "q3",
    "topic": "Square numbers",
    "difficulty": "Easy",
    "correct": "c"
  },
  {
    "id": "q4",
    "topic": "Square numbers",
    "difficulty": "Easy",
    "correct": "b"
  },
  {
    "id": "q5",
    "topic": "Square numbers",
    "difficulty": "Easy",
    "correct": "a"
  },
  {
    "id": "q6",
    "topic": "Odd and triangular patterns",
    "difficulty": "Medium",
    "correct": "d"
  },
  {
    "id": "q7",
    "topic": "Odd and triangular patterns",
    "difficulty": "Medium",
    "correct": "c"
  },
  {
    "id": "q8",
    "topic": "Odd and triangular patterns",
    "difficulty": "Medium",
    "correct": "b"
  },
  {
    "id": "q9",
    "topic": "Odd and triangular patterns",
    "difficulty": "Medium",
    "correct": "a"
  },
  {
    "id": "q10",
    "topic": "Odd and triangular patterns",
    "difficulty": "Medium",
    "correct": "d"
  },
  {
    "id": "q11",
    "topic": "Square roots",
    "difficulty": "Medium",
    "correct": "c"
  },
  {
    "id": "q12",
    "topic": "Square roots",
    "difficulty": "Medium",
    "correct": "b"
  },
  {
    "id": "q13",
    "topic": "Square roots",
    "difficulty": "Medium",
    "correct": "a"
  },
  {
    "id": "q14",
    "topic": "Square roots",
    "difficulty": "Medium",
    "correct": "d"
  },
  {
    "id": "q15",
    "topic": "Square roots",
    "difficulty": "Medium",
    "correct": "c"
  },
  {
    "id": "q16",
    "topic": "Square roots",
    "difficulty": "Challenging",
    "correct": "b"
  },
  {
    "id": "q17",
    "topic": "Cubic numbers",
    "difficulty": "Easy",
    "correct": "a"
  },
  {
    "id": "q18",
    "topic": "Cubic numbers",
    "difficulty": "Easy",
    "correct": "d"
  },
  {
    "id": "q19",
    "topic": "Cubic numbers",
    "difficulty": "Easy",
    "correct": "c"
  },
  {
    "id": "q20",
    "topic": "Cubic numbers",
    "difficulty": "Easy",
    "correct": "b"
  },
  {
    "id": "q21",
    "topic": "Cubic numbers",
    "difficulty": "Easy",
    "correct": "a"
  },
  {
    "id": "q22",
    "topic": "Cube roots",
    "difficulty": "Medium",
    "correct": "d"
  },
  {
    "id": "q23",
    "topic": "Cube roots",
    "difficulty": "Challenging",
    "correct": "c"
  },
  {
    "id": "q24",
    "topic": "Cube roots",
    "difficulty": "Challenging",
    "correct": "b"
  },
  {
    "id": "q25",
    "topic": "Cube roots",
    "difficulty": "Challenging",
    "correct": "a"
  },
  {
    "id": "q26",
    "topic": "Cube roots",
    "difficulty": "Challenging",
    "correct": "d"
  },
  {
    "id": "q27",
    "topic": "Taxicab and differences",
    "difficulty": "Medium",
    "correct": "c"
  },
  {
    "id": "q28",
    "topic": "Taxicab and differences",
    "difficulty": "Challenging",
    "correct": "b"
  },
  {
    "id": "q29",
    "topic": "Taxicab and differences",
    "difficulty": "Challenging",
    "correct": "a"
  },
  {
    "id": "q30",
    "topic": "Taxicab and differences",
    "difficulty": "Challenging",
    "correct": "d"
  }
];

  var EXPLANATIONS = chapterConfig.explanations || {
  "q1": "11×11=121. Answer: 121.",
  "q2": "14×14=196. Answer: 196.",
  "q3": "16×16=256. Answer: 256.",
  "q4": "18×18=324. Answer: 324.",
  "q5": "24×24=576. Answer: 576.",
  "q6": "The last term is 2×6−1. There are 6 terms, so the sum is 6². Answer: 36.",
  "q7": "The last term is 2×9−1. There are 9 terms, so the sum is 9². Answer: 81.",
  "q8": "The last term is 2×13−1. There are 13 terms, so the sum is 13². Answer: 169.",
  "q9": "The last term is 2×17−1. There are 17 terms, so the sum is 17². Answer: 289.",
  "q10": "The last term is 2×22−1. There are 22 terms, so the sum is 22². Answer: 484.",
  "q11": "12²=144. The principal root is positive. Answer: 12.",
  "q12": "15²=225. The principal root is positive. Answer: 15.",
  "q13": "19²=361. The principal root is positive. Answer: 19.",
  "q14": "23²=529. The principal root is positive. Answer: 23.",
  "q15": "27²=729. The principal root is positive. Answer: 27.",
  "q16": "31²=961. The principal root is positive. Answer: 31.",
  "q17": "Each layer has 9 blocks, and there are 3 layers. Answer: 27.",
  "q18": "Each layer has 25 blocks, and there are 5 layers. Answer: 125.",
  "q19": "Each layer has 49 blocks, and there are 7 layers. Answer: 343.",
  "q20": "Each layer has 81 blocks, and there are 9 layers. Answer: 729.",
  "q21": "Each layer has 144 blocks, and there are 12 layers. Answer: 1728.",
  "q22": "(-5)³=-125. Answer: -5.",
  "q23": "(-8)³=-512. Answer: -8.",
  "q24": "(11)³=1331. Answer: 11.",
  "q25": "(13)³=2197. Answer: 13.",
  "q26": "(18)³=5832. Answer: 18.",
  "q27": "8+4096 equals 729+3375. Answer: 4104.",
  "q28": "4³,5³,6³ give first differences 61 and 91. Their difference is 30. Answer: 30.",
  "q29": "Subtract 1 and divide by 2. Answer: 37.",
  "q30": "13832−8=13824=24³. Answer: 24."
};

  var form = document.getElementById("quizForm");
  var quizView = document.getElementById("quizView");
  var resultView = document.getElementById("resultView");
  var reviewView = document.getElementById("reviewView");
  var counterEl = document.getElementById("quizCounter");
  var timerEl = document.getElementById("quizTimer");
  var timerText = document.getElementById("quizTimerText");
  var timerLive = document.getElementById("timerLive");
  var progressFill = document.getElementById("progressFill");
  var progressBar = document.getElementById("progressBar");
  var progressText = document.getElementById("progressText");
  var explanations = document.getElementById("explanations");
  var confirmDialog = document.createElement("dialog");
  confirmDialog.id = "confirmDialog";
  confirmDialog.innerHTML =
    '<div class="modal-body">' +
      '<h3>Unanswered questions</h3>' +
      '<p id="confirmMsg">Some questions are unanswered. Do you want to submit the quiz?</p>' +
      '<div class="modal-actions">' +
        '<button type="button" class="secondary" id="confirmContinue">Continue Quiz</button>' +
        '<button type="button" id="confirmSubmit">Submit Quiz</button>' +
      '</div>' +
    '</div>';
  document.body.appendChild(confirmDialog);

  var cards = [];
  for (var i = 0; i < TOTAL; i++) {
    cards.push(document.getElementById(QUESTIONS[i].id));
  }

  var timeLeft = TIME_LIMIT;
  var timerId = null;
  var submitted = false;
  var currentIndex = 0;

  function shuffle(arr) {
    for (var i = arr.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
    }
    return arr;
  }

  function letter(idx) { return "ABCD".charAt(idx); }

  function orderQuestions() {
    var ordered = shuffle(cards.slice());
    ordered.forEach(function (card) { form.appendChild(card); });
    ordered.forEach(function (card, idx) {
      var num = card.querySelector(".q-num");
      if (num) num.textContent = "Question " + (idx + 1);
    });
  }

  function shuffleOptions(card) {
    var opts = Array.prototype.slice.call(card.querySelectorAll(".opt"));
    shuffle(opts);
    opts.forEach(function (el) { card.appendChild(el); });
    opts.forEach(function (el, idx) {
      var key = el.querySelector(".opt-key");
      if (key) key.textContent = letter(idx);
    });
  }

  function resetAnswers() {
    flagged.clear();
    var radios = form.querySelectorAll('input[type="radio"]');
    for (var i = 0; i < radios.length; i++) radios[i].checked = false;
  }


  var flagged = new Set(), flagButton = document.getElementById("quizFlag"), jump = document.getElementById("quizJump");
  var resultKey = chapterConfig.key || "vyasa:class8:square-cube:quiz";
  try {
    var prior = JSON.parse(localStorage.getItem(resultKey));
    if (prior && Number.isInteger(prior.score)) document.getElementById("quizPrevious").textContent = "Last score: " + prior.score + " / 30";
  } catch (error) { /* Storage is optional. */ }
  for(var position=0;position<TOTAL;position++) jump.add(new Option(String(position+1),String(position)));
  function showFlags() {
    jump.value = String(currentIndex);
    jump.querySelectorAll("option").forEach(function (option,i) {
      option.textContent = String(i+1) + (flagged.has(cards[i].id) ? " · review" : "");
    });
    var active=flagged.has(cards[currentIndex].id);
    flagButton.setAttribute("aria-pressed",String(active));
    flagButton.textContent=active?"Remove review flag":"Mark for review";
  }
  jump.addEventListener("change",function() { showCard(Number(jump.value)); });
  flagButton.addEventListener("click",function() {
    var id=cards[currentIndex].id;
    if(flagged.has(id)) flagged.delete(id); else flagged.add(id);
    showFlags();
  });
  function showCard(idx) {
    cards.forEach(function (c, i) { c.classList.toggle("is-active", i === idx); });
    currentIndex = idx;
    showFlags();
    counterEl.textContent = "Question " + (idx + 1) + " of " + TOTAL;
    progressFill.style.width = ((idx) / TOTAL * 100) + "%";
    progressBar.setAttribute("aria-valuenow", String(idx + 1));
    progressText.textContent = "At question " + (idx + 1) + " of " + TOTAL;
  }

  function updateTimerDisplay() {
    var m = Math.floor(timeLeft / 60);
    var s = timeLeft % 60;
    timerText.textContent = "Time Remaining: " + String(m).padStart(2, "0") + ":" + String(s).padStart(2, "0");
    if (timeLeft === 60) timerLive.textContent = "Less than one minute remaining.";
    if (timeLeft <= 60) timerEl.classList.add("warn");
  }

  function startTimer() {
    if (timerId) clearInterval(timerId);
    timeLeft = TIME_LIMIT;
    updateTimerDisplay();
    timerId = setInterval(function () {
      timeLeft--;
      updateTimerDisplay();
      if (timeLeft <= 0) {
        clearInterval(timerId);
        submitQuiz(true);
      }
    }, 1000);
  }

  function gatherResults() {
    var correct = 0, incorrect = 0, unanswered = 0;
    QUESTIONS.forEach(function (q) {
      var checked = form.querySelector('input[name="' + q.id + '"]:checked');
      if (!checked) unanswered++;
      else if (checked.value === q.correct) correct++;
      else incorrect++;
    });
    return { correct: correct, incorrect: incorrect, unanswered: unanswered };
  }

  function messageFor(pct) {
    if (pct >= 90) return chapterConfig.excellent || "Excellent! You have a strong understanding of squares and cubes.";
    if (pct >= 75) return "Very Good! Review a few concepts and keep practising.";
    if (pct >= 50) return "Good attempt. Revise the important concepts and try again.";
    return "Review the chapter notes and attempt the quiz again.";
  }

  function showResult() {
    var r = gatherResults();
    var score = r.correct;
    var breakdown = {};
    QUESTIONS.forEach(function(q) {
      var checked=form.querySelector('input[name="' + q.id + '"]:checked');
      if (!breakdown[q.topic]) breakdown[q.topic] = [0,0];
      breakdown[q.topic][1]++;
      if (checked && checked.value === q.correct) breakdown[q.topic][0]++;
    });
    document.getElementById("quizTopicResults").textContent = Object.keys(breakdown).map(function(topic) {
      return topic + " " + breakdown[topic].join("/");
    }).join(" · ");
    try { localStorage.setItem(resultKey,JSON.stringify({score:score})); } catch (error) { /* Storage is optional. */ }
    var pct = Math.round((score / TOTAL) * 100);
    document.getElementById("resScore").textContent = score + " / " + TOTAL;
    document.getElementById("resPct").textContent = pct + "%";
    document.getElementById("resMsg").textContent = messageFor(pct);
    document.getElementById("resTotal").textContent = TOTAL;
    document.getElementById("resCorrect").textContent = r.correct;
    document.getElementById("resIncorrect").textContent = r.incorrect;
    document.getElementById("resUnanswered").textContent = r.unanswered;
    quizView.classList.remove("is-active");
    reviewView.classList.remove("is-active");
    resultView.classList.add("is-active");
    quizView.style.display = "none";
    resultView.style.display = "block";
    reviewView.style.display = "none";
    quizView.closest(".sm-page").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function buildReview() {
    explanations.innerHTML = "";
    cards.forEach(function (card) {
      var q = questionById(card.id);
      var checked = card.querySelector('input[type="radio"]:checked');
      var yourVal = checked ? checked.value : null;
      var isCorrect = yourVal === q.correct;
      var yourLetter = yourVal ? optionLetter(card, yourVal) : "Not answered";
      var correctLetter = optionLetter(card, q.correct);

      var wrap = document.createElement("div");
      wrap.className = "exp-card";
      wrap.dataset.answerCorrect = String(isCorrect);

      var head = document.createElement("div");
      head.className = "exp-head";
      head.textContent = "Question " + card.dataset.number;

      var state = document.createElement("span");
      state.className = "exp-state " + (isCorrect ? "ok" : "no");
      state.textContent = isCorrect ? "\u2713 Correct" : (yourVal === null ? "\u2013 Not answered" : "\u2717 Incorrect");
      state.setAttribute("aria-label", isCorrect ? "Correct" : (yourVal === null ? "Not answered" : "Incorrect"));
      head.appendChild(state);

      var qtext = document.createElement("div");
      qtext.className = "exp-row";
      var qlabel = document.createElement("span");
      qlabel.className = "exp-label";
      qlabel.textContent = "Question: ";
      qtext.appendChild(qlabel);
      qtext.appendChild(card.querySelector(".q-text").cloneNode(true));

      var yrow = document.createElement("div");
      yrow.className = "exp-row";
      var ylabel = document.createElement("span");
      ylabel.className = "exp-label";
      ylabel.textContent = "Your Answer: ";
      yrow.appendChild(ylabel);
      yrow.appendChild(document.createTextNode(yourLetter));

      var crow = document.createElement("div");
      crow.className = "exp-row";
      var clabel = document.createElement("span");
      clabel.className = "exp-label";
      clabel.textContent = "Correct Answer: ";
      crow.appendChild(clabel);
      crow.appendChild(document.createTextNode(correctLetter));

      var note = document.createElement("div");
      note.className = "exp-note";
      var nlabel = document.createElement("span");
      nlabel.className = "exp-label";
      nlabel.textContent = "Explanation: ";
      note.appendChild(nlabel);
      note.appendChild(document.createTextNode(EXPLANATIONS[q.id] || ""));

      wrap.appendChild(head);
      wrap.appendChild(qtext);
      wrap.appendChild(yrow);
      wrap.appendChild(crow);
      wrap.appendChild(note);
      explanations.appendChild(wrap);

      var correctEl = card.querySelector('.opt input[value="' + q.correct + '"]');
      if (correctEl && correctEl.parentNode) correctEl.parentNode.classList.add("answered-correct");
      if (checked && checked.value !== q.correct) {
        checked.parentNode.classList.add("answered-wrong");
      }
    });
    quizView.style.display = "none";
    resultView.style.display = "none";
    reviewView.style.display = "block";
    document.getElementById("quizApp").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function questionById(id) {
    for (var i = 0; i < QUESTIONS.length; i++) {
      if (QUESTIONS[i].id === id) return QUESTIONS[i];
    }
    return null;
  }

  function optionLetter(card, value) {
    var opts = Array.prototype.slice.call(card.querySelectorAll(".opt"));
    for (var i = 0; i < opts.length; i++) {
      if (opts[i].querySelector("input").value === value) return "ABCD".charAt(i);
    }
    return "";
  }

  function requestSubmit() {
    var r = gatherResults();
    if (r.unanswered > 0) {
      document.getElementById("confirmMsg").textContent =
        r.unanswered + " question(s) are unanswered. Do you want to submit the quiz?";
      confirmDialog.showModal();
    } else {
      submitQuiz(false);
    }
  }

  function submitQuiz(auto) {
    if (submitted) return;
    submitted = true;
    if (timerId) clearInterval(timerId);
    showResult();
  }

  function retry() {
    submitted = false;
    resetAnswers();
    cards.forEach(function (card) {
      card.querySelectorAll(".opt").forEach(function (o) {
        o.classList.remove("answered-correct", "answered-wrong");
        o.querySelector("input").disabled = false;
      });
    });
    orderQuestions();
    cards.forEach(shuffleOptions);
    quizView.style.display = "block";
    resultView.style.display = "none";
    reviewView.style.display = "none";
    showCard(0);
    startTimer();
    document.getElementById("quizApp").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  document.getElementById("btnPrev").addEventListener("click", function () {
    if (currentIndex > 0) showCard(currentIndex - 1);
  });

  document.getElementById("btnNext").addEventListener("click", function () {
    if (currentIndex < TOTAL - 1) showCard(currentIndex + 1);
  });

  document.getElementById("btnSubmit").addEventListener("click", requestSubmit);
  document.getElementById("confirmContinue").addEventListener("click", function () { confirmDialog.close(); });
  document.getElementById("confirmSubmit").addEventListener("click", function () { confirmDialog.close(); submitQuiz(false); });
  document.getElementById("btnRetry").addEventListener("click", retry);
  document.getElementById("btnRetry2").addEventListener("click", retry);
  document.getElementById("btnReview").addEventListener("click", buildReview);
  document.getElementById("btnBackResult").addEventListener("click", function () {
    reviewView.style.display = "none";
    resultView.style.display = "block";
  });

  cards.forEach(function (card, idx) {
    card.setAttribute("data-number", String(idx + 1));
  });

  orderQuestions();
  cards.forEach(shuffleOptions);
  showCard(0);
  startTimer();
})();
