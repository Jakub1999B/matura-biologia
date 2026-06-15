import { createClient } from "@/lib/supabase/server";
import {
  stripe,
  CREDITS_PER_PURCHASE,
  PURCHASE_PRICE_PLN,
} from "@/lib/stripe";
import { NextResponse } from "next/server";
import type Stripe from "stripe";

function buildLineItem(): Stripe.Checkout.SessionCreateParams.LineItem {
  const priceId = process.env.STRIPE_PRICE_ID;

  if (priceId?.startsWith("price_")) {
    return { price: priceId, quantity: 1 };
  }

  // Fallback: 29 zł bez Price ID (Stripe min. 2 zł w PLN)
  return {
    price_data: {
      currency: "pln",
      unit_amount: PURCHASE_PRICE_PLN,
      product_data: {
        name: "Pakiet 10 sprawdzeń",
        description: "10 sprawdzeń odpowiedzi z matury z biologii",
      },
    },
    quantity: 1,
  };
}

export async function POST() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      payment_method_types: ["card"],
      line_items: [buildLineItem()],
      metadata: {
        userId: user.id,
        credits: String(CREDITS_PER_PURCHASE),
      },
      success_url: `${appUrl}/dashboard?payment=success`,
      cancel_url: `${appUrl}/dashboard?payment=cancelled`,
      customer_email: user.email,
    });

    if (!session.url) {
      return NextResponse.json(
        { error: "Nie można utworzyć sesji płatności" },
        { status: 500 }
      );
    }

    return NextResponse.redirect(session.url, 303);
  } catch (err) {
    console.error("Stripe Checkout error:", err);
    return NextResponse.json(
      { error: "Nie można uruchomić płatności. Sprawdź konfigurację Stripe." },
      { status: 500 }
    );
  }
}
