-- Who signed up, and how they found MenCra. Run in Supabase → SQL Editor.
select u.created_at, u.email,
       u.raw_user_meta_data->'signup'->>'country'      as country,
       u.raw_user_meta_data->'signup'->>'phone'        as phone,
       u.raw_user_meta_data->'signup'->>'businessType' as business_type,
       u.raw_user_meta_data->'signup'->>'goal'         as wants,
       u.raw_user_meta_data->'signup'->>'source'       as heard_from,
       t.website_url
from auth.users u
left join memberships m on m.user_id = u.id
left join tenants t on t.id = m.tenant_id
order by u.created_at desc;
