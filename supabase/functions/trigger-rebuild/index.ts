// Supabase Edge Function: trigger-rebuild
// Deploy from the Supabase CLI: supabase functions deploy trigger-rebuild
// Required function secret: GITHUB_TOKEN (fine-grained token with Actions: read/write
// and Contents: read on ykynx/ykynx.github.io). Optional: ADMIN_EMAIL.

import { createClient } from "npm:@supabase/supabase-js@2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: Record<string, unknown>, status = 200): Response {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

Deno.serve(async (request) => {
  if (request.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders });
  }
  if (request.method !== "POST") {
    return json({ ok: false, message: "Method not allowed." }, 405);
  }

  const authorization = request.headers.get("Authorization");
  if (!authorization) {
    return json({ ok: false, message: "Missing authorization." }, 401);
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const supabaseAnonKey = Deno.env.get("SUPABASE_ANON_KEY");
  if (!supabaseUrl || !supabaseAnonKey) {
    return json({ ok: false, message: "Supabase environment is not configured." }, 500);
  }

  const userClient = createClient(supabaseUrl, supabaseAnonKey, {
    global: { headers: { Authorization: authorization } },
    auth: { persistSession: false, autoRefreshToken: false },
  });
  const { data: userData, error: userError } = await userClient.auth.getUser();
  if (userError || !userData.user) {
    return json({ ok: false, message: "Not authorized." }, 401);
  }

  const allowedEmail = Deno.env.get("ADMIN_EMAIL");
  if (allowedEmail && userData.user.email !== allowedEmail) {
    return json({ ok: false, message: "This account cannot trigger deployments." }, 403);
  }

  const githubToken = Deno.env.get("GITHUB_TOKEN");
  if (!githubToken) {
    return json(
      {
        ok: false,
        message:
          "GITHUB_TOKEN is not configured for this Edge Function. Add it in Supabase → Edge Functions → Secrets.",
      },
      503,
    );
  }

  const response = await fetch("https://api.github.com/repos/ykynx/ykynx.github.io/dispatches", {
    method: "POST",
    headers: {
      Authorization: `Bearer ${githubToken}`,
      Accept: "application/vnd.github+json",
      "Content-Type": "application/json",
      "X-GitHub-Api-Version": "2022-11-28",
      "User-Agent": "personal-universe-control-center",
    },
    body: JSON.stringify({ event_type: "site-rebuild" }),
  });

  if (response.status !== 204) {
    const detail = (await response.text()).slice(0, 300);
    return json(
      {
        ok: false,
        message: `GitHub rejected the rebuild request (${response.status}). Check the token permissions. ${detail}`,
      },
      502,
    );
  }

  return json({
    ok: true,
    message: "Rebuild requested. GitHub Actions is building and deploying the static site now.",
  });
});
