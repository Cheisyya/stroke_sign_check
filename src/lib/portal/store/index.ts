import "server-only";
import { usesSupabase } from "@/lib/portal/mode";
import { localStore } from "@/lib/portal/store/local-store";
import type { PortalStore } from "@/lib/portal/store/portal-store";
import { supabaseStore } from "@/lib/portal/store/supabase-store";

type PortalBackend = "supabase" | "local";

export function getPortalBackend(): PortalBackend {
  return usesSupabase() ? "supabase" : "local";
}

export function getPortalStore(): PortalStore {
  return getPortalBackend() === "supabase" ? supabaseStore : localStore;
}
