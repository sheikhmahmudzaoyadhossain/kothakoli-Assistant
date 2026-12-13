// Syncs Vault settings to local .env.local when running in Node.js (skipped gracefully on Cloudflare Workers)

export const SETTING_TO_ENV_MAP: Record<string, string> = {
  kothakoli_site_url: "KOTHAKOLI_WEBSITE_URL",
  kothakoli_admin_url: "KOTHAKOLI_ADMIN_URL",
  kothakoli_admin_email: "KOTHAKOLI_ADMIN_EMAIL",
  kothakoli_admin_password: "KOTHAKOLI_ADMIN_PASSWORD",
  meta_page_name: "META_PAGE_NAME",
  meta_page_id: "META_PAGE_ID",
  meta_access_token: "META_GRAPH_ACCESS_TOKEN",
  meta_pixel_id: "META_PIXEL_ID",
  meta_ad_account_id: "META_AD_ACCOUNT_ID",
  meta_app_id: "META_APP_ID",
  gemini_api_key: "GEMINI_API_KEY",
  cdp_endpoint: "ANTIGRAVITY_CDP_URL",
};

export interface EnvSyncResult {
  synced: boolean;
  updatedKeys: string[];
  message: string;
}

function formatEnvValue(val: string): string {
  if (/[\s#"']/.test(val)) {
    return `"${val.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
  }
  return val;
}

export async function syncVaultToLocalEnv(
  plainUpdates: Array<{ key: string; value: string }>
): Promise<EnvSyncResult> {
  const mapped = plainUpdates
    .map((u) => ({ envKey: SETTING_TO_ENV_MAP[u.key], value: u.value }))
    .filter((u): u is { envKey: string; value: string } => Boolean(u.envKey));

  if (mapped.length === 0) {
    return { synced: false, updatedKeys: [], message: "No mapped env keys in update." };
  }

  // Detect Cloudflare Workers / non-Node runtime
  const isNode =
    typeof process !== "undefined" &&
    Boolean(process.versions?.node) &&
    !(globalThis as unknown as { WebSocketPair?: unknown }).WebSocketPair;

  if (!isNode) {
    return {
      synced: false,
      updatedKeys: [],
      message: "Skipped local .env.local write (running on Cloudflare Workers runtime).",
    };
  }

  try {
    const fs = await import(/* webpackIgnore: true */ "node:fs");
    const path = await import(/* webpackIgnore: true */ "node:path");
    const envPath = path.join(process.cwd(), ".env.local");

    let existing = "";
    if (fs.existsSync(envPath)) {
      existing = fs.readFileSync(envPath, "utf8");
    }

    const lines = existing ? existing.split(/\r?\n/) : [];
    const seen = new Set<string>();
    const updateMap = new Map(mapped.map((m) => [m.envKey, m.value]));

    const nextLines = lines.map((line) => {
      const trimmed = line.trim();
      if (!trimmed || trimmed.startsWith("#")) return line;
      const eqIdx = line.indexOf("=");
      if (eqIdx === -1) return line;
      const k = line.slice(0, eqIdx).trim();
      if (updateMap.has(k)) {
        seen.add(k);
        return `${k}=${formatEnvValue(updateMap.get(k) ?? "")}`;
      }
      return line;
    });

    for (const [k, v] of updateMap.entries()) {
      if (!seen.has(k)) {
        nextLines.push(`${k}=${formatEnvValue(v)}`);
      }
    }

    const finalContent = nextLines.filter((l, i, arr) => !(i === arr.length - 1 && l === "")).join("\n") + "\n";
    fs.writeFileSync(envPath, finalContent, "utf8");

    return {
      synced: true,
      updatedKeys: Array.from(updateMap.keys()),
      message: `Updated ${updateMap.size} key(s) in local .env.local.`,
    };
  } catch (err) {
    return {
      synced: false,
      updatedKeys: [],
      message: `Local .env.local write skipped: ${err instanceof Error ? err.message : String(err)}`,
    };
  }
}
