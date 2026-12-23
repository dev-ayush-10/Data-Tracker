// 23-12-2026 — SQL practice: 10 problems, easy to window functions
// Run all:  node 23-12-2026/sql/sql_practice.js
// Run one:  node 23-12-2026/sql/sql_practice.js 5
//
// Write your SQL between the backticks. An empty one prints TODO.
// Uses the SQLite built into Node, so there is nothing to install.
// All 10 can be solved with SQL that also works in Postgres.
// Column names don't matter, but column order and row order do.

// ─────────────────────────────────────────────────────────────
// Tables
// ─────────────────────────────────────────────────────────────
const setup = `
CREATE TABLE departments (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO departments VALUES
  (1, 'Engineering'), (2, 'Sales'), (3, 'HR'), (4, 'Legal');

CREATE TABLE employees (
  id INTEGER PRIMARY KEY, name TEXT, department_id INTEGER, manager_id INTEGER, salary INTEGER
);
INSERT INTO employees VALUES
  (1,  'Asha',   1,    NULL, 120000),
  (2,  'Ravi',   1,    1,    90000),
  (3,  'Neha',   1,    1,    90000),
  (4,  'Karan',  1,    2,    120000),
  (5,  'Meera',  2,    NULL, 80000),
  (6,  'Imran',  2,    5,    60000),
  (7,  'Divya',  2,    5,    85000),
  (8,  'Tara',   3,    NULL, 50000),
  (9,  'Vikram', NULL, NULL, 40000),
  (10, 'Om',     1,    2,    70000);

CREATE TABLE customers (id INTEGER PRIMARY KEY, name TEXT);
INSERT INTO customers VALUES (1, 'Aman'), (2, 'Bela'), (3, 'Chirag'), (4, 'Disha');

-- customer_id is NULL for a guest order
CREATE TABLE orders (
  id INTEGER PRIMARY KEY, customer_id INTEGER, amount INTEGER, status TEXT, created_at TEXT
);
INSERT INTO orders VALUES
  (1, 1,    500,  'paid',   '2026-12-01'),
  (2, 2,    1200, 'paid',   '2026-12-02'),
  (3, 1,    300,  'failed', '2026-12-12'),
  (4, 1,    800,  'paid',   '2026-12-05'),
  (5, 3,    1500, 'paid',   '2026-12-05'),
  (6, 2,    200,  'paid',   '2026-12-08'),
  (7, 1,    100,  'paid',   '2026-12-09'),
  (8, NULL, 400,  'paid',   '2026-12-10');
`;

// ─────────────────────────────────────────────────────────────
// Part 1: Joins and grouping
// ─────────────────────────────────────────────────────────────

// 1. Customers who have never placed an order.
//    Columns: name
const q1 = ``;

// 2. How many employees each department has. Include departments with 0.
//    Columns: department name, count     Order: department name
const q2 = ``;

// 3. Departments whose average salary is above 70000.
//    Columns: department name, average salary     Order: average, highest first
const q3 = ``;

// 4. Employees who earn more than their own manager.
//    Columns: employee name, manager name     Order: employee name
const q4 = ``;

// 5. The second-highest salary in the company.
//    Two people share the top salary, so that still counts as one salary.
//    Columns: salary
const q5 = ``;

// ─────────────────────────────────────────────────────────────
// Part 2: Window functions
// ─────────────────────────────────────────────────────────────
// A window function works across related rows but keeps every row:
//   SOME_FUNCTION() OVER (PARTITION BY <group> ORDER BY <column>)

// 6. ROW_NUMBER vs RANK vs DENSE_RANK, for Engineering (department 1) only.
//    Number the salaries from the highest, in all three ways.
//    For ROW_NUMBER, break ties by the lower employee id.
//    Columns: name, row_number, rank, dense_rank     Order: row_number
const q6 = ``;

// 7. Employees with the top 2 salaries in each department.
//    Ties count as one salary, so more than 2 people can appear.
//    Skip employees with no department.
//    Columns: department name, employee name, salary
//    Order: department name, salary highest first, employee id
const q7 = ``;

