// Checks the puzzle rules inside index.html without a browser.
//   node --test tests/logic.test.cjs
// The game keeps its rules (change-making, the solver, the daily puzzle maker) above the line that starts
// with "const $=". This file runs that part on its own and checks what must always hold.
const test = require('node:test'), assert = require('node:assert'), fs = require('fs'), path = require('path'), vm = require('vm');

const html = fs.readFileSync(path.join(__dirname, '..', 'index.html'), 'utf8');
const script = html.slice(html.lastIndexOf('<script>') + 8, html.lastIndexOf('</script>'));
const cut = script.indexOf('\nconst $=');
assert.ok(cut > 0, 'the rules must come before "const $=" in index.html');
const names = ['DEN', 'START', 'FIRST_START', 'OFFERS', 'choices', 'ordered', 'pieces', 'sumCash', 'exactOptions', 'afterPay', 'legalCash',
  'solve', 'greedy', 'generate', 'firstShift', 'hash', 'rng', 'dayKey', 'offsetDay', 'dailyNumber', 'verifyDaily', 'extraFor'];
const G = vm.runInNewContext(script.slice(0, cut) + '\n;({' + names.join(',') + '})', { Intl, Date, Math, JSON, Set, Map, Error, Number, String, Object, Array });
const plain = (x) => JSON.parse(JSON.stringify(x));

test('every way of giving change adds up and never takes more than the drawer has', () => {
  const draw = [3, 2, 2, 2, 1, 1, 0];
  for (let amount = 0; amount <= 90; amount++) for (const p of G.choices(draw, amount)) {
    assert.equal(G.sumCash(p), amount);
    p.forEach((n, i) => assert.ok(n >= 0 && n <= draw[i], `piece ${i} for ${amount}`));
  }
  assert.deepEqual(plain(G.choices([0, 0, 0, 0, 0, 0, 0], 5)), []);
  assert.equal(G.choices(draw, -1).length, 0);
});

test('the fewest pieces come first', () => {
  const list = G.ordered(G.START, 30).map(G.pieces);
  assert.ok(list.length > 1);
  assert.deepEqual(list, list.slice().sort((a, b) => a - b));
});

test('paying moves the money: the note goes in, the change goes out', () => {
  const q = { note: 50, bill: 30, role: 'regular' }, p = [0, 0, 0, 2, 0, 0, 0];
  const after = G.afterPay(G.START, q, p);
  assert.equal(G.sumCash(after), G.sumCash(G.START) + 50 - 20);
  assert.equal(after[G.DEN.indexOf(50)], G.START[G.DEN.indexOf(50)] + 1);
});

test('the auto driver takes at most three pieces', () => {
  assert.equal(G.legalCash({ role: 'auto' }, [0, 0, 0, 3, 0, 0, 0]), true);
  assert.equal(G.legalCash({ role: 'auto' }, [0, 4, 0, 0, 0, 0, 0]), false);
  assert.equal(G.legalCash({ role: 'regular' }, [0, 4, 0, 0, 0, 0, 0]), true);
});

test('First Shift can be finished, and the obvious move falls into its trap', () => {
  const q = G.firstShift();
  assert.equal(q.length, 7);
  assert.ok(G.solve(q, G.FIRST_START).path, 'no perfect plan for First Shift');
  assert.ok(G.greedy(q, G.FIRST_START) < q.length, 'fewest-pieces play should get stuck somewhere');
});

test('a daily puzzle is the same for everyone on the same day', () => {
  const seed = G.hash('CHHUTTA3:2027-01-15');
  assert.deepEqual(plain(G.generate(seed).queue), plain(G.generate(seed).queue));
  assert.notDeepEqual(plain(G.generate(seed).queue), plain(G.generate(G.hash('CHHUTTA3:2027-01-16')).queue));
});

test('the day changes at midnight in India', () => {
  assert.equal(G.dayKey(new Date('2027-01-01T18:29:00Z')), '2027-01-01'); // 23:59 IST
  assert.equal(G.dayKey(new Date('2027-01-01T18:30:00Z')), '2027-01-02'); // 00:00 IST
  assert.equal(G.offsetDay('2027-02-28', 1), '2027-03-01');
  assert.equal(G.dailyNumber('2026-12-29'), 1);
  assert.equal(G.dailyNumber('2027-01-02'), 5);
});

test('120 days of daily puzzles: each has 22 fair customers and a perfect plan', () => {
  const r = G.verifyDaily(120); // throws on an invalid witness or an invalid solved move
  assert.equal(r.valid, 120, 'a puzzle had a customer nobody could serve');
  assert.equal(r.perfect, 120, 'a puzzle had no perfect plan');
  assert.equal(r.distinct, 120, 'two days got the same puzzle');
  assert.equal(r.characters, 120, 'a day is missing one of the four characters');
  assert.ok(r.zeroMax <= 2, 'too many customers who need no change');
  assert.equal(r.early, 0, 'fewest-pieces play must survive the first five customers');
});
