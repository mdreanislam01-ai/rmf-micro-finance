import { prisma } from "./prisma";

// base64url -> base64, then decode with Buffer (Node-safe)
function b64urlDecode(s: string): string {
  let b = s.replace(/-/g, "+").replace(/_/g, "/");
  while (b.length % 4) b += "=";
  return Buffer.from(b, "base64").toString("utf8");
}

function actorFromReq(req: Request): { actor?: string; actorRole?: string } {
  try {
    const c = req.headers.get("cookie") || "";
    const m = c.match(/rmf_admin=([^;]+)/);
    if (!m) return {};
    const token = decodeURIComponent(m[1]);
    const payload = JSON.parse(b64urlDecode(token.split(".")[1]));
    return { actor: payload.name || payload.email, actorRole: payload.role };
  } catch {
    return {};
  }
}

/** Fire-and-forget audit log entry. Never throws. */
export async function audit(
  req: Request,
  o: {
    action: string;
    targetType?: string;
    targetId?: string;
    detail?: string;
    actor?: string;
    actorRole?: string;
  }
) {
  try {
    const a = o.actor || o.actorRole ? { actor: o.actor, actorRole: o.actorRole } : actorFromReq(req);
    await prisma.auditLog.create({
      data: {
        action: o.action,
        targetType: o.targetType || null,
        targetId: o.targetId || null,
        detail: o.detail || null,
        actor: a.actor || null,
        actorRole: a.actorRole || null,
      },
    });
  } catch {
    /* audit must never break the main flow */
  }
}
