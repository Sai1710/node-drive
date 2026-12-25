# ums-service TODO (to implement later)

Settings page in the client has placeholder UI waiting on these.

## Missing endpoints

- [ ] **Change password** — `POST /auth/change-password` (auth required)
  - body: `{ current_password, new_password, confirm_password }`
  - verify current password with `comparePassword`; apply the same password rules as signup
  - revoke every other session of the user (set `revoked_at`), keep the current one
- [ ] **Delete account** — `DELETE /auth/account` (auth required)
  - body: `{ password }` to confirm
  - delete the user and all their sessions (`session_model.deleteMany({ user_id })`)
  - decide what happens to their files (file-service must be told; see below)
- [ ] **Storage usage** — `GET /user/storage` (or in file-service)
  - client shows "X of Y used"; currently mocked in `client/src/data/mockFiles.ts`
  - needs a per-user quota and a sum of file sizes (file-service owns the files)
- [ ] **Current user** — `GET /auth/me`
  - returns `{ id, email }` so the client no longer has to keep the email in localStorage
    (access tokens carry only `sub` and `sid`)

## Housekeeping

- [ ] A way to delete test users (the account `e2e.1798195134683@example.com` is still in the DB)
- [ ] Remove unused code: `fs` import and commented `validateRefreshToken` in `session.schema.ts`,
      `Router` import in `app.configuration.ts`
- [ ] `npm uninstall express-rate-limit` (no longer used)
- [ ] Friendlier validation messages (see `auth.schema.ts`; add a message to every zod rule)
- [ ] Login schema should not apply password-strength rules (see "Zod" notes in chat): use
      `z.string().min(1).max(72)` so a wrong password is a 401, not a 400

## Cross-service

- [ ] file-service must verify ums tokens: RS256 public key, `algorithms: ["RS256"]`,
      issuer `ums-service`, audience `drive-api`, user id = `decoded.sub`
