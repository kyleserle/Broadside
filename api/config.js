// Vercel serverless function: hands the game the public Supabase Realtime settings from environment variables.
// Set SUPABASE_URL and SUPABASE_ANON_KEY in Vercel (Project Settings > Environment Variables), or install the
// Supabase integration, which sets them for you. The anon/publishable key is meant to be public; never put the
// service_role key here.
module.exports = (req, res) => {
  const env = process.env;
  const url = env.SUPABASE_URL || env.NEXT_PUBLIC_SUPABASE_URL || "";
  const key = env.SUPABASE_ANON_KEY || env.NEXT_PUBLIC_SUPABASE_ANON_KEY ||
    env.SUPABASE_PUBLISHABLE_KEY || env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY || "";
  res.setHeader("Content-Type", "application/json");
  res.setHeader("Cache-Control", "no-store");
  res.statusCode = 200;
  res.end(JSON.stringify(url && key ? { url, key } : {}));
};
