-- 1-bosqich: o'rganilgan narsalarni serverda saqlash, so'rovlarga chegara, xatolar jurnali.
-- Guruh mantig'i o'zgarmaydi: eski api() endi guruh_api() deb ataladi, yangi api() uni chaqiradi.

-- Takrorlash xotirasi: item = l_ba (harf), h_ba (bo'g'inlar). b = pog'ona 0..5, d = keyingi takror kuni, r = oxirgi javob vaqti.
create table progress(
  uid bigint not null references members(uid) on delete cascade,
  item text not null, b smallint not null, d int not null, r bigint not null default 0,
  primary key(uid, item));

-- Tugatilgan darslar: track = ld, kd (harflar), hd, kh (harakatlar); n = dars raqami.
create table done(
  uid bigint not null references members(uid) on delete cascade,
  track text not null, n smallint not null, at timestamptz not null default now(),
  primary key(uid, track, n));

-- Ilovadagi xatolar. 60 kundan eskisi o'zi o'chadi.
create table errors(
  id bigint generated always as identity primary key,
  uid bigint, at timestamptz not null default now(), v text, msg text not null, src text, ua text);
create index on errors(uid, at);
create index on errors(at);

alter table days add column lesson boolean not null default false; -- shu kuni "Bugungi dars" tugatilgan
alter table members
  add column last jsonb,            -- oxirgi dars natijasi
  add column seen timestamptz,      -- oxirgi kirish
  add column hit_min int not null default 0, add column hits int not null default 0; -- so'rovlar hisobi

alter table progress enable row level security;
alter table done enable row level security;
alter table errors enable row level security;

alter function api(jsonb) rename to guruh_api;

create function save_progress(u bigint, p jsonb) returns void language plpgsql security invoker set search_path = public as $$
declare now_d int := (extract(epoch from now())/86400)::int; now_s bigint := extract(epoch from now())::bigint; l jsonb := p->'last';
begin
 -- Ikki telefondan kelsa, oxirgi javob g'olib.
 if jsonb_typeof(p->'k')='object' and (select count(*) from progress where uid=u)<5000 then
  insert into progress(uid,item,b,d,r)
   select u,key,least(greatest((value->>0)::int,0),5),least(greatest((value->>1)::int,0),now_d+60),least(greatest((value->>2)::bigint,0),now_s+300)
   from jsonb_each(p->'k') where key ~ '^[a-z]{1,3}_[a-z0-9_]{1,24}$' and jsonb_typeof(value)='array' limit 1000
   on conflict(uid,item) do update set b=excluded.b,d=excluded.d,r=excluded.r
   where (excluded.r,excluded.d)>(progress.r,progress.d);
 end if;
 if jsonb_typeof(p->'done')='object' then
  insert into done(uid,track,n)
   select u,t.key,x::int from jsonb_each(p->'done') t, jsonb_array_elements_text(t.value) x
   where t.key ~ '^[a-z]{2,4}$' and x ~ '^\d{1,2}$' limit 400
   on conflict do nothing;
 end if;
 if jsonb_typeof(p->'days')='object' then
  update days set lesson=true where uid=u and not lesson
   and day in (select key::int from jsonb_each(p->'days') where key ~ '^\d{1,6}$' and value->>'f'='1');
 end if;
 if jsonb_typeof(l)='object' and jsonb_typeof(l->'got')='array' and length(l::text)<4000 and (l->>'d')::int<=now_d+2 then
  update members set last=l where uid=u and (last is null or
   ((l->>'d')::int,jsonb_array_length(l->'got')+coalesce((l->>'rev')::int,0)) >= ((last->>'d')::int,jsonb_array_length(last->'got')+coalesce((last->>'rev')::int,0)));
 end if;
end $$;

create function my_progress(u bigint) returns jsonb language sql stable security invoker set search_path = public as $$
 select jsonb_build_object(
  'k',(select coalesce(jsonb_object_agg(item,jsonb_build_array(b,d,r)),'{}') from progress where uid=u),
  'done',(select coalesce(jsonb_object_agg(track,a),'{}') from (select track,jsonb_agg(n order by n) a from done where uid=u group by track) q),
  'f',(select coalesce(jsonb_agg(day order by day),'[]') from days where uid=u and lesson),
  'last',(select last from members where uid=u)) $$;

create function save_error(u bigint, e jsonb) returns void language plpgsql security invoker set search_path = public as $$
begin
 if coalesce(e->>'msg','')='' or (select count(*) from errors where uid=u and at>now()-interval '1 day')>=20 then return; end if;
 insert into errors(uid,v,msg,src,ua) values(u,left(e->>'v',20),left(e->>'msg',500),left(e->>'src',300),left(e->>'ua',200));
 delete from errors where at<now()-interval '60 days';
end $$;

-- a: err{err} | guruh_api dagi hammasi. full bo'lsa, javobga saqlangan natijalar (mem) qo'shiladi.
create function api(p jsonb) returns jsonb language plpgsql security invoker set search_path = public as $$
declare u bigint := (p->>'uid')::bigint; m int := (extract(epoch from now())/60)::int; h int; r jsonb;
begin
 insert into members(uid,name) values(u,coalesce(nullif(left(btrim(regexp_replace(coalesce(p->>'name',''),'\s+',' ','g')),24),''),'Mehmon')) on conflict do nothing;
 update members set hits=case when hit_min=m then hits+1 else 1 end,hit_min=m,seen=now() where uid=u returning hits into h;
 if h>60 then return jsonb_build_object('error','slow'); end if;
 if p->>'a'='err' then perform save_error(u,p->'err'); return jsonb_build_object('ok',true); end if;
 r := guruh_api(p);
 if r ? 'error' then return r; end if;
 perform save_progress(u,p);
 if p->>'full'='1' then r := r||jsonb_build_object('mem',my_progress(u)); end if;
 return r;
end $$;

-- Jadval va funksiyalarga faqat server (service_role) kiradi.
revoke all on progress, done, errors from public, anon, authenticated;
revoke all on function api(jsonb), guruh_api(jsonb), save_progress(bigint,jsonb), my_progress(bigint), save_error(bigint,jsonb) from public, anon, authenticated;
grant all on progress, done, errors to service_role;
grant execute on function api(jsonb), guruh_api(jsonb), save_progress(bigint,jsonb), my_progress(bigint), save_error(bigint,jsonb) to service_role;
