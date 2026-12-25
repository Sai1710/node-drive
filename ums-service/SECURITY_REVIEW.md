# ums-service Auth: Open Bugs

Skeleton only. The signup, login, refresh and logout flow is in place and `tsc` passes. This lists only things that are bugs. Hardening, cleanup and scaling are parked for later.

## Bugs

None open.

Fixed since the last version of this file: the startup `console.log` of the private key, `validateToken` reporting every failure as a bad token, and `cors` being registered after `express.json()`.

Not run yet: the happy path against a real database (signup, login, refresh, rotation, logout). No local MongoDB was available to test it against.
