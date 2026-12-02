// ===== CBSE STUDY MATERIAL : NAVBAR + SEARCH/FILTER =====
(function () {
  'use strict';

  var burger = document.getElementById('hamburger');
  var links = document.getElementById('navLinks');

  if (burger && links) {
    burger.addEventListener('click', function () {
      burger.classList.toggle('open');
      links.classList.toggle('show');
    });
    links.addEventListener('click', function (e) {
      if (e.target.tagName === 'A') {
        burger.classList.remove('open');
        links.classList.remove('show');
      }
    });
  }

  var nav = document.getElementById('navbar');
  window.addEventListener('scroll', function () {
    if (nav) nav.classList.toggle('scrolled', window.scrollY > 50);
  });

  var input = document.getElementById('smSearch');
  var grid = document.getElementById('smGrid');
  var empty = document.getElementById('smEmpty');

  if (input && grid) {
    var cards = grid.querySelectorAll('.sm-card[data-search]');
    var groups = grid.querySelectorAll('[data-chapter-group]');
    var normalize = function (text) {
      return text.normalize('NFD').replace(/[\u0300-\u036f]/g, '')
        .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
    };
    var filter = function () {
      var q = input.value.trim().toLowerCase();
      var words = groups.length ? normalize(q).split(' ').filter(Boolean) : [];
      var any = false;
      for (var i = 0; i < cards.length; i++) {
        var source = cards[i].getAttribute('data-search') || '';
        var hit = groups.length
          ? words.every(function (word) { return normalize(source).includes(word); })
          : !q || source.toLowerCase().indexOf(q) !== -1;
        cards[i].style.display = hit ? '' : 'none';
        if (hit) any = true;
      }
      for (var j = 0; j < groups.length; j++) {
        groups[j].hidden = !Array.from(groups[j].querySelectorAll('.sm-card[data-search]'))
          .some(function (card) { return card.style.display !== 'none'; });
      }
      if (empty) empty.hidden = any;
    };
    input.addEventListener('input', filter);
    if (groups.length) filter();
  }

  var progress = document.querySelector('[data-chapter-progress]');
  var badges = document.querySelectorAll('[data-studied-key]');
  function restoreProgress() {
    try {
      for (var i = 0; i < badges.length; i++) {
        badges[i].hidden = localStorage.getItem('vyasa-studied:' + badges[i].dataset.studiedKey) !== 'yes';
      }
    } catch (error) {
      // The chapter list works even when browser storage is unavailable.
    }
  }
  if (badges.length) {
    restoreProgress();
    window.addEventListener('pageshow', restoreProgress);
    window.addEventListener('storage', restoreProgress);
  }
  if (progress) {
    var checkbox = progress.querySelector('[data-study-check]');
    var key = 'vyasa-studied:' + progress.dataset.chapterProgress;
    try {
      checkbox.checked = localStorage.getItem(key) === 'yes';
      progress.hidden = false;
      checkbox.addEventListener('change', function () {
        try {
          if (checkbox.checked) localStorage.setItem(key, 'yes');
          else localStorage.removeItem(key);
        } catch (error) {
          checkbox.checked = !checkbox.checked;
          progress.querySelector('small').textContent = 'Progress could not be saved in this browser.';
        }
      });
    } catch (error) {
      // Leave the control hidden if browser storage is blocked.
    }
  }
})();