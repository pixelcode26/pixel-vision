/* Pixel Vision — phone sequence, rotating word, calculator */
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

  // Rotating word in the headline
  var rot = document.querySelector('.rot');
  if (rot && !reduce && rot.getAttribute('data-words')) {
    var words = (rot.getAttribute('data-words') || '').split('|').filter(Boolean);
    var w = 0;
    setInterval(function () {
      w = (w + 1) % words.length;
      rot.textContent = words[w];
    }, 2200);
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
    };
    [missed, value, lost].forEach(function (el) { el.addEventListener('input', update); });
    update();
  }
})();
