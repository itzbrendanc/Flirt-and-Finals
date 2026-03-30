import { requireUser } from "@/lib/auth";
import { prisma } from "@/lib/db";
import { env } from "@/lib/env";
import { handleRouteError, ok } from "@/lib/http";
import { stripe } from "@/lib/stripe";

export async function POST() {
  try {
    const user = await requireUser();

    let customerId =
      (
        await prisma.subscription.findFirst({
          where: { userId: user.id, stripeCustomerId: { not: null } },
          orderBy: { createdAt: "desc" }
        })
      )?.stripeCustomerId || null;

    if (!customerId) {
      const customer = await stripe.customers.create({
        email: user.email,
        name: `${user.firstName} ${user.lastName}`
      });
      customerId = customer.id;
    }

    const session = await stripe.checkout.sessions.create({
      mode: "subscription",
      customer: customerId,
      line_items: [
        {
          price: env.STRIPE_PREMIUM_PRICE_ID,
          quantity: 1
        }
      ],
      success_url: `${env.NEXT_PUBLIC_APP_URL}/app/premium?success=true`,
      cancel_url: `${env.NEXT_PUBLIC_APP_URL}/app/premium?canceled=true`,
      metadata: {
        userId: user.id
      }
    });

    return ok({ url: session.url });
  } catch (error) {
    return handleRouteError(error);
  }
}
