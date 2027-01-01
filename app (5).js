(function () {
  var KEY = 'score-app-v1';
  var N = 3;
  var DEF = ['لاعب ١', 'لاعب ٢', 'لاعب ٣'];
  var DEFAULT_ROWS = 8;

  function fresh() {
    var rows = [];
    for (var i = 0; i < DEFAULT_ROWS; i++) rows.push(['', '', '']);
    return { names: DEF.slice(), rows: rows };
  }
  function load() {
    try {
      var s = JSON.parse(localStorage.getItem(KEY));
      if (s && s.names && s.names.length === N && s.rows && s.rows.length) {
        for (var i = 0; i < s.rows.length; i++) {
          if (!s.rows[i] || s.rows[i].length !== N) return fresh();
        }
        return s;
      }
    } catch (e) {}
    return fresh();
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) {}
  }

  var state = load();

  var demo = /[?&]demo=1/.test(location.search);
  if (demo) {
    state = { names: ['أحمد', 'محمود', 'كريم'], rows: [
      ['30', '20', '35'], ['45', '25', '30'], ['20', '15', '40'], ['', '', ''],
      ['', '', ''], ['', '', ''], ['', '', ''], ['', '', '']
    ] };
  }

  var namesEl = document.getElementById('names');
  var rowsEl = document.getElementById('rows');
  var totalsEl = document.getElementById('totals');

  function digits(v) { return v.replace(/[^0-9]/g, '').slice(0, 6); }
  function num(v) { return v ? parseInt(v, 10) || 0 : 0; }

  function renderNames() {
    namesEl.innerHTML = '';
    for (var i = 0; i < N; i++) {
      var wrap = document.createElement('div');
      wrap.className = 'cell';
      var inp = document.createElement('input');
      inp.type = 'text';
      inp.value = state.names[i];
      inp.maxLength = 18;
      inp.setAttribute('aria-label', 'اسم اللاعب ' + (i + 1));
      (function (idx, el) {
        el.addEventListener('input', function () {
          state.names[idx] = el.value;
          save();
        });
      })(i, inp);
      wrap.appendChild(inp);
      namesEl.appendChild(wrap);
    }
  }

  function renderRows() {
    rowsEl.innerHTML = '';
    for (var r = 0; r < state.rows.length; r++) {
      var row = document.createElement('div');
      row.className = 'row';
      for (var c = 0; c < N; c++) {
        var wrap = document.createElement('div');
        wrap.className = 'cell';
        var inp = document.createElement('input');
        inp.type = 'text';
        inp.inputMode = 'numeric';
        inp.setAttribute('pattern', '[0-9]*');
        inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('aria-label', 'رقم');
        inp.value = state.rows[r][c];
        (function (ri, ci, el) {
          el.addEventListener('input', function () {
            var v = digits(el.value);
            if (v !== el.value) el.value = v;
            state.rows[ri][ci] = v;
            updateTotals();
            save();
          });
        })(r, c, inp);
        wrap.appendChild(inp);
        row.appendChild(wrap);
      }
      rowsEl.appendChild(row);
    }
  }

  function totals() {
    var out = [0, 0, 0];
    for (var r = 0; r < state.rows.length; r++) {
      for (var c = 0; c < N; c++) out[c] += num(state.rows[r][c]);
    }
    return out;
  }

  function updateTotals() {
    var t = totals();
    var max = Math.max(t[0], t[1], t[2]);
    totalsEl.innerHTML = '';
    for (var i = 0; i < N; i++) {
      var d = document.createElement('div');
      d.className = 'cell total' + (max > 0 && t[i] === max ? ' win' : '');
      d.textContent = String(t[i]);
      totalsEl.appendChild(d);
    }
  }

  document.getElementById('add').addEventListener('click', function () {
    state.rows.push(['', '', '']);
    renderRows();
    updateTotals();
    save();
    rowsEl.scrollTop = rowsEl.scrollHeight;
  });

  document.getElementById('del').addEventListener('click', function () {
    if (state.rows.length <= 1) return;
    state.rows.pop();
    renderRows();
    updateTotals();
    save();
  });

  var resetBtn = document.getElementById('reset');
  var armed = false;
  var armTimer = null;
  resetBtn.addEventListener('click', function () {
    if (!armed) {
      armed = true;
      resetBtn.classList.add('armed');
      resetBtn.textContent = 'متأكد؟';
      armTimer = setTimeout(disarm, 3000);
      return;
    }
    clearTimeout(armTimer);
    disarm();
    for (var r = 0; r < state.rows.length; r++) {
      for (var c = 0; c < N; c++) state.rows[r][c] = '';
    }
    var inputs = rowsEl.querySelectorAll('input');
    for (var k = 0; k < inputs.length; k++) inputs[k].value = '';
    updateTotals();
    save();
  });
  function disarm() {
    armed = false;
    resetBtn.classList.remove('armed');
    resetBtn.textContent = 'تصفير';
  }

  renderNames();
  renderRows();
  updateTotals();

  if ('serviceWorker' in navigator && location.protocol.indexOf('http') === 0) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
