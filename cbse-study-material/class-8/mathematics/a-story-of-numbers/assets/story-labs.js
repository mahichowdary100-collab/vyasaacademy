(() => {
  'use strict';
  const model = window.VyasaStoryNumbers;
  const assets = new URL('symbols/', document.currentScript.src);
  const progressKey = 'vyasa:story-numbers:labs';
  let completed;
  try { completed = new Set(JSON.parse(localStorage.getItem(progressKey) || '[]')); }
  catch { completed = new Set(); }

  function element(tag, text, className) {
    const node = document.createElement(tag);
    if (text !== undefined) node.textContent = text;
    if (className) node.className = className;
    return node;
  }

  function glyph(name, alt) {
    const image = element('img', undefined, 'story-glyph');
    image.src = new URL(name + '.webp', assets);
    image.alt = alt;
    image.width = 45;
    image.height = 38;
    return image;
  }

  function groups(raw) {
    const input = raw.trim().replace(/^\[|\]$/g, '');
    if (!/^\d{1,2}(\s*,\s*\d{1,2})*$/.test(input)) {
      throw new RangeError('Enter comma-separated groups, such as 1,0,5.');
    }
    return input.split(',').map(Number);
  }

  function shapeRows(type, digits, output) {
    const board = element('div', undefined, 'story-wedges');
    if (type === 'maya' || type === 'pure20') board.className = 'story-stack';
    digits.forEach((digit, index) => {
      const places = digits.length - index - 1;
      const group = element('span', undefined, 'story-wedge-group');
      if (type === 'egypt' && digit && places < 7) {
        group.append(glyph('egypt-' + places, String(10 ** places)), element('span', ' × ' + digit));
      } else if (type === 'maya' || type === 'pure20') {
        group.append(glyph('maya-' + digit, 'Maya digit ' + digit));
      } else if (type === 'rods' && digit) {
        const form = places % 2 === 0 ? 'zong' : 'heng';
        group.append(glyph(form + '-' + digit, form + ' ' + digit));
      } else if (type === 'babylon' && digit) {
        if (digit >= 10) group.append(glyph('wedge-10', 'Ten wedge'), element('span', ' × ' + Math.floor(digit / 10)));
        if (digit % 10) group.append(glyph('wedge-1', 'One wedge'), element('span', ' × ' + digit % 10));
      } else {
        group.append(element('span', digit ? String(digit) : 'Empty'));
      }
      board.append(group);
    });
    output.append(board);
  }

  function addRoman(value) {
    return model.roman(value).replace(/CM/g, 'DCCCC').replace(/CD/g, 'CCCC')
      .replace(/XC/g, 'LXXXX').replace(/XL/g, 'XXXX').replace(/IX/g, 'VIIII').replace(/IV/g, 'IIII');
  }

  const radices = { decimal: 10, binary: 2, base4: 4, base5: 5, egypt: 10, babylon: 60, maya: 20, pure20: 20, rods: 10 };
  const diagramTypes = ['egypt', 'babylon', 'maya', 'pure20', 'rods'];
  function convert(type, value, output) {
    if (type === 'roman' || type === 'addroman') {
      output.append(element('p', type === 'roman' ? model.roman(value) : addRoman(value)));
      return;
    }
    const base = radices[type];
    if (type === 'egypt' && value >= 10000000n) {
      output.append(element('p', 'This Egyptian sign collection supports values below 10,000,000.'));
      return;
    }
    if (type === 'egypt' && value === 0n) {
      output.append(element('p', 'Zero has no positive Egyptian landmark sign in this additive model.'));
      return;
    }
    const digits = model.encoding(value, base, type === 'maya');
    const isGrouped = ['egypt', 'babylon', 'maya', 'pure20'].includes(type);
    const label = type === 'maya' ? 'NCERT place weights' : type === 'pure20' ? 'Ordinary base twenty' : 'Result';
    output.append(element('p', label + ' · ' + (isGrouped ? '[' + digits.join(', ') + ']' : digits.join('')) +
      ' = ' + model.expanded(digits, base, type === 'maya') + ' = ' + value + ' in decimal.'));
    if (diagramTypes.includes(type)) shapeRows(type, digits, output);
  }

  function read(type, raw) {
    if (type === 'roman' || type === 'addroman') return model.fromRoman(raw, type === 'addroman');
    if (type === 'decimal') return model.whole(raw);
    const grouped = ['egypt', 'babylon', 'maya', 'pure20'].includes(type);
    const digits = grouped ? groups(raw) : [...model.whole(raw).toString()].map(Number);
    if (type === 'egypt') {
      if (digits.length > 7 || digits.every(digit => digit === 0)) {
        throw new RangeError('Use one to seven groups with at least one positive Egyptian sign count.');
      }
      return model.additiveValue(digits.map((count, index) => ({ count, place: digits.length - index - 1 })), 10);
    }
    return model.decoding(digits, radices[type], type === 'maya');
  }

  function yard(objects, tokens, output, scene) {
    const items = { sheep: "🐑", pebbles: "●", apples: "🍎" };
    const board = element('div', undefined, 'story-pairs');
    for (let index = 0; index < Math.max(objects, tokens); index++) {
      const pair = element('span', (index < objects ? items[scene] : '–') + ' ' + (index < tokens ? '■' : '–'));
      pair.setAttribute('aria-hidden', 'true');
      board.append(pair);
    }
    output.append(element('p', Math.min(objects, tokens) + ' pairs. ' +
      Math.max(0, objects - tokens) + ' unmatched objects and ' + Math.max(0, tokens - objects) + ' unused tokens.'), board);
  }

  function abacus(a, b, output) {
    const fig = element('table', undefined, 'story-abacus');
    const head = fig.createTHead().insertRow();
    ['Landmark', 'Left board', 'Right board', 'After regrouping'].forEach(label => {
      const column = element('th', label);
      column.scope = 'col';
      head.append(column);
    });
    const body = fig.createTBody();
    const values = [a, b, a + b];
    const rowCount = Math.max(1, String(a + b).length);
    for (let index = rowCount - 1; index >= 0; index--) {
      const weight = 10 ** index;
      const row = body.insertRow();
      const title = element('th', String(weight));
      title.scope = 'row';
      row.append(title);
      values.forEach(value => {
        const c = Math.floor(value / weight) % 10;
        const td = row.insertCell();
        td.append(element('span', '●'.repeat(c >= 5 ? 1 : 0), 'story-abacus-above'));
        td.append(element('span', '●'.repeat(c % 5), 'story-abacus-line'));
        td.append(element('span', String(c), 'story-abacus-digit'));
      });
    }
    const wrap = element('div', undefined, 'story-scroll');
    wrap.append(fig);
    output.append(element('p', a + ' + ' + b + ' = ' + (a + b) + '. A counter above a line stands for five on that line.'), wrap);
  }

  const experiments = {
    count(data, output) { yard(Number(data.get('value')), Number(data.get('other')), output, data.get('scene')); },
    tally(data, output) {
      const n = Number(data.get('value'));
      const group = Number(data.get('group'));
      if (group < 2) throw new RangeError('Choose a group size of at least two.');
      const bundles = Math.floor(n / group);
      const singles = n % group;
      const marks = group === 5 ? '||||╱' : '|'.repeat(group);
      output.append(element('p', bundles + ' complete bundles and ' + singles + ' singles.'));
      output.append(element('p', Array(bundles).fill(marks).join('  ') + (singles ? '  ' + '|'.repeat(singles) : ''), 'story-tallies'));
    },
    roman(data, output) {
      const raw = data.get('raw').trim();
      const kind = data.get('kind');
      if (/^\d+$/.test(raw)) convert(kind, model.whole(raw), output);
      else output.append(element('p', raw.toUpperCase() + ' = ' + model.fromRoman(raw, kind === 'addroman')));
    },
    egypt(data, output) {
      const a = model.whole(data.get('value'));
      const b = model.whole(data.get('other'));
      if (data.get('operation') === 'multiply') {
        output.append(element('p', a + ' × ' + b + ' = ' + (a * b)));
        convert('egypt', a * b, output);
        return;
      }
      const groups = [...model.additiveGroups(a, 10), ...model.additiveGroups(b, 10)];
      const total = model.additiveValue(groups, 10);
      const raw = Array.from({ length: 7 }, (_, place) =>
        groups.filter(group => group.place === place).reduce((sum, group) => sum + group.count, 0));
      let carried = 0;
      const trades = [];
      raw.forEach((count, place) => {
        const number = count + carried;
        carried = Math.floor(number / 10);
        if (carried) trades.push('Trade ' + carried * 10 + ' groups of ' + 10 ** place + ' for ' + carried + ' of ' + 10 ** (place + 1) + '.');
      });
      output.append(element('p', a + ' + ' + b + ' = ' + total));
      output.append(element('p', trades.length ? trades.join(' ') : 'Each combined landmark count is below ten.'));
      convert('egypt', total, output);
    },
    base(data, output) {
      const value = model.whole(data.get('value'));
      const base = Number(data.get('group'));
      const digits = model.encoding(value, base);
      const signs = data.get('raw').trim().split(/\s+/);
      if (signs.length < digits.length || new Set(signs).size !== signs.length) {
        throw new RangeError('Enter at least ' + digits.length + ' distinct signs separated by spaces.');
      }
      output.append(element('p', 'Positional · ' + digits.join('') + ' = ' + model.expanded(digits, base)));
      const additive = model.additiveGroups(value, base).map(({place, count}) => Array(count).fill(signs[place]).join(' '));
      output.append(element('p', 'Additive · ' + (additive.join(' · ') || 'No positive sign is needed for zero.')));
    },
    multiply(data, output) {
      const a = model.whole(data.get('value'));
      const b = model.whole(data.get('other'));
      function blocks(n) {
        return model.encoding(n, 10).map((d, i, digits) => d * 10 ** (digits.length - i - 1)).filter(Boolean);
      }
      const products = blocks(a).flatMap(left => blocks(b).map(right => left + ' × ' + right + ' = ' + (left * right)));
      output.append(element('p', products.join(' · ') || 'One factor is zero.'), element('p', 'Sum of products · ' + (a * b)));
    },
    abacus(data, output) { abacus(Number(data.get('value')), Number(data.get('other')), output); },
    babylon(data, output) {
      const digits = groups(data.get('raw'));
      convert('babylon', model.decoding(digits, 60), output);
      if (digits.length > 1) {
        const alternative = [...digits];
        alternative.splice(1, 0, 0);
        output.append(element('p', 'Adding an empty place after the first group gives [' + alternative.join(', ') + '] = ' +
          model.decoding(alternative, 60) + '.'));
      }
    },
    maya(data, output) {
      const weights = data.get('weights');
      const raw = data.get('raw').trim();
      const value = raw ? model.decoding(groups(raw), 20, weights !== 'pure20') : model.whole(data.get('value'));
      if (weights !== 'pure20') convert('maya', value, output);
      if (weights !== 'maya') convert('pure20', value, output);
    },
    rods(data, output) { convert('rods', model.whole(data.get('value')), output); },
    zero(data, output) {
      const value = model.whole(data.get('value'));
      const index = Number(data.get('group'));
      const digits = String(value).padStart(index + 1, '0').split('');
      const target = digits.length - index - 1;
      digits[target] = data.get('other');
      output.append(element('p', 'Place weight · ' + (10 ** index)),
        element('p', 'Original · ' + value),
        element('p', 'With the replacement digit · ' + digits.join('') + ' = ' + model.whole(digits.join(''))),
        element('p', 'With that place deleted · ' + digits.filter((_, i) => i !== target).join('')));
    },
    convert(data, output) { convert(data.get('to'), read(data.get('from'), data.get('raw')), output); }
  };

  function applyTile(name, tile, form) {
    const fields = form.elements;
    function adjust(input, change) {
      input.value = Math.min(Number(input.max), Math.max(0, Number(input.value) + change));
    }
    if (name === 'count') {
      adjust(tile.startsWith('object') ? fields.value : fields.other, tile.endsWith('+') ? 1 : -1);
    } else if (name === 'tally') {
      adjust(fields.value, tile === 'mark+' ? 1 : -1);
    } else if (name === 'roman') {
      const previous = fields.raw.value;
      fields.raw.value = (/^[IVXLCDM]+$/i.test(previous) ? previous + tile : tile).slice(0, 16);
    } else if (name === 'egypt') {
      adjust(fields.value, 10 ** Number(tile));
    } else if (name === 'abacus') {
      const counter = Number(tile);
      adjust(fields.value, (counter < 4 ? 1 : 5) * 10 ** (counter % 4));
    } else if (name === 'maya' || name === 'babylon') {
      const list = fields.raw.value.trim() ? groups(fields.raw.value) : [0];
      if (tile === 'new') {
        if (list.length >= 8) throw new RangeError('This workbench shows up to eight groups.');
        list.push(0);
      } else {
        const last = list.length - 1;
        const limit = name === 'maya' ? 19 : 59;
        list[last] = Math.min(limit, list[last] + Number(tile));
      }
      fields.raw.value = list.join(',');
    } else if (name === 'rods') {
      const previous = fields.value.dataset.tileEntry ? fields.value.value : '';
      fields.value.dataset.tileEntry = 'true';
      fields.value.value = Number((previous + tile).slice(0, 7));
    } else if (name === 'zero') {
      fields.value.value = tile;
      fields.group.value = 1;
      fields.other.value = 0;
    }
  }

  document.querySelectorAll('[data-lab]').forEach(section => {
    const form = section.querySelector('.story-run');
    const mode = section.querySelector('[data-lab-mode]');
    const guided = section.querySelector('[data-lab-guided]');
    const output = section.querySelector('[data-lab-output]');
    const challenge = section.querySelector('[data-lab-challenge]');
    const feedback = section.querySelector('[data-lab-feedback]');
    const progress = section.querySelector('[data-lab-progress]');
    const name = section.dataset.lab;
    function refresh() { progress.textContent = completed.has(name) ? 'Challenge completed' : ''; }
    mode.addEventListener('change', () => {
      guided.hidden = mode.value !== 'guided';
      challenge.hidden = mode.value !== 'challenge';
    });
    form.addEventListener('submit', event => {
      event.preventDefault();
      output.replaceChildren();
      try { experiments[name](new FormData(form), output); }
      catch (error) { output.append(element('p', error.message)); }
    });
    form.querySelectorAll('[data-lab-tile]').forEach(button => {
      button.addEventListener('click', () => {
        try {
          applyTile(name, button.dataset.labTile, form);
          form.requestSubmit();
        } catch (error) {
          output.replaceChildren(element('p', error.message));
        }
      });
    });
    form.addEventListener('reset', () => {
      if (form.elements.value) delete form.elements.value.dataset.tileEntry;
      output.replaceChildren();
    });
    challenge.addEventListener('submit', event => {
      event.preventDefault();
      const answer = new FormData(challenge).get('answer').trim().toUpperCase().replace(/[\s,]/g, '');
      if (answer !== section.dataset.answer.toUpperCase()) {
        feedback.textContent = 'Try again. Use the challenge hint or run the experiment with the values above.';
        return;
      }
      completed.add(name);
      try { localStorage.setItem(progressKey, JSON.stringify([...completed])); } catch {}
      feedback.textContent = 'Correct. Challenge completed.';
      refresh();
    });
    refresh();
  });
})();
