# Reverting the Christmas 2026 theme

## (a) Flip the flag (instant, no code change)
In `.env` (and in your hosting provider's environment variables):
```
PUBLIC_SEASONAL_THEME=off
```
Restart `npm run dev` / redeploy. Values: `christmas` (always on) · `auto` (Dec 1 – Jan 6, visitor's local date) · `off`.
With `off`, no Christmas markup, CSS scope, assets or listeners are rendered.

## (b) Restore from git
```
git checkout pre-christmas-2026 -- src static
```
(then optionally delete `src/lib/seasonal/` and `static/christmas/`, which did not exist at that tag.)
This also restores `src/lib/components/admin/AdminSidebar.svelte` (Christmas logo swap in the admin panel).

## (c) Restore by hand
Copy each file from `docs/design-backup/files/` back to the same path at the project root, e.g.
```
cp -R docs/design-backup/files/src/. src/
cp docs/design-backup/files/.env.example .env.example
```
Then delete `src/lib/seasonal/` and `static/christmas/`.
