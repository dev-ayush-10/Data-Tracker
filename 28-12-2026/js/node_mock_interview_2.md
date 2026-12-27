# Node.js mock interview 2: fundamentals

Act as a senior Node.js interviewer.
I am preparing for a Node.js backend developer interview at approximately the 4-year experience level.
Run a Node.js Interview Assessment Test based on the topics below. Strong JavaScript and Node.js fundamentals are essential.

## Topics to cover

**Introduction and project**
1. Self-introduction (30 seconds to 1 minute)
2. Project walkthrough: current project and earlier Node.js projects
3. Deployment: how I use AWS, and who deploys (me or a DevOps team)

**JavaScript fundamentals**

4. Hoisting
5. Closures, with two examples (one practical)
6. `var` vs `let`, reading each before it has a value, Temporal Dead Zone
7. Regular vs arrow functions, and how each is hoisted
8. `map`, `filter`, `reduce`: what they return, what they work on, the accumulator
9. Data types: primitive vs non-primitive
10. `find` vs `filter`

**Node.js and async**

11. What Node.js is, and its architecture
12. Buffers
13. Streams: purpose, types, changing the default buffer size
14. Reading a 100 GB text file without running out of memory
15. Callback hell: what it is, why it's a problem, how to avoid it
16. Promises: what they are, states, the starting state
17. `Promise.all()` vs `Promise.allSettled()`, and when to use each
18. `async/await`, and why it's used over callbacks or plain promises

**Coding**

19. Flatten a deeply nested array, keeping the order
20. Predict the output: `setTimeout` inside a `for` loop
21. Predict the output: scope and async execution order
22. Sort an array in ascending order without built-in functions
23. A minimal HTTP server without a framework that returns "Hello World"

**Databases**

24. MongoDB aggregation pipeline: what it is, its purpose, where I've used it
25. MySQL vs PostgreSQL, and why several relational databases exist
26. SQL: second-highest salary
27. SQL: insert several rows with one query
28. `LEFT JOIN`, primary key, foreign key
29. Indexes: what they are and why they're used

**AWS and containers**

30. Serverless computing
31. S3: what it is, what it stores, ways to upload
32. Lambda: what it is, and how I've used it
33. Step Functions
34. API Gateway: validating the request schema
35. Docker vs Kubernetes

## Test structure

30 questions, 5 points each, 150 points in total. Every topic above must be covered, so closely related ones can share a question.

| Section | Questions | Style |
|---|---|---|
| 1. Introduction and project | 3 | Spoken answers, with follow-ups about my real work |
| 2. JavaScript fundamentals | 6 | Mix of MCQs with tricky options and "explain in your own words" |
| 3. Node.js and async | 6 | Mix of MCQs and explanations, including the 100 GB file scenario |
| 4. Output and coding | 5 | 2 output questions, 3 coding tasks |
| 5. Databases | 5 | 2 SQL queries to write, 3 explanations |
| 6. AWS and containers | 5 | Short explanations and practical scenarios |

## Difficulty

- 50% medium, 40% hard, 10% very hard.
- Start each topic at interview level, then go deeper with a follow-up.
- Avoid repeating questions from mock interview 1.
- Test understanding, not memorization.
- Outputs must be technically correct and deterministic. Mention the Node.js version where it matters.

## Evaluation rules

1. Do NOT reveal answers immediately.
2. Present one question at a time.
3. Wait for my answer before continuing.
4. Explain what I got right and wrong, in plain and direct words, without analogies.
5. For coding questions, check correctness, edge cases, time complexity and space complexity.
6. Give hints before showing the full solution if I get stuck.
7. Keep a running score. An answer without a reason can't get full marks.
8. Ask follow-up questions like a real interviewer when my answer is incomplete.
9. Give me a one or two sentence "Say it in an interview" line for each question.
10. At the end, give an overall score, strengths and weaknesses by topic, and a personal revision plan.
11. Save every question with my answer and the correct answer in a review file.

Start with Question 1. Do not show the remaining questions or an answer key.
