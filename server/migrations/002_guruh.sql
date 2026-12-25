-- Guruh: nomi, egasi va nomma-nom takliflar.
alter table fams add column name text not null default 'Oilam', add column owner bigint;
alter table members add column mid bigint generated always as identity unique;
update fams f set owner=(select uid from members where fam=f.id order by joined,uid limit 1);
create table invites(id bigint generated always as identity primary key, fam bigint not null references fams(id) on delete cascade, name text not null, code text unique not null, by_uid bigint not null, used bigint, created timestamptz not null default now());
create index on invites(fam);
alter table invites enable row level security;

create function new_code() returns text language sql volatile set search_path = public as $$
 select string_agg(substr('ABCDEFGHJKLMNPQRSTUVWXYZ23456789',1+get_byte(decode(replace(gen_random_uuid()::text,'-',''),'hex'),0)%32,1),'') from generate_series(1,10) $$;

-- a: sync | new{group} | add{who} | peek{code} | join{code} | del{inv|mid} | leave
create or replace function api(p jsonb) returns jsonb language plpgsql security invoker set search_path = public as $$
declare u bigint := (p->>'uid')::bigint; nm text := left(btrim(regexp_replace(coalesce(p->>'name',''),'\s+',' ','g')),24); a text := p->>'a';
 now_d int := (extract(epoch from now())/86400)::int; t int; d date; f bigint; g bigint; iv bigint; c text; k int; r jsonb; w text; own bigint;
begin
 t := least(greatest(coalesce((p->>'t')::int,now_d),now_d-2),now_d+2); d := date '1970-01-01'+t;
 insert into members(uid,name) values(u,coalesce(nullif(nm,''),'Mehmon')) on conflict do nothing;
 if a in ('new','join','name') and nm<>'' then update members set name=nm where uid=u; end if;
 insert into days(uid,day,n,s)
  select u,key::int,least(greatest((value->>'n')::int,0),2000),least(greatest((value->>'s')::int,0),86400)
  from jsonb_each(coalesce(p->'days','{}')) where key ~ '^\d{1,6}$' and key::int between t-400 and t
  on conflict(uid,day) do update set n=greatest(days.n,excluded.n),s=greatest(days.s,excluded.s);
 select fam into g from members where uid=u;
 select owner into own from fams where id=g;
 c := upper(regexp_replace(coalesce(p->>'code',''),'[^A-Za-z0-9]','','g'));
 w := left(btrim(regexp_replace(coalesce(p->>'who',p->>'group',''),'\s+',' ','g')),24);
 if a='new' and g is null then
  insert into fams(code,name,owner) values(new_code(),coalesce(nullif(w,''),'Oilam'),u) returning id into f;
  update members set fam=f,joined=now() where uid=u;
 elsif a='add' and g is not null and w<>'' then
  select (select count(*) from members where fam=g)+(select count(*) from invites where fam=g and used is null) into k;
  if k>=30 then return jsonb_build_object('error','full'); end if;
  insert into invites(fam,name,code,by_uid) values(g,w,new_code(),u);
 elsif a in ('peek','join') then
  select id,fam into iv,f from invites where code=c and (used is null or used=u and fam=g);
  if f is null then select id into f from fams where code=c; end if;
  if f is null then return jsonb_build_object('error','code'); end if;
  if a='peek' then
   return jsonb_build_object('group',(select name from fams where id=f),'by',coalesce((select m.name from invites i join members m on m.uid=i.by_uid where i.id=iv),(select m.name from fams join members m on m.uid=owner where fams.id=f)),
    'in',coalesce(g=f,false),'other',case when g is distinct from f and (select count(*) from members where fam=g)>1 then (select name from fams where id=g) end);
  end if;
  perform 1 from fams where id=f for update;
  if g is distinct from f then
   select count(*) into k from members where fam=f;
   if k>=30 then return jsonb_build_object('error','full'); end if;
   update members set fam=f,joined=now() where uid=u;
   update fams set owner=(select uid from members where fam=g order by joined,uid limit 1) where id=g and owner=u;
   if iv is not null then update invites set used=u where id=iv; end if;
  end if;
 elsif a='del' and g is not null then
  delete from invites where id=(p->>'inv')::bigint and fam=g and used is null and (by_uid=u or own=u);
  if own=u then update members set fam=null where mid=(p->>'mid')::bigint and fam=g and uid<>u; end if;
 elsif a='leave' then
  update members set fam=null where uid=u;
  update fams set owner=(select uid from members where fam=g order by joined,uid limit 1) where id=g and owner=u;
 end if;
 select fam into f from members where uid=u;
 select jsonb_agg(x order by x->>'name') into r from (
  select jsonb_build_object('id',m.mid,'name',m.name,'me',m.uid=u,'c',row_number() over(order by m.joined,m.uid)-1,
   'kun',jsonb_build_array(coalesce(sum(n) filter(where day=t),0),coalesce(sum(s) filter(where day=t),0)),
   'hafta',jsonb_build_array(coalesce(sum(n) filter(where day>=date_trunc('week',d)::date-date '1970-01-01'),0),coalesce(sum(s) filter(where day>=date_trunc('week',d)::date-date '1970-01-01'),0)),
   'oy',jsonb_build_array(coalesce(sum(n) filter(where day>=date_trunc('month',d)::date-date '1970-01-01'),0),coalesce(sum(s) filter(where day>=date_trunc('month',d)::date-date '1970-01-01'),0)),
   'yil',jsonb_build_array(coalesce(sum(n) filter(where day>=date_trunc('year',d)::date-date '1970-01-01'),0),coalesce(sum(s) filter(where day>=date_trunc('year',d)::date-date '1970-01-01'),0))) x
  from members m left join days on days.uid=m.uid and day<=t where m.fam=f group by m.uid) q;
 return jsonb_build_object('t',t,'code',(select code from fams where id=f),'group',(select name from fams where id=f),'own',coalesce((select owner=u from fams where id=f),false),'m',coalesce(r,'[]'),
  'inv',(select coalesce(jsonb_agg(jsonb_build_object('id',id,'name',name,'code',code) order by id),'[]') from invites where fam=f and used is null),
  'mine',(select coalesce(jsonb_object_agg(day,jsonb_build_object('n',n,'s',s)),'{}') from days where uid=u and day>t-400));
end $$;
revoke all on function api(jsonb), new_code() from public, anon, authenticated;
revoke all on invites from anon, authenticated;
grant execute on function api(jsonb), new_code() to service_role;
grant all on invites to service_role;
