# SQL refresher: 10 problems with solutions (24-12-2026)

- Read the problem, say the pattern out loud, then check the solution.
- Uses the same tables as `23-12-2026/sql/sql_practice.js`, but the questions are different.
- Every query was run on SQLite, and the results below are real. The SQL is also standard Postgres.

**How to start any problem:** finish the sentence "I need one row per ___, from the tables ___, keeping only ___."

**Order SQL runs in:** `FROM/JOIN` → `WHERE` → `GROUP BY` → `HAVING` → `SELECT` (window functions too) → `ORDER BY` → `LIMIT`

---

## Tables

**departments**

| id | name |
|---|---|
| 1 | Engineering |
| 2 | Sales |
| 3 | HR |
| 4 | Legal |

**employees**

| id | name | department_id | manager_id | salary |
|---|---|---|---|---|
| 1 | Asha | 1 | NULL | 120000 |
| 2 | Ravi | 1 | 1 | 90000 |
| 3 | Neha | 1 | 1 | 90000 |
| 4 | Karan | 1 | 2 | 120000 |
| 5 | Meera | 2 | NULL | 80000 |
| 6 | Imran | 2 | 5 | 60000 |
| 7 | Divya | 2 | 5 | 85000 |
| 8 | Tara | 3 | NULL | 50000 |
| 9 | Vikram | NULL | NULL | 40000 |
| 10 | Om | 1 | 2 | 70000 |

**customers**

| id | name |
|---|---|
| 1 | Aman |
| 2 | Bela |
| 3 | Chirag |
| 4 | Disha |

**orders**

| id | customer_id | amount | status | created_at |
|---|---|---|---|---|
| 1 | 1 | 500 | paid | 2026-12-01 |
| 2 | 2 | 1200 | paid | 2026-12-02 |
| 3 | 1 | 300 | failed | 2026-12-12 |
| 4 | 1 | 800 | paid | 2026-12-05 |
| 5 | 3 | 1500 | paid | 2026-12-05 |
| 6 | 2 | 200 | paid | 2026-12-08 |
| 7 | 1 | 100 | paid | 2026-12-09 |
| 8 | NULL | 400 | paid | 2026-12-10 |

---

## 1. The 3 biggest paid orders

**Pattern:** Filter, sort, limit

```sql
SELECT id, amount
FROM orders
WHERE status = 'paid'
ORDER BY amount DESC
LIMIT 3;
```

**Step by step:**

1. `FROM orders` starts with all 8 orders.
2. `WHERE status = 'paid'` drops order 3 (failed), which leaves 7.
3. `ORDER BY amount DESC` puts the biggest first: 1500, 1200, 800, 500, ...
4. `LIMIT 3` keeps the first three.

**Remember:** `WHERE` filters first, then `ORDER BY` sorts, then `LIMIT` cuts.

| id | amount |
|---|---|
| 5 | 1500 |
| 2 | 1200 |
| 4 | 800 |

**Common mistake:** Leaving out `ORDER BY`. `LIMIT 3` then gives you any 3 rows, not the biggest 3.

## 2. Customers with more than 1 paid order, with the count and total. Skip guests.

**Pattern:** GROUP BY + HAVING

```sql
SELECT c.name, COUNT(*) AS paid_orders, SUM(o.amount) AS total
FROM customers c
JOIN orders o ON o.customer_id = c.id
WHERE o.status = 'paid'
GROUP BY c.id, c.name
HAVING COUNT(*) > 1
ORDER BY c.name;
```

**Step by step:**

1. The `JOIN` pairs each order with its customer. The guest order has no match, so it drops out. 7 rows are left.
2. `WHERE` drops the failed order, which leaves 6.
3. `GROUP BY` makes one pile per customer: Aman 3 rows, Bela 2, Chirag 1.
4. `HAVING COUNT(*) > 1` drops Chirag's pile.
5. `SELECT` prints one row per pile, with its count and sum.

**Remember:** `WHERE` filters rows before grouping. `HAVING` filters groups after it.

| name | paid_orders | total |
|---|---|---|
| Aman | 3 | 1400 |
| Bela | 2 | 1400 |

**Common mistake:** Writing `WHERE COUNT(*) > 1`. This is an error, because the piles don't exist yet when `WHERE` runs.

## 3. Total paid amount for every customer. Show 0 if they have none.

**Pattern:** LEFT JOIN + COALESCE

```sql
SELECT c.name, COALESCE(SUM(o.amount), 0) AS total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY c.name;
```

**Step by step:**

