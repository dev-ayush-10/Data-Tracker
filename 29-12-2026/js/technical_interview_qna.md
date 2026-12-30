# Technical interview Q&A (29-12-2026)

Questions I practised out loud. **My answer** is a cleaned-up version of what I said. **Better answer** is the one to learn.

## Node.js and Express

### 1. Node runs JavaScript on one thread. How does it handle thousands of requests, and what blocks it?

**My answer:** Node handles many requests through its asynchronous event loop. Reading heavy documents would block the main thread, so that work went to a separate Python service.

**Better answer:** "When a request needs the database, Node sends the query and doesn't wait. It handles other requests, and the event loop runs the rest of the first one when the result is ready. Heavy CPU work, like parsing a large document, blocks it."

**Fix:** async file *reading* doesn't block. *Parsing* does.

### 2. How do you secure a REST API in Express?

**My answer:** Bearer or basic auth, or an API key that the server checks before allowing the request.

**Better answer:** "I check who the user is with a token, then their role. I validate the input and add rate limiting. Everything runs over HTTPS."

**Remember:** login, role, input, limit. **Authentication** is who you are. **Authorization** is what you may do.

### 3. `Promise.all` vs `Promise.allSettled`?

**My answer:** Both wait for promises running at the same time. `allSettled` returns the status of every promise. With `all`, one failure sends you to the `catch` block.

**Better answer:** the same, plus examples. "I use `all` when I need every result, like a user and their wallet. I use `allSettled` when some can fail, like a home screen that combines several third-party responses."

**Follow-up:** if one fails in `all`, the others keep running. You just don't get their results.

### 4. What is Express middleware, and how do you handle errors in one place?

**My answer:** Middleware intercepts every request. It has `req`, `res` and `next`. Error middleware has four: `err`, `req`, `res`, `next`.

**Better answer:** "Middleware runs between the request arriving and the route handler. I use it for tokens, logging and validation. It calls `next()` or sends a response. For errors, I add one middleware with four parameters after all the routes, and routes call `next(err)`."

### 5. A user double-clicks Pay. How do you charge only once?

**My answer:** Each request has an ID. We store which IDs are processed, in the same transaction as the charge. A repeat gets an error saying it was already processed.

**Better answer:** "I put a **unique index** on the request ID and insert it first, in the same transaction as the wallet change. If two requests arrive together, only one insert succeeds."

- Use the database, not Redis. Redis can't be part of the database transaction.
- For a repeat, return the original result, not an error.

### 6. How would you handle a failed or repeated Kafka message?

I asked for this answer.

**Better answer:** "I'd retry a failed message a few times with a delay, then move it to a dead-letter queue to check later. I'd use a unique ID so the same message isn't processed twice."

## Databases

### 7. A MongoDB query is fast in QA but slow in production. How do you find and fix it?

**My answer:** Production has much more data. Find the bottleneck first, then try an index. If the query is already optimised, add caching, or move heavy writes to a queue. Sometimes removing an index helps, because indexes slow down writes.

**Better answer:** "I run `explain('executionStats')`. COLLSCAN means it reads the whole collection. I add an index on the fields we filter and sort by, then check that it shows IXSCAN."

**Fix:** removing an index speeds up **writes**, not a slow read.

### 8. When do you embed in MongoDB, and when do you reference?

**My answer:** Embed small data. Reference large data, because a document can't pass 16 MB.

**Better answer:** "I embed data that is small and read together with the parent, like a user's addresses. I reference data that keeps growing, like transactions, and index the user ID."

**Ask two things:** is it read together, and does it keep growing?

### 9. SQL vs NoSQL?

**My answer:** SQL is relational and suits linked data with a clear structure. NoSQL is non-relational and suits a schema that isn't settled yet.

**Better answer:** "PostgreSQL stores tables with a fixed structure and is strong at joins. MongoDB stores JSON-like documents that can differ in shape."

**Follow-up:** MongoDB supports transactions across documents, on a replica set.

## Architecture and security

### 10. What is a passkey, and why is it safer than a password?

I asked for this answer, then asked where the public key is kept and what the challenge is.

**Better answer:** "The device creates two keys. The private key is never sent to us, and the server side keeps the public key. At login the server sends a **challenge**, a random one-time string. The fingerprint unlocks the private key, the device signs the string, and the server checks the signature."

- **Safer because** there's no password to steal, and it doesn't work on a fake website.
- **The public key** is stored permanently, in the auth provider or in your database. It can only check signatures.
- **The challenge is new each time,** so a copied signature can't be reused.

### 11. Does 100% test coverage mean there are no bugs?

**My answer:** No.

**Better answer:** "No. Coverage shows which code ran, not whether the result was checked. It also can't show a case we forgot to test, like the same webhook arriving twice."

### 12. How do you read from many customers' AWS accounts safely, and what if one fails?

I asked for this answer.

**Better answer:** "The customer creates a read-only IAM role. We call STS AssumeRole for temporary credentials, with an external ID for each customer. Each account is processed separately, so one failure is logged and retried while the others continue."

## React

### 13. State vs props?

**My answer:** State is a current snapshot of a component, and it can change. Props are arguments passed to a component, and they're read-only.

**Better answer:** "State is data a component owns and remembers between renders, like the text in a search box. Changing it renders the component again. Props are passed in by the parent, like a `userName`, and are read-only."

### 14. When does `useEffect` run? (skipped)

| Dependency array | Runs |
|---|---|
| None | After every render |
| `[]` | After the first render |
| `[id]` | After the first render, and when `id` changes |

## Recursion: path to a number in a nested array

**My attempt:** saved the path in `ans` and carried on looping.

**What was wrong**
- `ans = [i, ...path]` stored the path but never returned it, so the parent got `null`.
- A shared `ans` was overwritten by later matches.

**Correct idea:** return `[i, ...path]` as soon as the child finds something. I solved it on 30 December: [find_paths.js](../../30-12-2026/dsa/find_paths.js).
