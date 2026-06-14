import { createServerFn } from "@tanstack/react-start";
import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";
import { z } from "zod";

const bookingSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200),
  email: z.string().trim().email("Invalid email").max(254),
  phone: z.string().trim().max(30).optional().or(z.literal("")),
  project_type: z.string().trim().max(100).optional().or(z.literal("")),
  budget: z.string().trim().max(100).optional().or(z.literal("")),
  scheduled_date: z.string().trim().max(20).optional().or(z.literal("")),
  scheduled_time: z.string().trim().max(50).optional().or(z.literal("")),
  message: z.string().trim().max(2000).optional().or(z.literal("")),
});

type BookingInput = z.infer<typeof bookingSchema>;

export const createBooking = createServerFn({ method: "POST" })
  .inputValidator((d: BookingInput) => {
    const parsed = bookingSchema.safeParse(d);
    if (!parsed.success) {
      throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
    }
    return parsed.data;
  })
  .handler(async ({ data }) => {
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data: row, error } = await supabaseAdmin
      .from("bookings")
      .insert({
        name: data.name,
        email: data.email,
        phone: data.phone || null,
        project_type: data.project_type || null,
        budget: data.budget || null,
        scheduled_date: data.scheduled_date || null,
        scheduled_time: data.scheduled_time || null,
        message: data.message || null,
      })
      .select("id")
      .single();
    if (error) {
      console.error("[createBooking] DB error:", error);
      throw new Error("Unable to save booking. Please try again.");
    }
    return { id: row!.id };
  });

export const listBookings = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { data: isAdminRow } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdminRow) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { data, error } = await supabaseAdmin
      .from("bookings")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) {
      console.error("[listBookings] DB error:", error);
      throw new Error("Unable to load bookings.");
    }
    return data ?? [];
  });

export const updateBookingStatus = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string; status: string }) => {
    const schema = z.object({
      id: z.string().uuid(),
      status: z.enum(["new", "contacted", "scheduled", "done", "cancelled"]),
    });
    const parsed = schema.safeParse(d);
    if (!parsed.success) throw new Error("Invalid input");
    return parsed.data;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdminRow } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdminRow) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin
      .from("bookings")
      .update({ status: data.status })
      .eq("id", data.id);
    if (error) {
      console.error("[updateBookingStatus] DB error:", error);
      throw new Error("Unable to update booking.");
    }
    return { ok: true };
  });

export const deleteBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: { id: string }) => {
    const parsed = z.object({ id: z.string().uuid() }).safeParse(d);
    if (!parsed.success) throw new Error("Invalid input");
    return parsed.data;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdminRow } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdminRow) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const { error } = await supabaseAdmin.from("bookings").delete().eq("id", data.id);
    if (error) {
      console.error("[deleteBooking] DB error:", error);
      throw new Error("Unable to delete booking.");
    }
    return { ok: true };
  });

const adminBookingSchema = bookingSchema.extend({
  id: z.string().uuid().optional(),
  status: z.enum(["new", "contacted", "scheduled", "done", "cancelled"]).default("new"),
});
type AdminBookingInput = z.infer<typeof adminBookingSchema>;

export const upsertBooking = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator((d: AdminBookingInput) => {
    const parsed = adminBookingSchema.safeParse(d);
    if (!parsed.success) throw new Error(parsed.error.issues[0]?.message ?? "Invalid input");
    return parsed.data;
  })
  .handler(async ({ data, context }) => {
    const { data: isAdminRow } = await context.supabase
      .rpc("has_role", { _user_id: context.userId, _role: "admin" });
    if (!isAdminRow) throw new Error("Forbidden");
    const { supabaseAdmin } = await import("@/integrations/supabase/client.server");
    const payload = {
      name: data.name,
      email: data.email,
      phone: data.phone || null,
      project_type: data.project_type || null,
      budget: data.budget || null,
      scheduled_date: data.scheduled_date || null,
      scheduled_time: data.scheduled_time || null,
      message: data.message || null,
      status: data.status,
    };
    if (data.id) {
      const { error } = await supabaseAdmin.from("bookings").update(payload).eq("id", data.id);
      if (error) {
        console.error("[upsertBooking:update] DB error:", error);
        throw new Error("Unable to save booking.");
      }
      return { id: data.id };
    } else {
      const { data: row, error } = await supabaseAdmin.from("bookings").insert(payload).select("id").single();
      if (error) {
        console.error("[upsertBooking:insert] DB error:", error);
        throw new Error("Unable to save booking.");
      }
      return { id: row!.id };
    }
  });
