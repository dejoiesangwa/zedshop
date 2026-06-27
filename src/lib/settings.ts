import { supabase } from "@/integrations/supabase/client";
import { useQuery, useQueryClient } from "@tanstack/react-query";

export const SETTING_KEYS = [
  "contact_email",
  "contact_phone",
  "contact_address",
  "social_instagram",
  "social_facebook",
  "social_twitter",
  "social_youtube",
  "social_linkedin",
  "partnership_whatsapp",
] as const;

export type SettingKey = (typeof SETTING_KEYS)[number];
export type SiteSettings = Partial<Record<SettingKey, string>>;

export const DEFAULT_SETTINGS: SiteSettings = {
  contact_email: "support@zedshop.app",
  contact_phone: "+250 788 123 456",
  contact_address: "KG 11 Ave, Kigali",
  social_instagram: "https://instagram.com/zedshop",
  social_facebook: "https://facebook.com/zedshop",
  social_twitter: "https://twitter.com/zedshop",
  social_youtube: "https://youtube.com/@zedshop",
  social_linkedin: "https://linkedin.com/company/zedshop",
  partnership_whatsapp: "+250788123456",
};

export async function fetchSettings(): Promise<SiteSettings> {
  const { data } = await supabase.from("app_settings").select("key,value");
  const rows = (data ?? []) as { key: string; value: string }[];
  const out: SiteSettings = { ...DEFAULT_SETTINGS };
  for (const r of rows) {
    if ((SETTING_KEYS as readonly string[]).includes(r.key)) {
      (out as Record<string, string>)[r.key] = r.value;
    }
  }
  return out;
}

export async function saveSetting(key: SettingKey, value: string) {
  const { error } = await supabase
    .from("app_settings")
    .upsert({ key, value, updated_at: new Date().toISOString() }, { onConflict: "key" });
  if (error) throw error;
}

export function useSettings() {
  return useQuery({ queryKey: ["site-settings"], queryFn: fetchSettings, staleTime: 60_000 });
}

export function useInvalidateSettings() {
  const qc = useQueryClient();
  return () => qc.invalidateQueries({ queryKey: ["site-settings"] });
}
