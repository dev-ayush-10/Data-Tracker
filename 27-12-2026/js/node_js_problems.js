// 27-12-2026 — Node.js and JavaScript: 10 interview problems
//
// Run all:  node 27-12-2026/js/node_js_problems.js
// Run one:  node 27-12-2026/js/node_js_problems.js 3
//
// - Replace each `throw new Error('TODO')` with your code.
// - Answer the "Think first" question out loud before you type.
// - Stuck for 15 minutes? Ask for a hint, not the code.

const EventEmitter = require('node:events');
const { Writable } = require('node:stream');

// ─────────────────────────────────────────────────────────────
// 1. [Node] Predict the output. Don't run it: fill in answer1 first.
// ─────────────────────────────────────────────────────────────
function snippet1(log) {
    const bus = new EventEmitter();
    bus.on('order', () => log('email'));

    log('start');
    setTimeout(() => log('timeout'), 0);
    Promise.resolve().then(() => log('promise'));
    process.nextTick(() => log('tick'));
    bus.emit('order');
    log('end');
}
// Think first: does emit() run the listener now, or later?
const answer1 = ['start', 'email','end','tick','promise','timeout'];   // e.g. ['start', 'end', ...]

// ─────────────────────────────────────────────────────────────
// 2. [JS] Predict the output. Write everything as strings: 'undefined', '2'.
// ─────────────────────────────────────────────────────────────
function snippet2(log) {
    const user = { name: 'Asha', getName() { return this.name; } };
    const getName = user.getName;
    log(user.getName());
    log(getName());

    const a = { n: 1 };
    const b = a;
    b.n = 2;
    log(a.n);

    for (var i = 0; i < 2; i++) setTimeout(() => log('var ' + i), 0);
    for (let j = 0; j < 2; j++) setTimeout(() => log('let ' + j), 0);
}
// Think first: how many `i` variables exist? How many `j`?
const answer2 = [];

// ─────────────────────────────────────────────────────────────
// 3. [JS] Group an array of objects by a key.
//    groupBy([{ id: 1, s: 'paid' }, { id: 2, s: 'failed' }, { id: 3, s: 'paid' }], 's')
//    -> { paid: [{ id: 1, s: 'paid' }, { id: 3, s: 'paid' }], failed: [{ id: 2, s: 'failed' }] }
// Think first: what do you do the first time you see a new group?
// ─────────────────────────────────────────────────────────────
function groupBy(items, key) {
    throw new Error('TODO');
}

// ─────────────────────────────────────────────────────────────
// 4. [JS] Debounce: run fn only once the calls have stopped for `ms`.
//    Pass on the arguments of the LAST call.
// Think first: what must you remember between calls, and where does it live?
// ─────────────────────────────────────────────────────────────
function debounce(fn, ms) {
    throw new Error('TODO');
}

// ─────────────────────────────────────────────────────────────
// 5. [Node] Find and fix the bug.
//    When save() fails, createOrder should resolve to { ok: false }.
//    Right now the error escapes. Change as little as you can.
// Think first: when does the `try` block finish?
// ─────────────────────────────────────────────────────────────
async function createOrder(save, order) {
    try {
        return save(order);
    } catch (err) {
        return { ok: false };
    }
}

// ─────────────────────────────────────────────────────────────
// 6. [Node] Load a dashboard. All three functions return promises.
//    - Start all three together, not one after another.
//    - If getUser or getOrders fails, loadDashboard rejects.
//    - If getOffers fails, use [] and carry on.
//    Resolve to { user, orders, offers }.
// Think first: where can you deal with the offers error so the others never see it?
// ─────────────────────────────────────────────────────────────
async function loadDashboard({ getUser, getOrders, getOffers }) {
    throw new Error('TODO');
}

// ─────────────────────────────────────────────────────────────
// 7. [Node] Call an async fn up to `times` times, until it succeeds.
//    Resolve with its result. If every try fails, reject with the LAST error.
// Think first: when do you stop looping early?
// ─────────────────────────────────────────────────────────────
async function retry(fn, times) {
    throw new Error('TODO');
}