// 8. Each customer's latest order, by created_at (any status).
//    Skip guest orders, and customers with no orders.
//    Columns: customer name, order id, amount     Order: customer name
const q8 = ``;

// 9. Running total of PAID orders for each customer, oldest first. Skip guests.
//    Columns: customer name, created_at, amount, running total
//    Order: customer name, created_at
const q9 = ``;

// 10. For each PAID order, the change from that customer's previous paid order.
//     The first order has no previous one, so its change is NULL. Skip guests.
//     Columns: customer name, order id, amount, change
//     Order: customer name, created_at
const q10 = ``;

// ─────────────────────────────────────────────────────────────
// Tests — don't edit below (the expected answers are here)
// ─────────────────────────────────────────────────────────────
const { DatabaseSync } = require('node:sqlite');

const tests = [
    ['never ordered', q1, [['Disha']]],
    ['employees per department', q2, [['Engineering', 5], ['HR', 1], ['Legal', 0], ['Sales', 3]]],
    ['average salary above 70000', q3, [['Engineering', 98000], ['Sales', 75000]]],
    ['earns more than manager', q4, [['Divya', 'Meera'], ['Karan', 'Ravi']]],
    ['second-highest salary', q5, [[90000]]],
    ['three kinds of ranking', q6, [
        ['Asha', 1, 1, 1], ['Karan', 2, 1, 1], ['Ravi', 3, 3, 2], ['Neha', 4, 3, 2], ['Om', 5, 5, 3],
    ]],
    ['top 2 salaries per department', q7, [
        ['Engineering', 'Asha', 120000], ['Engineering', 'Karan', 120000],
        ['Engineering', 'Ravi', 90000], ['Engineering', 'Neha', 90000],
        ['HR', 'Tara', 50000],
        ['Sales', 'Divya', 85000], ['Sales', 'Meera', 80000],
    ]],
    ['latest order per customer', q8, [['Aman', 3, 300], ['Bela', 6, 200], ['Chirag', 5, 1500]]],
    ['running total', q9, [
        ['Aman', '2026-12-01', 500, 500], ['Aman', '2026-12-05', 800, 1300], ['Aman', '2026-12-09', 100, 1400],
        ['Bela', '2026-12-02', 1200, 1200], ['Bela', '2026-12-08', 200, 1400],
        ['Chirag', '2026-12-05', 1500, 1500],
    ]],
    ['change from previous order', q10, [
        ['Aman', 1, 500, null], ['Aman', 4, 800, 300], ['Aman', 7, 100, -700],
        ['Bela', 2, 1200, null], ['Bela', 6, 200, -1000],
        ['Chirag', 5, 1500, null],
    ]],
];

function show(rows) {
    return rows.length ? rows.map((r) => `        ${JSON.stringify(r)}`).join('\n') : '        (no rows)';
}

const only = Number(process.argv[2]) || null;
let passed = 0;

tests.forEach(([label, sql, expected], i) => {
    const n = i + 1;
    if (only && only !== n) return;
    if (!sql.trim()) return console.log(`TODO  ${n}. ${label}`);

    const db = new DatabaseSync(':memory:'); // fresh data for every problem
    db.exec(setup);
    try {
        const statement = db.prepare(sql);
        statement.setReturnArrays(true); // arrays keep columns that share a name
        const got = statement.all();
        if (JSON.stringify(got) === JSON.stringify(expected)) {
            passed++;
            console.log(`PASS  ${n}. ${label}`);
        } else {
            console.log(`FAIL  ${n}. ${label}\n      got:\n${show(got)}\n      expected:\n${show(expected)}`);
        }
    } catch (err) {
        console.log(`ERROR ${n}. ${label}  -> ${err.message}`);
    } finally {
        db.close();
    }
});

console.log(`\n${passed} / ${only ? 1 : tests.length} passed`);
