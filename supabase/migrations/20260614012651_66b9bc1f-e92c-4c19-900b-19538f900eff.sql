
-- Admin-only role management
CREATE POLICY "Admins insert roles" ON public.user_roles
  FOR INSERT TO authenticated
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins update roles" ON public.user_roles
  FOR UPDATE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role))
  WITH CHECK (public.has_role(auth.uid(), 'admin'::app_role));

CREATE POLICY "Admins delete roles" ON public.user_roles
  FOR DELETE TO authenticated
  USING (public.has_role(auth.uid(), 'admin'::app_role));

-- Tighten bookings: replace permissive "WITH CHECK (true)" with input constraints
DROP POLICY IF EXISTS "Anyone can create bookings" ON public.bookings;

CREATE POLICY "Anyone can create bookings" ON public.bookings
  FOR INSERT TO anon, authenticated
  WITH CHECK (
    char_length(name) BETWEEN 1 AND 200
    AND char_length(email) BETWEEN 3 AND 254
    AND email ~ '^[^@\s]+@[^@\s]+\.[^@\s]+$'
    AND (phone IS NULL OR char_length(phone) <= 30)
    AND (project_type IS NULL OR char_length(project_type) <= 100)
    AND (budget IS NULL OR char_length(budget) <= 100)
    AND (scheduled_time IS NULL OR char_length(scheduled_time) <= 50)
    AND (message IS NULL OR char_length(message) <= 2000)
  );

-- Belt-and-suspenders length CHECKs on bookings columns
ALTER TABLE public.bookings
  ADD CONSTRAINT bookings_name_len CHECK (char_length(name) BETWEEN 1 AND 200),
  ADD CONSTRAINT bookings_email_len CHECK (char_length(email) BETWEEN 3 AND 254),
  ADD CONSTRAINT bookings_phone_len CHECK (phone IS NULL OR char_length(phone) <= 30),
  ADD CONSTRAINT bookings_project_type_len CHECK (project_type IS NULL OR char_length(project_type) <= 100),
  ADD CONSTRAINT bookings_budget_len CHECK (budget IS NULL OR char_length(budget) <= 100),
  ADD CONSTRAINT bookings_scheduled_time_len CHECK (scheduled_time IS NULL OR char_length(scheduled_time) <= 50),
  ADD CONSTRAINT bookings_message_len CHECK (message IS NULL OR char_length(message) <= 2000);
