import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

export const listVideosPublic = createServerFn({ method: "GET" }).handler(async () => {
  const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
  const { data, error } = await supabaseAdmin
    .from("videos")
    .select("*")
    .order("display_order", { ascending: true })
    .order("created_at", { ascending: false });
  if (error) {
    console.error("[listVideosPublic] DB error:", error);
    throw new Error("Unable to load videos.");
  }
  return data ?? [];
});

export const isAdmin = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    return !!data;
  });

type VideoInput = {
  id?: string;
  title: string;
  description?: string | null;
  video_url: string;
  thumbnail_url?: string | null;
  category?: string | null;
  display_order?: number;
  featured?: boolean;
};

export const upsertVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((data: VideoInput) => data)
  .handler(async ({ data, context }) => {
    const { data: isAdminRow } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdminRow) throw new Error("Forbidden");
    const payload = {
      title: data.title,
      description: data.description ?? null,
      video_url: data.video_url,
      thumbnail_url: data.thumbnail_url ?? null,
      category: data.category ?? null,
      display_order: data.display_order ?? 0,
      featured: data.featured ?? false,
    };
    if (data.id) {
      const { error } = await context.supabase.from("videos").update(payload).eq("id", data.id);
      if (error) {
        console.error("[upsertVideo:update] DB error:", error);
        throw new Error("Unable to save video.");
      }
      return { id: data.id };
    } else {
      const { data: row, error } = await context.supabase.from("videos").insert(payload).select("id").single();
      if (error) {
        console.error("[upsertVideo:insert] DB error:", error);
        throw new Error("Unable to save video.");
      }
      return { id: row!.id };
    }
  });

export const deleteVideo = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => d)
  .handler(async ({ data, context }) => {
    const { data: isAdminRow } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdminRow) throw new Error("Forbidden");
    const { error } = await context.supabase.from("videos").delete().eq("id", data.id);
    if (error) {
      console.error("[deleteVideo] DB error:", error);
      throw new Error("Unable to delete video.");
    }
    return { ok: true };
  });
