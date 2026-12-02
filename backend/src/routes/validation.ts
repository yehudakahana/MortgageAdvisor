import { Router, Request, Response } from "express";
import { ClientModel } from "../models/Client";
import { runValidation } from "../services/validationService";
import { guestValidationCap } from "../middleware/guestLimits";
import { llmRateLimit } from "../middleware/userRateLimit";
import { refundGuestQuota } from "../services/guestQuotaService";
import { Client } from "../types";
import { CLIENT_MESSAGES, VALIDATION_MESSAGES } from "../constants/messages";

const router = Router();

// Gives back the guest's validation unit when no LLM call was made (no rules,
// unknown client) or the call failed. Best-effort: never masks the response.
async function refund(req: Request): Promise<void> {
  if (!req.user?.isGuest) return;
  await refundGuestQuota(req.user.id, "validation").catch((err) =>
    console.error("[validation] quota refund failed:", err)
  );
}

// GET /api/validation/:clientId
// Runs the advisor's document-validation rules against this client's extracted
// documents and returns a per-rule report. Returns { skipped: true } when the
// advisor has no validation rules, so the gate lives server-side: no rules =>
// no LLM call. Scoped by userId (a foreign client 404s, no existence leak).
// Guests spend one unit of their validation quota per real run.
router.get("/:clientId", llmRateLimit, guestValidationCap, async (req: Request, res: Response) => {
  try {
    const client = await ClientModel.findOne({
      id: req.params.clientId,
      userId: req.user?.id ?? "",
    });
    if (!client) {
      await refund(req);
      return res.status(404).json({ error: CLIENT_MESSAGES.notFound });
    }

    const report = await runValidation(req.user?.username ?? "", client.toObject() as unknown as Client);
    if (report.skipped) await refund(req);
    res.json(report);
  } catch (err) {
    console.error("[validation] run failed:", err);
    await refund(req);
    res.status(502).json({ error: VALIDATION_MESSAGES.runFailed });
  }
});

export default router;
