# The Lost Room (haX.baby 404 Hackathon)
Every missing URL opens a real, dim room: switch the light, take a flash photo, open the wardrobe for a key, unlock the iron gate to go home, open the curtains, play the radio hum, pin a note for the next visitor.

## Run
`npm install && npm run dev`, open `/pricng` or `/a/b/c`. Check: `curl -I http://localhost:3000/a/b/c` returns 404.

## Backend + database (optional but supported)
`app/api/room/route.ts` stores visits and pinned notes. Without env vars it uses in-memory storage; with Supabase it persists.
Set `SUPABASE_URL` and `SUPABASE_KEY` (anon key), then run in the Supabase SQL editor:

    create table notes(id bigint generated always as identity primary key, path text not null, text text not null check (char_length(text)<=60), x real, y real, created_at timestamptz default now());
    create table visits(id bigint generated always as identity primary key, path text not null, created_at timestamptz default now());
    alter table notes enable row level security; alter table visits enable row level security;
    create policy "read notes" on notes for select using (true);
    create policy "add notes" on notes for insert with check (true);
    create policy "read visits" on visits for select using (true);
    create policy "add visits" on visits for insert with check (true);

Notes are stripped of control characters and angle brackets, limited to 60 characters, rate-limited per IP, and rendered as plain text.

## Accessibility
Every object is keyboard focusable (Tab, Enter or Space). The bar at the bottom always shows Go home and Go back. Reduced motion is respected. On phones, drag a finger to move the torch and pan the room.

## AI disclosure
<fill in: tools used and what for>
