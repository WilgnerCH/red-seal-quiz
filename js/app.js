/* Red Seal Certification — Practice Quiz
 * Pure static JS. Draws 20 random questions per test, instant feedback, timed. */
(function () {
  'use strict';

  var QUESTIONS_PER_TEST = 20;
  var PASS_MARK = 0.70; // Red Seal exams require 70% to pass.
  var LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

  var bank = [];
  var test = [];          // current 20 questions
  var index = 0;          // current question index (0-based)
  var score = 0;
  var answered = [];      // { q, chosen, correct } per answered question
  var startTime = 0;
  var elapsed = 0;
  var timerId = null;

  // ---- element helpers ----
  function $(id) { return document.getElementById(id); }
  function show(screenId) {
    var screens = document.querySelectorAll('.screen');
    for (var i = 0; i < screens.length; i++) screens[i].classList.remove('is-active');
    $(screenId).classList.add('is-active');
    window.scrollTo(0, 0);
  }
  function fmtTime(sec) {
    var m = Math.floor(sec / 60), s = sec % 60;
    return (m < 10 ? '0' : '') + m + ':' + (s < 10 ? '0' : '') + s;
  }

  // ---- data load ----
  function loadBank() {
    return fetch('data/questions.json', { cache: 'no-store' })
      .then(function (r) {
        if (!r.ok) throw new Error('HTTP ' + r.status);
        return r.json();
      })
      .then(function (data) {
        bank = (data || []).filter(function (q) {
          return q && Array.isArray(q.options) && q.options.length >= 2
            && typeof q.correctIndex === 'number'
            && q.correctIndex >= 0 && q.correctIndex < q.options.length;
        });
        $('bank-count').textContent = bank.length + ' questions in the bank';
      })
      .catch(function (err) {
        $('bank-count').textContent = 'Could not load questions (' + err.message + ')';
        $('btn-start').disabled = true;
      });
  }

  // ---- Fisher–Yates shuffle ----
  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  // ---- timer ----
  function startTimer() {
    startTime = Date.now();
    clearInterval(timerId);
    timerId = setInterval(function () {
      elapsed = Math.floor((Date.now() - startTime) / 1000);
      $('timer').textContent = fmtTime(elapsed);
    }, 500);
  }
  function stopTimer() {
    clearInterval(timerId);
    timerId = null;
    elapsed = Math.floor((Date.now() - startTime) / 1000);
    $('timer').textContent = fmtTime(elapsed);
  }

  // ---- test lifecycle ----
  function newTest() {
    var count = Math.min(QUESTIONS_PER_TEST, bank.length);
    test = shuffle(bank).slice(0, count);
    index = 0;
    score = 0;
    answered = [];
    elapsed = 0;
    $('timer').textContent = '00:00';
    $('live-score').textContent = '0';
    show('screen-quiz');
    renderQuestion();
    startTimer(); // timer starts when the first question appears
  }

  function renderQuestion() {
    var q = test[index];
    var total = test.length;

    $('progress-label').textContent = 'Question ' + (index + 1) + ' of ' + total;
    $('progress-bar').style.width = ((index) / total * 100) + '%';
    $('live-score').textContent = String(score);

    $('question-category').textContent = q.category || '';
    $('question-text').textContent = q.question;
    $('image-note').hidden = !q.needsImage;

    var exp = $('explanation');
    exp.hidden = true;
    exp.innerHTML = '';

    var optWrap = $('options');
    optWrap.className = 'options';
    optWrap.innerHTML = '';

    q.options.forEach(function (text, i) {
      var btn = document.createElement('button');
      btn.className = 'option';
      btn.type = 'button';
      btn.innerHTML = '<span class="option-letter">' + LETTERS[i] + '</span>' +
                      '<span class="option-body"></span>';
      btn.querySelector('.option-body').textContent = text;
      btn.addEventListener('click', function () { choose(i); });
      optWrap.appendChild(btn);
    });

    var next = $('btn-next');
    next.disabled = true;
    next.textContent = (index === total - 1) ? 'See Results' : 'Next';
  }

  function choose(chosen) {
    var q = test[index];
    var optWrap = $('options');
    if (optWrap.classList.contains('locked')) return; // already answered

    optWrap.classList.add('locked');
    var isCorrect = chosen === q.correctIndex;
    if (isCorrect) score++;
    answered.push({ q: q, chosen: chosen, correct: isCorrect });
    $('live-score').textContent = String(score);

    var buttons = optWrap.querySelectorAll('.option');
    for (var i = 0; i < buttons.length; i++) {
      if (i === q.correctIndex) buttons[i].classList.add('correct');
      else if (i === chosen) buttons[i].classList.add('wrong');
      else buttons[i].classList.add('dim');
    }

    if (q.explanation) {
      var exp = $('explanation');
      exp.innerHTML = '<strong>' + (isCorrect ? 'Correct! ' : 'Incorrect. ') + '</strong>';
      exp.appendChild(document.createTextNode(q.explanation));
      exp.hidden = false;
    }

    $('btn-next').disabled = false;
  }

  function nextQuestion() {
    if (!$('options').classList.contains('locked')) return; // guard
    if (index < test.length - 1) {
      index++;
      renderQuestion();
    } else {
      stopTimer();
      renderResult();
    }
  }

  // ---- results ----
  function renderResult() {
    var total = test.length;
    var pct = total ? Math.round(score / total * 100) : 0;
    var pass = (score / total) >= PASS_MARK;

    $('result-percent').textContent = pct + '%';
    $('result-ring').style.setProperty('--pct', pct + '%');
    $('result-score').textContent = score + ' / ' + total + ' correct';

    var verdict = $('result-verdict');
    verdict.textContent = pass ? 'Passing score!' : 'Keep practicing';
    verdict.className = 'result-verdict ' + (pass ? 'pass' : 'fail');

    $('stat-time').textContent = fmtTime(elapsed);
    $('stat-avg').textContent = total ? Math.round(elapsed / total) + 's' : '0s';
    $('stat-correct').textContent = score + '/' + total;

    var list = $('review-list');
    list.innerHTML = '';
    var wrong = answered.filter(function (a) { return !a.correct; });

    if (wrong.length === 0) {
      var ok = document.createElement('p');
      ok.className = 'review-empty';
      ok.textContent = 'Perfect — no mistakes to review!';
      list.appendChild(ok);
    } else {
      wrong.forEach(function (a) {
        var item = document.createElement('div');
        item.className = 'review-item';

        var qEl = document.createElement('p');
        qEl.className = 'review-q';
        qEl.textContent = a.q.question;
        item.appendChild(qEl);

        var yours = document.createElement('div');
        yours.className = 'review-a yours';
        yours.innerHTML = '<span class="lab">Your answer:</span>';
        yours.appendChild(document.createTextNode(
          LETTERS[a.chosen] + '. ' + a.q.options[a.chosen]));
        item.appendChild(yours);

        var right = document.createElement('div');
        right.className = 'review-a right';
        right.innerHTML = '<span class="lab">Correct:</span>';
        right.appendChild(document.createTextNode(
          LETTERS[a.q.correctIndex] + '. ' + a.q.options[a.q.correctIndex]));
        item.appendChild(right);

        list.appendChild(item);
      });
    }
    show('screen-result');
  }

  // ---- wire up ----
  document.addEventListener('DOMContentLoaded', function () {
    loadBank();
    $('btn-start').addEventListener('click', function () {
      if (bank.length) newTest();
    });
    $('btn-next').addEventListener('click', nextQuestion);
    $('btn-new').addEventListener('click', newTest);
  });
})();