1. `LEFT JOIN` keeps every customer, even one with no matching order.
2. The `ON` line says what counts as a match: same customer, and paid.
3. Disha has no match, so she gets one row with NULL in every order column.
4. `SUM` of only NULLs is NULL, not 0.
5. `COALESCE(x, 0)` means "use x, but if it is NULL use 0", so Disha shows 0.

**Remember:** Keep the status check in `ON`. In `WHERE` it would remove Disha, whose order columns are all NULL.

| name | total |
|---|---|
| Aman | 1400 |
| Bela | 1400 |
| Chirag | 1500 |
| Disha | 0 |

**Common mistake:** Moving `o.status = 'paid'` into `WHERE`. Disha's status is NULL, which is not equal to `'paid'`, so she disappears.

## 4. Every employee with their manager's name. Keep people who have no manager.

**Pattern:** Self join

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;
```

**Step by step:**

1. Imagine two printed copies of the employees table. `e` is the person, `m` is where you look up the manager.
2. For Ravi, `e.manager_id` is 1. Find the row in `m` with `id = 1`: that is Asha.
3. Asha's `manager_id` is NULL, so nothing matches. `LEFT JOIN` keeps her and shows NULL as the manager.

**Remember:** Use the same table twice with two names: `e` is the employee, `m` is the manager.

| employee | manager |
|---|---|
| Asha | NULL |
| Ravi | Asha |
| Neha | Asha |
| Karan | Ravi |
| Meera | NULL |
| Imran | Meera |
| Divya | Meera |
| Tara | NULL |
| Vikram | NULL |
| Om | Ravi |

**Common mistake:** Using a plain `JOIN`. Asha, Meera, Tara and Vikram have no manager, so they vanish and you get 6 rows instead of 10.

## 5. Departments with no employees

**Pattern:** NOT EXISTS

```sql
SELECT d.name
FROM departments d
WHERE NOT EXISTS (
  SELECT 1 FROM employees e WHERE e.department_id = d.id
);
```

**Step by step:**

1. Take the departments one at a time.
2. For each one, the inner query asks: is there any employee with this `department_id`?
3. Engineering, Sales and HR: yes, so `NOT EXISTS` is false and they are dropped.
4. Legal: no rows found, so `NOT EXISTS` is true and it stays.

`SELECT 1` is just a placeholder. `EXISTS` only cares whether a row was found, not what is in it.

**Remember:** Avoid `NOT IN` here: Vikram's `department_id` is NULL, and one NULL makes `NOT IN` return no rows at all.

| name |
|---|
| Legal |

**Common mistake:** `WHERE d.id NOT IN (SELECT department_id FROM employees)`. The list contains NULL, so SQL can't be sure that 4 is not in it, and you get no rows.

## 6. Salaries that more than one person earns

**Pattern:** Finding duplicates

```sql
SELECT salary, COUNT(*) AS people
FROM employees
GROUP BY salary
HAVING COUNT(*) > 1
ORDER BY salary DESC;
```

**Step by step:**

1. `GROUP BY salary` makes one pile per different salary.
2. `COUNT(*)` counts the people in each pile.
3. 120000 has Asha and Karan, and 90000 has Ravi and Neha. Every other pile has 1 person.
4. `HAVING COUNT(*) > 1` keeps only those two piles.

**Remember:** Group by the value that should be unique, then keep groups bigger than 1. The same query finds duplicate emails.

| salary | people |
|---|---|
| 120000 | 2 |
| 90000 | 2 |

**Common mistake:** Adding `name` to `SELECT`. A pile has several names, so Postgres gives an error. SQLite quietly picks one of them.

## 7. Paid and failed order counts for each customer, side by side. Skip guests and customers with no orders.

**Pattern:** CASE inside SUM

```sql
SELECT c.name,
  SUM(CASE WHEN o.status = 'paid' THEN 1 ELSE 0 END) AS paid,
  SUM(CASE WHEN o.status = 'failed' THEN 1 ELSE 0 END) AS failed
