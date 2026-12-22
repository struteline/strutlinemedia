-- Run ONCE in Supabase → SQL Editor (before uploading the new files).
alter table public.contact_messages
  add column if not exists budget text
    check (budget is null or budget in ('Under $500','$500-$2,000','$2,000+','Not sure yet')),
  add column if not exists website text
    check (website is null or char_length(website) <= 200);
