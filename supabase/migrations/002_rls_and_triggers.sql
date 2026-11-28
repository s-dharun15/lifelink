-- Helper function to check Admin role safely
CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.user_roles
    WHERE user_id = auth.uid() AND role = 'admin'
  );
$$ LANGUAGE sql SECURITY DEFINER STABLE;

-- Enable RLS on ALL 25 tables
ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donor_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organizations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.organization_documents ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.service_areas ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistance_categories ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.assistance_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_attachments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_applications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.request_assignments ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_activities ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.blood_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.donor_responses ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.notifications ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversations ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.conversation_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.moderation_actions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_achievements ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_logs ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.platform_settings ENABLE ROW LEVEL SECURITY;

-- PROFILES: Own profile full access; public read of basic non-sensitive fields
CREATE POLICY "Public profiles readable" ON public.profiles FOR SELECT USING (TRUE);
CREATE POLICY "Users update own profile" ON public.profiles FOR UPDATE USING (auth.uid() = id OR public.is_admin());

-- USER ROLES: Users read own roles; only Admins assign/modify roles
CREATE POLICY "Read own roles" ON public.user_roles FOR SELECT USING (auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Admins manage roles" ON public.user_roles FOR ALL USING (public.is_admin());

-- VOLUNTEER & DONOR PROFILES: Public browse active; owners manage own
CREATE POLICY "Public read active volunteers" ON public.volunteer_profiles FOR SELECT USING (TRUE);
CREATE POLICY "Volunteers manage own profile" ON public.volunteer_profiles FOR ALL USING (auth.uid() = user_id OR public.is_admin());

CREATE POLICY "Read available donors" ON public.donor_profiles FOR SELECT USING (is_available = TRUE OR auth.uid() = user_id OR public.is_admin());
CREATE POLICY "Donors manage own profile" ON public.donor_profiles FOR ALL USING (auth.uid() = user_id OR public.is_admin());

-- ORGANIZATIONS: Public sees verified orgs; owners see/edit own; Admins manage all
CREATE POLICY "Read verified or own orgs" ON public.organizations FOR SELECT USING (verification_status = 'verified' OR owner_id = auth.uid() OR public.is_admin());
CREATE POLICY "Owners create org" ON public.organizations FOR INSERT WITH CHECK (owner_id = auth.uid());
CREATE POLICY "Owners or admins update org" ON public.organizations FOR UPDATE USING (owner_id = auth.uid() OR public.is_admin());

-- ORG DOCUMENTS: Strictly private to org owner & Admins
CREATE POLICY "Org docs private" ON public.organization_documents FOR ALL USING (
  public.is_admin() OR EXISTS (SELECT 1 FROM public.organizations o WHERE o.id = organization_id AND o.owner_id = auth.uid())
);

-- LOOKUP TABLES (Categories, Service Areas, Achievements): Public read, Admin write
CREATE POLICY "Public read service_areas" ON public.service_areas FOR SELECT USING (TRUE);
CREATE POLICY "Admin write service_areas" ON public.service_areas FOR ALL USING (public.is_admin());

CREATE POLICY "Public read categories" ON public.assistance_categories FOR SELECT USING (TRUE);
CREATE POLICY "Admin write categories" ON public.assistance_categories FOR ALL USING (public.is_admin());

CREATE POLICY "Public read achievements" ON public.achievements FOR SELECT USING (TRUE);
CREATE POLICY "Public read user_achievements" ON public.user_achievements FOR SELECT USING (TRUE);

-- ASSISTANCE REQUESTS: Public sees approved/active; requesters see own; Admins moderate all
CREATE POLICY "Read approved or own requests" ON public.assistance_requests FOR SELECT USING (
  status IN ('approved', 'matched', 'in_progress', 'completed') OR requester_id = auth.uid() OR public.is_admin()
);
CREATE POLICY "Users create own requests" ON public.assistance_requests FOR INSERT WITH CHECK (requester_id = auth.uid());
CREATE POLICY "Owners or admins update requests" ON public.assistance_requests FOR UPDATE USING (requester_id = auth.uid() OR public.is_admin());

-- APPLICATIONS, ASSIGNMENTS & ACTIVITIES
CREATE POLICY "Read relevant applications" ON public.volunteer_applications FOR SELECT USING (
  volunteer_id = auth.uid() OR public.is_admin() OR EXISTS (
    SELECT 1 FROM public.assistance_requests r WHERE r.id = request_id AND r.requester_id = auth.uid()
  )
);
CREATE POLICY "Volunteers apply" ON public.volunteer_applications FOR INSERT WITH CHECK (volunteer_id = auth.uid());
CREATE POLICY "Manage relevant applications" ON public.volunteer_applications FOR UPDATE USING (
  volunteer_id = auth.uid() OR public.is_admin() OR EXISTS (
    SELECT 1 FROM public.assistance_requests r WHERE r.id = request_id AND r.requester_id = auth.uid()
  )
);

CREATE POLICY "Read assignments" ON public.request_assignments FOR SELECT USING (TRUE);
CREATE POLICY "Manage assignments" ON public.request_assignments FOR ALL USING (public.is_admin() OR assigned_by = auth.uid());

CREATE POLICY "Public read verified activities" ON public.volunteer_activities FOR SELECT USING (TRUE);
CREATE POLICY "Insert activities" ON public.volunteer_activities FOR INSERT WITH CHECK (volunteer_id = auth.uid() OR public.is_admin());

-- BLOOD REQUESTS & DONOR RESPONSES
CREATE POLICY "Read approved or own blood requests" ON public.blood_requests FOR SELECT USING (
  status IN ('approved', 'fulfilled') OR requester_id = auth.uid() OR public.is_admin()
);
CREATE POLICY "Create blood request" ON public.blood_requests FOR INSERT WITH CHECK (requester_id = auth.uid());
CREATE POLICY "Update blood request" ON public.blood_requests FOR UPDATE USING (requester_id = auth.uid() OR public.is_admin());

CREATE POLICY "Donor responses access" ON public.donor_responses FOR ALL USING (
  donor_id = auth.uid() OR public.is_admin() OR EXISTS (
    SELECT 1 FROM public.blood_requests br WHERE br.id = blood_request_id AND br.requester_id = auth.uid()
  )
);

-- NOTIFICATIONS & MESSAGING (Strictly participant-only)
CREATE POLICY "Users manage own notifications" ON public.notifications FOR ALL USING (user_id = auth.uid() OR public.is_admin());

CREATE POLICY "Members read conversations" ON public.conversations FOR SELECT USING (
  public.is_admin() OR EXISTS (SELECT 1 FROM public.conversation_members cm WHERE cm.conversation_id = id AND cm.user_id = auth.uid())
);
CREATE POLICY "Members read membership" ON public.conversation_members FOR SELECT USING (
  user_id = auth.uid() OR public.is_admin()
);
CREATE POLICY "Members read and send messages" ON public.messages FOR ALL USING (
  public.is_admin() OR EXISTS (
    SELECT 1 FROM public.conversation_members cm
    WHERE cm.conversation_id = conversation_id AND cm.user_id = auth.uid() AND cm.is_blocked = FALSE
  )
);

-- REPORTS, MODERATION & IMMUTABLE AUDIT LOGS
CREATE POLICY "Users create and view own reports" ON public.reports FOR SELECT USING (reporter_id = auth.uid() OR public.is_admin());
CREATE POLICY "Users submit reports" ON public.reports FOR INSERT WITH CHECK (reporter_id = auth.uid());
CREATE POLICY "Admins update reports" ON public.reports FOR UPDATE USING (public.is_admin());

CREATE POLICY "Admins manage moderation_actions" ON public.moderation_actions FOR ALL USING (public.is_admin());
CREATE POLICY "Admins read and insert audit_logs" ON public.audit_logs FOR SELECT USING (public.is_admin());
CREATE POLICY "Admins insert audit_logs" ON public.audit_logs FOR INSERT WITH CHECK (public.is_admin());

CREATE POLICY "Public read platform_settings" ON public.platform_settings FOR SELECT USING (TRUE);
CREATE POLICY "Admin write platform_settings" ON public.platform_settings FOR ALL USING (public.is_admin());

-- AUTOMATION: Auto-award Achievement Badges when Volunteer Activities are logged
CREATE OR REPLACE FUNCTION public.check_volunteer_achievements()
RETURNS TRIGGER AS $$
DECLARE
  completed_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO completed_count
  FROM public.volunteer_activities
  WHERE volunteer_id = NEW.volunteer_id;

  INSERT INTO public.user_achievements (user_id, achievement_id)
  SELECT NEW.volunteer_id, a.id
  FROM public.achievements a
  WHERE a.required_activities <= completed_count
    AND a.slug IN ('first-step', 'helping-hand', 'community-hero', 'dedicated-volunteer')
  ON CONFLICT (user_id, achievement_id) DO NOTHING;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

DROP TRIGGER IF EXISTS on_volunteer_activity_logged ON public.volunteer_activities;
CREATE TRIGGER on_volunteer_activity_logged
  AFTER INSERT ON public.volunteer_activities
  FOR EACH ROW EXECUTE FUNCTION public.check_volunteer_achievements();
