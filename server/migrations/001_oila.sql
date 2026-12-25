-- Oilaviy natijalar. Jadvallarga faqat server (service_role) kiradi: RLS yoqilgan, ochiq siyosat yo'q.
create table fams(id bigint generated always as identity primary key, code text unique not null, created timestamptz not null default now());
create table members(uid bigint primary key, fam bigint references fams(id), name text not null, joined timestamptz not null default now());
create index on members(fam);
create table days(uid bigint references members(uid) on delete cascade, day int, n int not null default 0, s int not null default 0, primary key(uid,day));
alter table fams enable row level security; alter table members enable row level security; alter table days enable row level security;

-- p: {uid, name, a: sync|new|join|leave|name, code, t: kun raqami, days: {kun: {n,s}}}
create function api(p jsonb) returns jsonb language plpgsql security invoker set search_path = public as $$
declare u bigint := (p->>'uid')::bigint; nm text := left(btrim(regexp_replace(coalesce(p->>'name',''),'\s+',' ','g')),24);
 now_d int := (extract(epoch from now())/86400)::int; t int; d date; f bigint; c text; k int; r jsonb;
 ab text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
begin
 t := least(greatest(coalesce((p->>'t')::int,now_d),now_d-2),now_d+2); d := date '1970-01-01'+t;
 insert into members(uid,name) values(u,coalesce(nullif(nm,''),'Mehmon')) on conflict do nothing;
 if p->>'a' in ('new','join','name') and nm<>'' then update members set name=nm where uid=u; end if;
 insert into days(uid,day,n,s)
  select u,key::int,least(greatest((value->>'n')::int,0),2000),least(greatest((value->>'s')::int,0),86400)
  from jsonb_each(coalesce(p->'days','{}')) where key ~ '^\d{1,6}$' and key::int between t-400 and t
  on conflict(uid,day) do update set n=greatest(days.n,excluded.n),s=greatest(days.s,excluded.s);
 if p->>'a'='new' then
  if (select fam from members where uid=u) is null then
   for i in 1..9 loop
    select string_agg(substr(ab,1+get_byte(decode(replace(gen_random_uuid()::text,'-',''),'hex'),0)%32,1),'') into c from generate_series(1,8);
    insert into fams(code) values(c) on conflict do nothing returning id into f; exit when f is not null;
   end loop;
   update members set fam=f,joined=now() where uid=u;
  end if;
 elsif p->>'a'='join' then
  select id into f from fams where code=upper(regexp_replace(coalesce(p->>'code',''),'[^A-Za-z0-9]','','g')) for update;
  if f is null then return jsonb_build_object('error','code'); end if;
  select count(*) into k from members where fam=f and uid<>u;
  if k>=30 then return jsonb_build_object('error','full'); end if;
  update members set fam=f,joined=now() where uid=u and fam is distinct from f;
 elsif p->>'a'='leave' then update members set fam=null where uid=u;
 end if;
 select fam into f from members where uid=u;
 select jsonb_agg(x order by x->>'name') into r from (
  select jsonb_build_object('name',m.name,'me',m.uid=u,'c',row_number() over(order by m.joined,m.uid)-1,
   'kun',jsonb_build_array(coalesce(sum(n) filter(where day=t),0),coalesce(sum(s) filter(where day=t),0)),
   'hafta',jsonb_build_array(coalesce(sum(n) filter(where day>=date_trunc('week',d)::date-date '1970-01-01'),0),coalesce(sum(s) filter(where day>=date_trunc('week',d)::date-date '1970-01-01'),0)),
   'oy',jsonb_build_array(coalesce(sum(n) filter(where day>=date_trunc('month',d)::date-date '1970-01-01'),0),coalesce(sum(s) filter(where day>=date_trunc('month',d)::date-date '1970-01-01'),0)),
   'yil',jsonb_build_array(coalesce(sum(n) filter(where day>=date_trunc('year',d)::date-date '1970-01-01'),0),coalesce(sum(s) filter(where day>=date_trunc('year',d)::date-date '1970-01-01'),0))) x
  from members m left join days on days.uid=m.uid and day<=t where m.fam=f group by m.uid) q;
 return jsonb_build_object('t',t,'code',(select code from fams where id=f),'m',coalesce(r,'[]'),
  'mine',(select coalesce(jsonb_object_agg(day,jsonb_build_object('n',n,'s',s)),'{}') from days where uid=u and day>t-400));
end $$;
revoke all on function api(jsonb) from public;
do $$ begin
 revoke all on function api(jsonb) from anon, authenticated; revoke all on fams, members, days from anon, authenticated;
 grant execute on function api(jsonb) to service_role; grant all on fams, members, days to service_role;
end $$;
