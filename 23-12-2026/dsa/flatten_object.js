// 23-12-2026 — Recursion on nested objects: flatten an object
// Run: node flatten_object.js  -> each test prints PASS / FAIL

// ─────────────────────────────────────────────────────────────
// Problem
// ─────────────────────────────────────────────────────────────
// Given a nested object, return a flat object with only one level.
// Each new key is the full path to the value, joined with dots.
//
//   { a: 1 }                   ->  { 'a': 1 }
//   { a: { b: 1 } }            ->  { 'a.b': 1 }
//   { a: { b: 1, c: 2 }, d: 3 }  ->  { 'a.b': 1, 'a.c': 2, 'd': 3 }
//   { a: { b: { c: 1 } } }     ->  { 'a.b.c': 1 }
//
// Rules:
// - Use recursion.
// - Only open plain objects. Arrays and null are values: keep them as they are.
// - An empty object inside adds nothing.
// - Don't change the input object.

// ─────────────────────────────────────────────────────────────
// Answer these BEFORE you code
// ─────────────────────────────────────────────────────────────
// 1. One shared answer, or does each call return its own?
//    ->
// 2. What do I pass down to the child?
//    ->
// 3. When do I stop opening and save the value?
//    ->

function flattenObject(obj) {

    for(let key in obj){
        
    }


}

// ─────────────────────────────────────────────────────────────
// Tests — don't edit below
// ─────────────────────────────────────────────────────────────
function check(label, got, expected) {
    const g = JSON.stringify(got);
    const e = JSON.stringify(expected);
    console.log(`${g === e ? 'PASS' : 'FAIL'}  ${label}  -> got ${g}, expected ${e}`);
}

check('already flat', flattenObject({ a: 1, b: 2 }), { a: 1, b: 2 });
check('one level', flattenObject({ a: { b: 1 } }), { 'a.b': 1 });
check('mixed', flattenObject({ a: { b: 1, c: 2 }, d: 3 }), { 'a.b': 1, 'a.c': 2, d: 3 });
check('three levels', flattenObject({ a: { b: { c: 1 } } }), { 'a.b.c': 1 });
check('same key in two places', flattenObject({ x: { id: 1 }, y: { id: 2 } }), { 'x.id': 1, 'y.id': 2 });
check('null is a value', flattenObject({ a: { b: null } }), { 'a.b': null });
check('array is a value', flattenObject({ a: { b: [1, 2] } }), { 'a.b': [1, 2] });
check('0, false and empty string', flattenObject({ a: { b: 0, c: false, d: '' } }), { 'a.b': 0, 'a.c': false, 'a.d': '' });
check('empty object inside', flattenObject({ a: {}, b: 1 }), { b: 1 });
check('empty input', flattenObject({}), {});

const input = { a: { b: 1 }, c: 2 };
flattenObject(input);
check('input not changed', input, { a: { b: 1 }, c: 2 });
