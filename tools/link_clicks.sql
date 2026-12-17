-- 캠핑놀이터 링크 클릭 집계 (Supabase SQL Editor 에서 한 번 실행)
-- 날짜 · 종류 · 대상 · 위치별 횟수만 쌓는다. 방문자 식별값은 받지도, 저장하지도 않는다.

create table if not exists public.link_clicks (
  day    date    not null,
  kind   text    not null,
  target text    not null,
  place  text    not null default '',
  clicks integer not null default 0,
  primary key (day, kind, target, place)
);

-- 정책을 만들지 않으므로 공개 키로는 표를 직접 읽거나 쓸 수 없다.
alter table public.link_clicks enable row level security;
revoke all on public.link_clicks from public, anon, authenticated;

create or replace function public.record_click(p_kind text, p_target text, p_place text default '')
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  v_day date := (now() at time zone 'Asia/Seoul')::date;
  v_place text := left(coalesce(p_place, ''), 40);
begin
  if p_kind is null or p_kind not in ('coupang', 'naver_shop', 'camp_booking') then return; end if;
  if p_target is null or length(p_target) not between 1 and 160 then return; end if;

  update public.link_clicks set clicks = clicks + 1
   where day = v_day and kind = p_kind and target = p_target and place = v_place;
  if found then return; end if;

  -- 장난 요청으로 표가 무한히 커지지 않도록 하루 3,000종까지만 새로 받는다.
  if (select count(*) from public.link_clicks where day = v_day) >= 3000 then return; end if;

  insert into public.link_clicks (day, kind, target, place, clicks)
  values (v_day, p_kind, p_target, v_place, 1)
  on conflict (day, kind, target, place) do update set clicks = public.link_clicks.clicks + 1;
end;
$$;

revoke all on function public.record_click(text, text, text) from public;
grant execute on function public.record_click(text, text, text) to anon, authenticated;

-- 최근 30일 많이 눌린 링크 보기:
-- select kind, target, place, sum(clicks) as clicks from public.link_clicks
--  where day >= (now() at time zone 'Asia/Seoul')::date - 30
--  group by 1, 2, 3 order by clicks desc limit 50;
