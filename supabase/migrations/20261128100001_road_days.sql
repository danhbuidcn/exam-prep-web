-- Q11: the 0 -> 7.0 road is a 364-day programme (content/road/curriculum.json). The database keeps which
-- day items are finished (`d{day}i{item}`) and the day the learner started at.
alter table public.ielts_profiles
  add column road_start_day int check (road_start_day between 1 and 364);

alter table public.road_item_progress drop constraint road_item_progress_item_key_check;
alter table public.road_item_progress add constraint road_item_progress_item_key_check
  check (item_key ~ '^(diag|u[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2}|m[1-4]c1|m[1-4]r[0-9]{1,2}s[0-9]{1,2}i[0-9]{1,2}|d[0-9]{1,3}i[1-9])$');
