export type ModuleMode = "auto" | "manual";
export type Language = "en" | "bn";
export type ThemeMode = "dark" | "light";

export interface SystemSetting {
  id: string;
  key: string;
  value: string;
  category: string;
  is_secret: boolean;
  updated_at: string;
}

export interface SyncedProduct {
  id: string;
  external_id: string | null;
  title: string;
  slug: string;
  category: string;
  price: number;
  sale_price: number | null;
  stock_status: "in_stock" | "out_of_stock" | "low_stock";
  description: string;
  seo_title: string;
  seo_description: string;
  image_url: string;
  audit_status: "healthy" | "warning" | "error" | "fixed" | "pending";
  audit_issues: string[];
  suggested_fix: {
    description?: string;
    seo_title?: string;
    seo_description?: string;
    price?: number;
  };
  last_synced_at: string;
}

export interface LandingPage {
  id: string;
  title: string;
  slug: string;
  theme_style: string;
  product_ids: string[];
  blocks_html: string;
  checkout_config: {
    cod_enabled?: boolean;
    inside_dhaka_charge?: number;
    outside_dhaka_charge?: number;
    cta_text?: string;
    whatsapp_number?: string;
  };
  seo_config: {
    meta_title?: string;
    meta_description?: string;
    og_image?: string;
  };
  published_url: string;
  status: "draft" | "queued" | "published" | "failed";
  created_at: string;
}

export interface SocialPost {
  id: string;
  product_id: string | null;
  caption: string;
  first_comment: string;
  media_url: string;
  scheduled_at: string | null;
  published_at: string | null;
  fb_post_id: string;
  status: "draft" | "scheduled" | "published" | "failed";
}

export type TargetSystem = "website_admin" | "meta_suite" | "meta_api" | "pixel_audit";
export type ExecutionMode = "api" | "browser";
export type TaskStatus = "pending" | "running" | "completed" | "failed";

export interface AutomationTask {
  id: string;
  task_type: string;
  target_system: TargetSystem;
  execution_mode: ExecutionMode;
  payload: Record<string, unknown>;
  status: TaskStatus;
  result: Record<string, unknown>;
  created_at: string;
  completed_at: string | null;
}

export interface ActivityLog {
  id: string;
  level: "info" | "success" | "warning" | "error";
  module: string;
  message: string;
  metadata: Record<string, unknown>;
  created_at: string;
}