// ─────────────────────────────────────────────────────────────
// 8. [Node] Build a small EventEmitter, without using the real one.
//    on(name, fn)        add a listener
//    off(name, fn)       remove that listener
//    emit(name, ...args) call the listeners in order, right now.
//                        Return true if there were any, otherwise false.
// Think first: what shape do you store the listeners in?
// ─────────────────────────────────────────────────────────────
class MyEmitter {
    on(name, fn) {
        throw new Error('TODO');
    }
    off(name, fn) {
        throw new Error('TODO');
    }
    emit(name, ...args) {
        throw new Error('TODO');
    }
}

// ─────────────────────────────────────────────────────────────
// 9. [Node] Write every chunk to a stream without flooding its memory.
//    - If write() returns false, wait for 'drain' before writing more.
//    - After the last chunk call end(), and resolve on 'finish'.
// Think first: how do you turn "wait for an event" into something you can await?
// ─────────────────────────────────────────────────────────────
async function writeAll(writable, chunks) {
    throw new Error('TODO');
}

// ─────────────────────────────────────────────────────────────
// 10. [JS] Write Promise.all yourself, without using Promise.all or allSettled.
//    - Results are in INPUT order, not finishing order.
//    - Reject as soon as one rejects.
//    - Plain values like 5 are allowed. An empty array resolves to [].
// Think first: how do you know that every promise has finished?
// ─────────────────────────────────────────────────────────────
function promiseAll(items) {
    throw new Error('TODO');
}

// ===== Tests: don't edit below =====
const assert = require('node:assert/strict');
const wait = (ms, value) => new Promise((r) => setTimeout(r, ms, value));
const failAfter = (ms, msg) => wait(ms).then(() => { throw new Error(msg); });

// Runs the real snippet, so the answer isn't written in this file.
const realOutput = (snippet) => new Promise((resolve) => {
    setImmediate(() => {
        const out = [];
        snippet((x) => out.push(String(x)));
        setTimeout(() => resolve(out), 40);
    });
});
const checkAnswer = async (answer, snippet) => {
    if (answer.length === 0) throw new Error('TODO');
    const real = await realOutput(snippet);
    const at = real.findIndex((x, i) => x !== String(answer[i]));
    if (at !== -1) throw new Error(`first wrong line is number ${at + 1} (you wrote ${answer[at] ?? 'nothing'})`);
    if (answer.length !== real.length) throw new Error(`you wrote ${answer.length} lines, but it prints ${real.length}`);
};

