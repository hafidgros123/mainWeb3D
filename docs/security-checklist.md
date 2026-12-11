# Security test list (run before every deploy)

Use two throwaway accounts: one admin (added by hand in SQL), one normal.

## Admin and gamble
- [ ] Normal user types `/94` or `/95` in chat: the video plays, no admin rights, the notice says it only counts after a real roll.
- [ ] Console: `supabase.rpc('grant_gamble_admin')` without a fresh 94/95 roll returns `false`.
- [ ] Console: `supabase.rpc('consume_dice_roll')` returns a `total` between 5 and 100 and uses up one roll.
- [ ] Normal user types `/3`: glitch plays first, then the quiz. Failing it deletes the account.
- [ ] Admin types `/3` and fails the quiz: one message, becomes a normal user, title is gone, account still exists, admin buttons disappear without reload.
- [ ] Same admin types `/3` again within 30 seconds: nothing else happens.

## Dice
- [ ] Normal user: 5 rolls, then "No rolls left today". Counter shows 5 after midnight UTC.
- [ ] Admin: infinity sign, no limit.
- [ ] Signed-out visitor: 5 rolls, counted in the browser.

## Comments and profile
- [ ] Normal user cannot delete someone else's comment. Admin can.
- [ ] Normal user cannot set a title. Admin can.
- [ ] A 501-character comment is refused.

## Chat and Worker
- [ ] A 501-character chat message is refused (the input stops at 500).
- [ ] Without signing in, `/api/chat` answers 401.
- [ ] `/api/delete-account` no longer exists (404).

## Site
- [ ] `/watch?src=/\evil.com/x.mp4` goes to the home page.
- [ ] Browser console on the live site: look for `Content-Security-Policy-Report-Only` warnings. Fix real ones, then switch the header to enforcing.
- [ ] Supabase security check shows nothing new (ask Claude to run it).

## Where to look when something odd happens
In the Supabase SQL editor: `select * from public.security_log order by id desc limit 50;`
