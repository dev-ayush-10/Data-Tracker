# SQL refresher: 10 problems with solutions (24-12-2026)

- Read the problem, say the pattern out loud, then check the solution.
- Uses the same tables as `23-12-2026/sql/sql_practice.js`, but the questions are different.
- Every query was run on SQLite, and the results below are real. The SQL is also standard Postgres.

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

**Remember:** `WHERE` filters first, then `ORDER BY` sorts, then `LIMIT` cuts.

| id | amount |
|---|---|
| 5 | 1500 |
| 2 | 1200 |
| 4 | 800 |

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

**Remember:** `WHERE` filters rows before grouping. `HAVING` filters groups after it.

| name | paid_orders | total |
|---|---|---|
| Aman | 3 | 1400 |
| Bela | 2 | 1400 |

## 3. Total paid amount for every customer. Show 0 if they have none.

**Pattern:** LEFT JOIN + COALESCE

```sql
SELECT c.name, COALESCE(SUM(o.amount), 0) AS total
FROM customers c
LEFT JOIN orders o ON o.customer_id = c.id AND o.status = 'paid'
GROUP BY c.id, c.name
ORDER BY c.name;
```

**Remember:** Keep the status check in `ON`. In `WHERE` it would remove Disha, whose order columns are all NULL.

| name | total |
|---|---|
| Aman | 1400 |
| Bela | 1400 |
| Chirag | 1500 |
| Disha | 0 |

## 4. Every employee with their manager's name. Keep people who have no manager.

**Pattern:** Self join

```sql
SELECT e.name AS employee, m.name AS manager
FROM employees e
LEFT JOIN employees m ON m.id = e.manager_id
ORDER BY e.id;
```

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

## 5. Departments with no employees

**Pattern:** NOT EXISTS

```sql
SELECT d.name
FROM departments d
WHERE NOT EXISTS (
  SELECT 1 FROM employees e WHERE e.department_id = d.id
);
```

**Remember:** Avoid `NOT IN` here: Vikram's `department_id` is NULL, and one NULL makes `NOT IN` return no rows at all.

| name |
|---|
| Legal |

## 6. Salaries that more than one person earns

**Pattern:** Finding duplicates

```sql
SELECT salary, COUNT(*) AS people
FROM employees
GROUP BY salary
HAVING COUNT(*) > 1
ORDER BY salary DESC;
```

**Remember:** Group by the value that should be unique, then keep groups bigger than 1. The same query finds duplicate emails.

| salary | people |
|---|---|
| 120000 | 2 |
| 90000 | 2 |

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

**Remember:** Each `CASE` turns a row into 1 or 0, so the `SUM` becomes a count. This turns rows into columns.

| name | paid | failed |
|---|---|---|
| Aman | 3 | 1 |
| Bela | 2 | 0 |
| Chirag | 1 | 0 |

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

**Remember:** Work out the averages first in a CTE (a named temporary result), then join each employee to theirs.

| name | salary |
|---|---|
| Asha | 120000 |
| Karan | 120000 |
| Meera | 80000 |
| Divya | 85000 |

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

**Remember:** Number the rows inside each customer, then keep number 1. You need the CTE because `WHERE` can't use a window function directly.

| name | order_id | amount |
|---|---|---|
| Aman | 4 | 800 |
| Bela | 2 | 1200 |
| Chirag | 5 | 1500 |

## 10. Running total of all paid orders, oldest first. Include guests.

**Pattern:** SUM() OVER

```sql
SELECT id, created_at, amount,
  SUM(amount) OVER (ORDER BY created_at, id) AS running_total
FROM orders
WHERE status = 'paid'
ORDER BY created_at, id;
```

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