const problems = [
    ['[Node] predict: event loop and emit', () => checkAnswer(answer1, snippet1)],
    ['[JS] predict: this, references, var and let', () => checkAnswer(answer2, snippet2)],
    ['[JS] groupBy', () => {
        const rows = [{ id: 1, s: 'paid' }, { id: 2, s: 'failed' }, { id: 3, s: 'paid' }];
        const got = groupBy(rows, 's');
        assert.deepEqual({ ...got }, { paid: [rows[0], rows[2]], failed: [rows[1]] }, 'wrong groups');
        assert.deepEqual({ ...groupBy([], 's') }, {}, 'an empty array should give {}');
    }],
    ['[JS] debounce', async () => {
        const calls = [];
        const d = debounce((...args) => calls.push(args), 30);
        const other = debounce(() => calls.push('other'), 30);
        d('a'); d('b'); other(); d('c', 1);
        assert.deepEqual(calls, [], 'fn ran before the calls stopped');
        await wait(80);
        assert.deepEqual(calls, ['other', ['c', 1]], 'expected one call per debounced function, with the last arguments');
        d('again');
        await wait(80);
        assert.equal(calls.length, 3, 'it should work again after a quiet period');
    }],
    ['[Node] fix the try/catch', async () => {
        assert.deepEqual(await createOrder(async (o) => ({ ok: true, id: o.id }), { id: 7 }), { ok: true, id: 7 });
        const got = await createOrder(() => failAfter(5, 'db down'), {}).catch(() => 'escaped');
        assert.notEqual(got, 'escaped', 'the error escaped: catch never saw it');
        assert.deepEqual(got, { ok: false });
    }],
    ['[Node] loadDashboard', async () => {
        const good = { getUser: () => wait(60, 'Asha'), getOrders: () => wait(60, [1]), getOffers: () => wait(60, [9]) };
        const start = Date.now();
        assert.deepEqual(await loadDashboard(good), { user: 'Asha', orders: [1], offers: [9] });
        assert.ok(Date.now() - start < 115, 'too slow: the calls ran one after another');
        assert.deepEqual(await loadDashboard({ ...good, getOffers: () => failAfter(5, 'x') }),
            { user: 'Asha', orders: [1], offers: [] });
        await assert.rejects(async () => loadDashboard({ ...good, getOrders: () => failAfter(5, 'orders down') }),
            /orders down/, 'it should reject when getOrders fails');
    }],
    ['[Node] retry', async () => {
        let n = 0;
        assert.equal(await retry(async () => { if (++n < 3) throw new Error('try ' + n); return 'ok'; }, 5), 'ok');
        assert.equal(n, 3, 'it should stop after the first success');
        n = 0;
        await assert.rejects(async () => retry(async () => { throw new Error('try ' + ++n); }, 3),
            /try 3/, 'it should reject with the last error');
        assert.equal(n, 3, `expected 3 tries, got ${n}`);
    }],
    ['[Node] MyEmitter', () => {
        const e = new MyEmitter(), out = [];
        const a = (x, y) => out.push('a' + x + y), b = () => out.push('b');
        e.on('go', a); e.on('go', b);
        assert.equal(e.emit('go', 1, 2), true, 'emit should return true when there are listeners');
        assert.deepEqual(out, ['a12', 'b'], 'listeners should run in order, right away');
        e.off('go', a); e.emit('go');
        assert.deepEqual(out, ['a12', 'b', 'b'], 'off should remove only that listener');
        assert.equal(e.emit('nobody'), false, 'emit should return false with no listeners');
        e.off('go', b);
        assert.equal(e.emit('go'), false, 'emit should return false once all listeners are removed');
        e.off('nobody', b);
    }],
    ['[Node] writeAll with backpressure', async () => {
        const got = []; let flooded = false, finished = false;
        const w = new Writable({ highWaterMark: 4, write(c, _, cb) { setTimeout(() => { got.push(String(c)); cb(); }, 3); } });
        const realWrite = w.write;
        w.write = function (...args) { if (this.writableNeedDrain) flooded = true; return realWrite.apply(this, args); };
        w.on('finish', () => { finished = true; });
        await writeAll(w, ['aa', 'bb', 'cc', 'dd', 'ee']);
        assert.equal(got.join(''), 'aabbccddee', 'some chunks are missing or out of order');
        assert.ok(finished, 'it resolved before the stream finished');
        assert.ok(!flooded, 'you kept writing after write() returned false');
    }],
    ['[JS] promiseAll', async () => {
        assert.deepEqual(await promiseAll([wait(30, 'slow'), wait(5, 'fast'), 5]), ['slow', 'fast', 5]);
        assert.deepEqual(await promiseAll([]), [], 'an empty array should resolve to []');
        const start = Date.now();
        await assert.rejects(async () => promiseAll([wait(200), failAfter(5, 'boom')]), /boom/, 'it should reject when one rejects');
        assert.ok(Date.now() - start < 120, 'it should reject straight away, not wait for the others');
    }],
];

// Keeps one unhandled rejection from stopping the other tests.
process.on('unhandledRejection', () => {});

(async () => {
    const only = Number(process.argv[2]);
    let passed = 0;
    for (const [i, [name, test]] of problems.entries()) {
        if (only && only !== i + 1) continue;
        let result = 'PASS', why = '', timer;
        try {
            const limit = new Promise((_, no) => { timer = setTimeout(no, 1500, new Error('took too long: something never resolved')); });
            await Promise.race([Promise.resolve().then(test), limit]);
            passed++;
        } catch (err) {
            result = err.message === 'TODO' ? 'TODO' : 'FAIL';
            why = result === 'FAIL' ? '  -> ' + (err.message.startsWith('Expected') ? err.message : err.message.split('\n')[0]) : '';
        }
        clearTimeout(timer);
        console.log(`${result}  ${i + 1}. ${name}${why}`);
    }
    if (!only) console.log(`\n${passed} / ${problems.length} passed`);
    process.exit();
})();