FROM customers c
JOIN orders o ON o.customer_id = c.id
GROUP BY c.id, c.name
ORDER BY c.name;
```

**Step by step:**

1. Join customers to orders. Aman gets 4 rows: paid, failed, paid, paid.
2. The first `CASE` turns them into 1, 0, 1, 1. The sum is 3, his paid count.
3. The second `CASE` turns them into 0, 1, 0, 0. The sum is 1, his failed count.
4. `GROUP BY` does this separately for each customer.

**Remember:** Each `CASE` turns a row into 1 or 0, so the `SUM` becomes a count. This turns rows into columns.

| name | paid | failed |
|---|---|---|
| Aman | 3 | 1 |
| Bela | 2 | 0 |
| Chirag | 1 | 0 |

**Common mistake:** Using `COUNT` instead of `SUM` with `ELSE 0`. `COUNT` counts every value that isn't NULL, and 0 isn't NULL, so Aman's paid count would be 4.

## 8. Employees who earn more than their department's average

**Pattern:** CTE

```sql
WITH dept_avg AS (
  SELECT department_id, AVG(salary) AS avg_salary
  FROM employees
  GROUP BY department_id
)
SELECT e.name, e.salary
FROM employees e
JOIN dept_avg a ON a.department_id = e.department_id
WHERE e.salary > a.avg_salary
ORDER BY e.id;
```

**Step by step:**

1. The CTE runs first and gives a small table of averages: Engineering 98000, Sales 75000, HR 50000.
2. The `JOIN` puts the right average next to each employee, for example Ravi: 90000 and 98000.
3. `WHERE` compares the two numbers on the same row. Ravi is below, so he is dropped.
4. Tara earns exactly HR's average, so `>` drops her. Vikram has no department, so he never joins.

**Remember:** Work out the averages first in a CTE (a named temporary result), then join each employee to theirs.

| name | salary |
|---|---|
| Asha | 120000 |
| Karan | 120000 |
| Meera | 80000 |
| Divya | 85000 |

**Common mistake:** Writing `WHERE salary > AVG(salary)`. This is an error, because `WHERE` looks at one row and an average needs many.

## 9. Each customer's biggest paid order. Skip guests.

**Pattern:** ROW_NUMBER (top 1 per group)

```sql
WITH ranked AS (
  SELECT customer_id, id, amount,
    ROW_NUMBER() OVER (
      PARTITION BY customer_id ORDER BY amount DESC, id
    ) AS rn
  FROM orders
  WHERE status = 'paid' AND customer_id IS NOT NULL
)
SELECT c.name, r.id AS order_id, r.amount
FROM ranked r
JOIN customers c ON c.id = r.customer_id
WHERE r.rn = 1
ORDER BY c.name;
```

**Step by step:**

1. Inside the CTE, `WHERE` keeps paid orders that aren't from guests.
2. `PARTITION BY customer_id` splits them by customer, and the numbering restarts for each one.
3. `ORDER BY amount DESC` puts the biggest first, so it gets number 1. `id` breaks ties.
4. Aman's orders become: order 4 (800) = 1, order 1 (500) = 2, order 7 (100) = 3.
5. The outer query keeps `rn = 1` and joins `customers` to get the name.

**Remember:** Number the rows inside each customer, then keep number 1. You need the CTE because `WHERE` can't use a window function directly.

| name | order_id | amount |
|---|---|---|
| Aman | 4 | 800 |
| Bela | 2 | 1200 |
| Chirag | 5 | 1500 |

**Common mistake:** Using `GROUP BY customer_id` with `MAX(amount)`. You get the biggest amount, but not reliably which order it came from. `ROW_NUMBER` keeps the whole row.

## 10. Running total of all paid orders, oldest first. Include guests.

**Pattern:** SUM() OVER

```sql
SELECT id, created_at, amount,
  SUM(amount) OVER (ORDER BY created_at, id) AS running_total
FROM orders
WHERE status = 'paid'
ORDER BY created_at, id;
```

**Step by step:**

1. `WHERE` keeps the 7 paid orders.
2. For each row, the window adds up everything from the first order to this one.
3. 500, then 500 + 1200 = 1700, then 1700 + 800 = 2500, and so on.
4. Unlike `GROUP BY`, no rows are merged. You still see all 7 orders.

The two `ORDER BY`s do different jobs. The one inside `OVER` decides how the sum grows, and the last one decides how the result is displayed.

**Remember:** `ORDER BY` inside `OVER` makes the sum grow row by row. Adding `id` separates orders 4 and 5, which share a date.

| id | created_at | amount | running_total |
|---|---|---|---|
| 1 | 2026-12-01 | 500 | 500 |
| 2 | 2026-12-02 | 1200 | 1700 |
| 4 | 2026-12-05 | 800 | 2500 |
| 5 | 2026-12-05 | 1500 | 4000 |
| 6 | 2026-12-08 | 200 | 4200 |
| 7 | 2026-12-09 | 100 | 4300 |
| 8 | 2026-12-10 | 400 | 4700 |

**Common mistake:** Leaving `id` out of the `OVER`. Orders 4 and 5 share a date, so they are added together and both show 4000.
