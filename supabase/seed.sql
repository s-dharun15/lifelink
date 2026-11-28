-- Seed 9 Assistance Categories (English + Tamil)
INSERT INTO public.assistance_categories (slug, name_en, name_ta, description, icon_name) VALUES
  ('food', 'Food Support', 'உணவு உதவி', 'Groceries, cooked meals, and family nutrition kits', 'Utensils'),
  ('education', 'Education & Books', 'கல்வி மற்றும் புத்தகங்கள்', 'School supplies, tutoring, and digital learning support', 'BookOpen'),
  ('clothing', 'Clothing Assistance', 'உடை உதவி', 'Clean seasonal clothing and blankets for families', 'Shirt'),
  ('medical-support', 'Medical Guidance', 'மருத்துவ வழிகாட்டல்', 'Help locating verified clinics, diagnostics, and care', 'Stethoscope'),
  ('transport', 'Non-Emergency Transport', 'அவசரமற்ற போக்குவரத்து', 'Hospital checkup rides and mobility assistance', 'Car'),
  ('elderly-care', 'Elderly Care', 'முதியோர் பராமரிப்பு', 'Companionship, errand runs, and daily check-ins', 'HeartHandshake'),
  ('disability-support', 'Disability Support', 'மாற்றுத்திறனாளிகள் உதவி', 'Accessibility accompaniment and assistive coordination', 'Accessibility'),
  ('disaster-relief', 'Disaster Relief', 'பேரிடர் நிவாரணம்', 'Flood relief kits, shelter support, and cleanup drives', 'LifeBuoy'),
  ('other', 'Other Community Help', 'பிற சமூக உதவிகள்', 'Verified local community assistance requests', 'HandHelping')
ON CONFLICT (slug) DO NOTHING;

-- Seed Tamil Nadu Service Areas (with Coordinates for Leaflet Maps)
INSERT INTO public.service_areas (state, district, area_name, latitude, longitude) VALUES
  ('Tamil Nadu', 'Chennai', 'Semmancheri & OMR', 12.8654, 80.2266),
  ('Tamil Nadu', 'Chennai', 'Adyar', 13.0012, 80.2565),
  ('Tamil Nadu', 'Chennai', 'Anna Nagar', 13.0850, 80.2101),
  ('Tamil Nadu', 'Chennai', 'Tambaram', 12.9249, 80.1000),
  ('Tamil Nadu', 'Coimbatore', 'Gandhipuram', 11.0168, 76.9558),
  ('Tamil Nadu', 'Coimbatore', 'RS Puram', 11.0085, 76.9496),
  ('Tamil Nadu', 'Madurai', 'Anna Nagar Madurai', 9.9195, 78.1463),
  ('Tamil Nadu', 'Tiruchirappalli', 'Thillai Nagar', 10.8242, 78.6856),
  ('Tamil Nadu', 'Salem', 'Fairlands', 11.6768, 78.1422)
ON CONFLICT (state, district, area_name) DO NOTHING;

-- Seed 5 Official Achievement Badges
INSERT INTO public.achievements (slug, title, description, required_activities, badge_icon) VALUES
  ('first-step', 'First Step', 'Completed your first verified community volunteer activity.', 1, 'Footprints'),
  ('helping-hand', 'Helping Hand', 'Completed 5 verified community volunteer activities.', 5, 'HandHeart'),
  ('community-hero', 'Community Hero', 'Completed 20 verified community volunteer activities.', 20, 'ShieldAward'),
  ('dedicated-volunteer', 'Dedicated Volunteer', 'Completed 50 verified community volunteer activities.', 50, 'Trophy'),
  ('organization-partner', 'Organization Partner', 'Verified NGO or community partner account on LifeLink.', 0, 'Building2')
ON CONFLICT (slug) DO NOTHING;

-- Seed Default Platform Settings
INSERT INTO public.platform_settings (key, value) VALUES
  ('require_request_moderation', '{"enabled": true}'::jsonb),
  ('minimum_age_years', '{"value": 18}'::jsonb),
  ('default_volunteer_radius_km', '{"value": 15}'::jsonb)
ON CONFLICT (key) DO NOTHING;
