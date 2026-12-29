# file-service: security and bug review

Scope: bugs and security issues only. Left out on purpose (as agreed for ums-service):
rate limiting, logging, pagination and anything about hosting or scale.

"Verified" = reproduced by running the compiled service with a dummy secret (no real DB or AWS).
"Read" = found by reading the code.

## Fixed in this pass

- `asyncHandler` removed from `file.controller.ts` and `file.middleware.ts` (Express 5.2.1 forwards
  rejected promises itself). Verified: the same requests give identical responses before and after.
- Client list URL fixed (`GET /file?folder_id=`); the client used to call `/file/folder`, which does not exist.

## High

1. **Tokens from ums-service are rejected (Read + Verified).**
   `file.middleware.ts` verifies with the old shared `ACCESS_TOKEN_SECRET` (HS256) and reads `req.user._id`.
   ums-service issues RS256 tokens carrying `sub`/`sid`. Fix: verify with ums's public key,
   `algorithms: ["RS256"]`, `issuer: "ums-service"`, `audience: "drive-api"`, and use `decoded.sub` as the user id.
   Also reject a token that has no `sub`.
2. **Expired or invalid tokens return 500, not 401 (Verified).** `jwt.verify` throws, the shared
   `errorHandler` has no status for it, so the client gets `500 "jwt expired"`. The client's refresh logic
   only reacts to 401. Fix: wrap only `jwt.verify` in try/catch and throw `ApiError(401, ...)`.
3. **`completeUpload` has no ownership check (Read).** `fileModel.findById(file_id)` ignores the caller.
   Any signed-in user who knows a file id can finalise someone else's upload. Fix: query with
   `{ _id: file_id, user_id }` and require `status === "pending"`.
4. **Huge `size` can exhaust the server (Read).** `initializeUpload` creates one presigned URL per 10 MB
   in a loop. `size: 1e15` means ~100 million iterations; negative or non-numeric sizes are unchecked.
   S3 allows at most 10,000 parts. Fix: validate `size` as an integer between 1 and a maximum.

## Medium

5. **Folders cannot be renamed or deleted (Read).** `renameFile`, `deleteFile` and `getFileData` require
   `s3_key` and `status === "uploaded"`, which folders never have, so they return 404. Deleting a folder
   also does not trash its contents (use `ancestors`).
6. **My Drive lists every file, not just the top level (Read).** `getAllFiles` without `folder_id` has no
   `parent_id: null` filter, so files inside folders also appear at the top level.
7. **Trashed files are still reachable by id (Read).** Preview, data, rename and delete do not check
   `is_trashed`.
8. **No input validation anywhere (Read + Verified).** Bodies and query values go straight to Mongoose:
   bad ids give `500 "Cast to ObjectId failed for value ... for model File"` (leaks internals);
   `file_name`/`folder_name`/`parts` of the wrong type give 500; an object such as `{"$ne": ...}` in
   `parent_id` is accepted by the `_id` cast (limited to the caller's own data by `user_id`).
   Use zod as in ums-service.
9. **Error handler leaks internals (Verified).** `drive-common`'s `errorHandler` returns `err.message` of
   any unknown error with `error.statusCode || 500` (Mongoose, AWS SDK messages) and adds the stack when
   `NODE_ENV === "development"`. ums-service has its own safe handler: copy `apiError`, `apiResponse` and
   `errorHandler` into `src/utils`.
10. **SQS consumer can loop on one bad message (Read).** `JSON.parse(m.Body).Records[0]` throws for the
    S3 test event or any other body shape, the message is never deleted and is redelivered. Only the first
    record of a batch is handled. A non-ObjectId key also throws. Handle all records, skip unknown shapes.
11. **Startup problems (Read).** `connectToDB()` is not awaited, and with no `MONGODB_URI` it skips
    connecting but still logs "Database is connected". `runSqsConsumer()` is not caught, so a bad AWS
    credential or queue name is an unhandled rejection. Env is not validated (use zod like ums).
12. **CORS runs after the body parser (Read).** A malformed-JSON 400 or an oversized 413 reaches the
    browser without CORS headers and shows up as a CORS error. Register `cors()` first.
13. **Build does not type-check (Verified).** `tsc` reports TS2322 at `file.controller.ts:135`
    (`folder_id` is `string | ParsedQs | array`). `npm run build` exits non-zero.

## Low

14. Logout does not take effect here: file-service only checks the JWT signature, so an access token works
    until it expires (15 min) even after ums-service revoked the session. Acceptable trade-off; know it.
15. Unknown routes return Express's HTML 404 (Verified). Add a JSON 404 handler as in ums.
16. Declared `size` and `mime_type` are not enforced by S3 (the presigned PUT is not bound to them).
17. Presigned GET URLs have no `ResponseContentDisposition`, so an uploaded HTML file is shown inline from
    the bucket domain.
18. Missing folder name returns 403 (should be 400); typos "doesnt exisy"; `ancestors` is `null` for files
    but `[]` for folders.
19. Incomplete uploads (status `pending`) appear in listings, and a failed S3 call after
    `fileModel.create` leaves an orphan record.
20. Responses include `s3_key` and `upload_id`.
21. Cleanup: `bcrypt` and `@types/bcrypt` are unused; `server.ts` imports `App` twice; a debug
    `console.log("1", ...)` in the consumer; two copies of the models (`src/database` and `drive-common`,
    controllers use the latter) will drift.
