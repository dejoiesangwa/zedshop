
-- Admins can view all profiles (clients list)
CREATE POLICY "Admins can view all profiles"
ON public.profiles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'admin'));

-- Notify admins on new order
CREATE OR REPLACE FUNCTION public.notify_admins_new_order()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, link)
  SELECT ur.user_id,
         'New order placed',
         'Order #' || substring(NEW.id::text,1,8) || ' · $' || round(NEW.total::numeric, 2) || ' from ' || COALESCE(NEW.full_name,'a buyer'),
         '/admin'
  FROM public.user_roles ur
  WHERE ur.role = 'admin';
  RETURN NEW;
END; $$;
CREATE TRIGGER notify_admins_new_order_trg
AFTER INSERT ON public.orders
FOR EACH ROW EXECUTE FUNCTION public.notify_admins_new_order();

-- Notify admins on new dispute
CREATE OR REPLACE FUNCTION public.notify_admins_new_dispute()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, link)
  SELECT ur.user_id,
         'New dispute opened',
         COALESCE(NEW.reason,'Buyer opened a dispute'),
         '/admin'
  FROM public.user_roles ur
  WHERE ur.role = 'admin';
  RETURN NEW;
END; $$;
CREATE TRIGGER notify_admins_new_dispute_trg
AFTER INSERT ON public.disputes
FOR EACH ROW EXECUTE FUNCTION public.notify_admins_new_dispute();

-- Notify admins on new contact/supplier inquiry
CREATE OR REPLACE FUNCTION public.notify_admins_new_inquiry()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
BEGIN
  INSERT INTO public.notifications (user_id, title, body, link)
  SELECT ur.user_id,
         CASE WHEN NEW.kind = 'supplier' THEN 'New supplier application' ELSE 'New contact message' END,
         COALESCE(NEW.full_name,'') || ' — ' || left(COALESCE(NEW.message,''), 80),
         '/admin'
  FROM public.user_roles ur
  WHERE ur.role = 'admin';
  RETURN NEW;
END; $$;
CREATE TRIGGER notify_admins_new_inquiry_trg
AFTER INSERT ON public.supplier_inquiries
FOR EACH ROW EXECUTE FUNCTION public.notify_admins_new_inquiry();
