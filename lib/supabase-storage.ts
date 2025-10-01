import { cookies } from 'next/headers'

import { createClient as createServerClient } from "@/lib/supabase/server"
import type { EntrepreneurData } from "@/lib/types"
