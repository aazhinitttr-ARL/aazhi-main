import { apiFetch, getAuthToken } from "./api";

export async function writeAuditLog(
  action: string,
  entityType?: string,
  entityId?: string,
  details?: string
): Promise<void> {
  const logPrefix = `[Audit Log - ${action}]`;

  if (!getAuthToken()) {
    console.log(`${logPrefix} No auth token. Details:`, { entityType, entityId, details });
    return;
  }

  try {
    apiFetch("/api/audit-logs", {
      method: "POST",
      body: JSON.stringify({
        action,
        entity_type: entityType,
        entity_id: entityId,
        details: details || "",
      }),
    })
      .then(({ error }) => {
        if (error) {
          console.warn(`${logPrefix} Failed to write audit log:`, error);
        }
      })
      .catch((err) => {
        console.warn(`${logPrefix} Network error logging action:`, err);
      });
  } catch (err: any) {
    console.warn(`${logPrefix} Failed to write audit log:`, err?.message || err);
  }
}
