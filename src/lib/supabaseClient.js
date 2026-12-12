import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL;
const anonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

export const supabase = url && anonKey ? createClient(url, anonKey) : null;

// True when the database itself couldn't be reached (offline, paused or still
// starting up), as opposed to it answering with a normal error.
export function isUnreachable({ status, message } = {}) {
  return Number(status) >= 500 || /failed to fetch|networkerror|load failed|<!doctype|<html/i.test(message || '');
}
