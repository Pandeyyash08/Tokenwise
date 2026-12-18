import { NextRequest, NextResponse } from 'next/server';
import { aiIntakeRequestSchema } from '@/lib/validation/schemas';
import { canSpendGemini, checkRateLimit } from '@/lib/security/rateLimit';
import { parseWorkloadWithGemini } from '@/lib/ai/gemini';

export async function POST(req: NextRequest) {
  try {
    // 1. Per-IP Rate Limit
    const ip =
      req.headers.get('x-forwarded-for')?.split(',')[0]?.trim() ||
      req.headers.get('x-real-ip') ||
      'local';

    const rate = checkRateLimit(ip);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: `Too many requests. Please wait ${rate.retryAfterSec}s and try again.` },
        { status: 429 }
      );
    }

    // 2. Hard daily $5 LLM spend cap check
    if (!canSpendGemini()) {
      return NextResponse.json(
        {
          error:
            'Daily AI intake budget reached. Please enter your workloads directly in the manual form below.',
        },
        { status: 503 }
      );
    }

    // 3. Validate request body
    const body = await req.json().catch(() => null);
    const parsedInput = aiIntakeRequestSchema.safeParse(body);
    if (!parsedInput.success) {
      return NextResponse.json(
        { error: parsedInput.error.issues[0]?.message ?? 'Invalid input description.' },
        { status: 400 }
      );
    }

    // 4. Call Gemini + validate structured JSON with Zod
    const result = await parseWorkloadWithGemini(parsedInput.data.description);
    return NextResponse.json(result, { status: 200 });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : 'Unable to parse workload with AI right now. Please use the manual form below.';
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
