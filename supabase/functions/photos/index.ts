import { createClient } from 'npm:@supabase/supabase-js@2.57.4';

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type, Authorization, X-Client-Info, Apikey",
};

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { status: 200, headers: corsHeaders });
  }

  try {
    const url = new URL(req.url);
    const path = url.pathname.replace('/functions/v1/photos', '');

    const supabaseClient = createClient(
      Deno.env.get("SUPABASE_URL") ?? "",
      Deno.env.get("SUPABASE_ANON_KEY") ?? "",
      {
        global: {
          headers: { Authorization: req.headers.get("Authorization") ?? "" },
        },
      }
    );

    // Verify authentication
    const authHeader = req.headers.get("Authorization");
    if (!authHeader) {
      return new Response(
        JSON.stringify({ error: "Missing authorization header" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    const { data: { user }, error: authError } = await supabaseClient.auth.getUser();
    if (authError || !user) {
      return new Response(
        JSON.stringify({ error: "Unauthorized" }),
        { status: 401, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // GET /stats - Get gallery statistics
    if (path === "/stats" && req.method === "GET") {
      const { count } = await supabaseClient
        .from("photos")
        .select("*", { count: "exact", head: true });

      return new Response(
        JSON.stringify({ totalPhotos: count ?? 0 }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // DELETE /:id - Delete a photo and its storage file
    if (path.startsWith("/") && req.method === "DELETE") {
      const photoId = path.slice(1);

      const { data: photo } = await supabaseClient
        .from("photos")
        .select("url, uploaded_by")
        .eq("id", photoId)
        .maybeSingle();

      if (!photo) {
        return new Response(
          JSON.stringify({ error: "Photo not found" }),
          { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      if (photo.uploaded_by !== user.id) {
        return new Response(
          JSON.stringify({ error: "Forbidden" }),
          { status: 403, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      // Extract storage path from URL
      try {
        const urlObj = new URL(photo.url);
        const pathParts = urlObj.pathname.split("/storage/v1/object/public/wedding-photos/");
        const storagePath = pathParts[1];
        if (storagePath) {
          await supabaseClient.storage.from("wedding-photos").remove([storagePath]);
        }
      } catch {
        // Storage cleanup is best-effort
      }

      const { error: deleteError } = await supabaseClient
        .from("photos")
        .delete()
        .eq("id", photoId);

      if (deleteError) {
        return new Response(
          JSON.stringify({ error: "Failed to delete photo" }),
          { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ success: true }),
        { headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    return new Response(
      JSON.stringify({ error: "Not found" }),
      { status: 404, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  } catch {
    return new Response(
      JSON.stringify({ error: "Internal server error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
