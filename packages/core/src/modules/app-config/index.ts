import { db as adminDb } from "../../platform/database/supabase-admin";
import * as versions from "./application/read-app-version";
import { supabaseAppVersionRepository } from "./infrastructure/supabase-app-version-repository";

export const readAppVersion = () => versions.readAppVersion(supabaseAppVersionRepository(adminDb()));
