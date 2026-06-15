import Stripe from "stripe";

export const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!);

export const CREDITS_PER_PURCHASE = 10;
export const PURCHASE_PRICE_PLN = 29;
