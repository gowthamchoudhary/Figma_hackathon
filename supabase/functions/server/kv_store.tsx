import { createClient } from "jsr:@supabase/supabase-js@2.49.8";
const client = () => createClient(Deno.env.get("SUPABASE_URL"), Deno.env.get("SUPABASE_SERVICE_ROLE_KEY"));
export const set = async (key: string, value: any) => { const { error } = await client().from("kv_store_f4354ed1").upsert({ key, value }); if (error) throw new Error(error.message); };
export const get = async (key: string) => { const { data, error } = await client().from("kv_store_f4354ed1").select("value").eq("key", key).maybeSingle(); if (error) throw new Error(error.message); return data?.value; };
export const del = async (key: string) => { const { error } = await client().from("kv_store_f4354ed1").delete().eq("key", key); if (error) throw new Error(error.message); };
export const mset = async (keys: string[], values: any[]) => { const { error } = await client().from("kv_store_f4354ed1").upsert(keys.map((k, i) => ({ key: k, value: values[i] }))); if (error) throw new Error(error.message); };
export const mget = async (keys: string[]) => { const { data, error } = await client().from("kv_store_f4354ed1").select("value").in("key", keys); if (error) throw new Error(error.message); return data?.map((d: any) => d.value) ?? []; };
export const mdel = async (keys: string[]) => { const { error } = await client().from("kv_store_f4354ed1").delete().in("key", keys); if (error) throw new Error(error.message); };
export const getByPrefix = async (prefix: string) => { const { data, error } = await client().from("kv_store_f4354ed1").select("key, value").like("key", prefix + "%"); if (error) throw new Error(error.message); return data?.map((d: any) => d.value) ?? []; };
