/* Pixel Vision — phone sequence, rotating word, calculator, motion */
(function () {
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  // Phone: missed call -> text sent -> customer replies -> booked, on a loop
  var phone = document.querySelector('.phone');
  if (phone && !reduce) {
    phone.classList.add('js');
    var stage = 0;
    var tickPhone = function () {
      stage = stage >= 5 ? 0 : stage + 1;
      phone.classList.remove('s1', 's2', 's3', 's4');
      for (var i = 1; i <= Math.min(stage, 4); i++) phone.classList.add('s' + i);
      setTimeout(tickPhone, stage === 4 ? 4200 : stage === 0 ? 700 : 1700);
    };
    setTimeout(tickPhone, 500);
  }

  // Rotating word — stalls 2.5s on first word, then swaps every 3.5s with a fade
  var rot = document.querySelector('.rot');
  if (rot && !reduce && rot.getAttribute('data-words')) {
    var words = (rot.getAttribute('data-words') || '').split('|').filter(Boolean);
    var w = 0;
    var swapWord = function () {
      rot.style.opacity = '0';
      rot.style.transform = 'translateY(6px)';
      setTimeout(function () {
        w = (w + 1) % words.length;
        rot.textContent = words[w];
        rot.style.opacity = '';
        rot.style.transform = '';
      }, 200);
    };
    setTimeout(function () { setInterval(swapWord, 3500); }, 2500);
  }

  // Missed-call calculator
  var calc = document.getElementById('calcForm');
  if (calc) {
    var missed = document.getElementById('rMissed');
    var value = document.getElementById('rValue');
    var lost = document.getElementById('rLost');
    var out = document.getElementById('calcNum');
    var money = function (n) { return '$' + Math.round(n).toLocaleString('en-US'); };
    var fill = function (el) { el.style.setProperty('--p', ((el.value - el.min) / (el.max - el.min) * 100) + '%'); };
    var update = function () {
      [missed, value, lost].forEach(fill);
      document.getElementById('oMissed').textContent = missed.value;
      document.getElementById('oValue').textContent = money(value.value);
      document.getElementById('oLost').textContent = lost.value + '%';
      out.textContent = money(missed.value * 52 * value.value * (lost.value / 100));
      if (out) {
        out.classList.remove('pv-pop');
        requestAnimationFrame(function () { out.classList.add('pv-pop'); });
      }
    };
    [missed, value, lost].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }

  // Scroll reveals — staggered per sibling index
  if ('IntersectionObserver' in window && !reduce) {
    var revealObs = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var el = entry.target;
        var idx = Array.from(el.parentElement.children).indexOf(el);
        setTimeout(function () { el.classList.add('pv-show'); }, (idx % 5) * 90);
        revealObs.unobserve(el);
      });
    }, { threshold: 0.08, rootMargin: '0px 0px -40px 0px' });

    document.querySelectorAll('.feature, .steps li, .serve .chips a').forEach(function (el) {
      revealObs.observe(el);
    });
  }

  // 3D cursor parallax on hero
  var hero = document.querySelector('.hero');
  if (hero && !reduce) {
    var heroCopy = hero.querySelector('.hero-copy');
    var phoneStage = hero.querySelector('.phone-stage');
    var txH = 0, tyH = 0, txP = 0, tyP = 0;
    var cxH = 0, cyH = 0, cxP = 0, cyP = 0;
    var rafPx = null;

    function lerp(a, b, t) { return a + (b - a) * t; }
    function tickPx() {
      cxH = lerp(cxH, txH, 0.07); cyH = lerp(cyH, tyH, 0.07);
      cxP = lerp(cxP, txP, 0.05); cyP = lerp(cyP, tyP, 0.05);
      if (heroCopy) heroCopy.style.transform = 'translate3d(' + cxH.toFixed(2) + 'px,' + cyH.toFixed(2) + 'px,0)';
      if (phoneStage) phoneStage.style.transform = 'translate3d(' + cxP.toFixed(2) + 'px,' + cyP.toFixed(2) + 'px,0)';
      rafPx = requestAnimationFrame(tickPx);
    }

    document.addEventListener('mousemove', function (e) {
      if (window.innerWidth < 768) return;
      var nx = (e.clientX / window.innerWidth - 0.5) * 2;
      var ny = (e.clientY / window.innerHeight - 0.5) * 2;
      txH = nx * 10; tyH = ny * 7;
      txP = -nx * 18; tyP = -ny * 12;
      if (!rafPx) rafPx = requestAnimationFrame(tickPx);
    });

    document.addEventListener('mouseleave', function () {
      txH = tyH = txP = tyP = 0;
    });
  }

})();
