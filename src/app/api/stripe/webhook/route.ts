import { stripe, CREDITS_PER_PURCHASE } from "@/lib/stripe";
import { createServiceClient } from "@/lib/supabase/admin";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

export async function POST(request: Request) {
  const body = await request.text();
  const signature = request.headers.get("stripe-signature");

  if (!signature) {
    return NextResponse.json({ error: "No signature" }, { status: 400 });
  }

  let event: Stripe.Event;

  try {
    event = stripe.webhooks.constructEvent(
      body,
      signature,
      process.env.STRIPE_WEBHOOK_SECRET!
    );
  } catch (err) {
    console.error("Webhook signature verification failed:", err);
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const session = event.data.object as Stripe.Checkout.Session;
    const userId = session.metadata?.userId;
    const credits = Number(session.metadata?.credits ?? CREDITS_PER_PURCHASE);
    const sessionId = session.id;

    if (userId && sessionId) {
      const admin = createServiceClient();

      const { data: existing } = await admin
        .from("stripe_payments")
        .select("id")
        .eq("session_id", sessionId)
        .maybeSingle();

      if (!existing) {
        await admin.from("stripe_payments").insert({
          session_id: sessionId,
          user_id: userId,
          credits_added: credits,
          amount_total: session.amount_total,
        });
        await admin.rpc("add_credits", { user_uuid: userId, amount: credits });
      }
    }
  }

  return NextResponse.json({ received: true });
}
