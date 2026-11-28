import { sql, getGroup } from "@/lib/db";
import { sessionGroupId } from "@/lib/session";
import { createOrder } from "@/lib/razorpay";

export async function POST(req: Request) {
  const gid = await sessionGroupId();
  const g = gid ? await getGroup(gid) : null;
  const origin = new URL(req.url).origin;
  if (!g) return new Response(null, { status: 303, headers: { Location: "/login" } });

  let order;
  try {
    order = await createOrder(g.id);
  } catch (e) {
    console.error(e);
    return new Response(null, { status: 303, headers: { Location: "/pay?e=" + encodeURIComponent("Payment தொடங்க முடியவில்லை. மீண்டும் முயற்சிக்கவும்.") } });
  }
  await sql`INSERT INTO payments (order_id, group_id, amount) VALUES (${order.id}, ${g.id}, ${order.amount})`;

  // Standard checkout (checkout.js): on phones it shows GPay / PhonePe / Paytm buttons that open the app
  // directly (UPI intent). redirect:true posts the result to callback_url, same as the hosted checkout did.
  const options = {
    key: process.env.RAZORPAY_KEY_ID!.trim(),
    order_id: order.id,
    amount: order.amount,
    currency: order.currency,
    name: "Fees Details",
    description: `${g.name} - 1 year subscription`,
    notes: { group_id: String(g.id) },
    callback_url: `${origin}/api/pay/callback`,
    redirect: true,
    theme: { color: "#4338ca" },
    modal: { ondismiss: "__DISMISS__" },
    config: {
      display: {
        blocks: {
          upi: {
            name: "UPI மூலம் செலுத்து (GPay / PhonePe / Paytm)",
            instruments: [{ method: "upi", flows: ["intent", "qr", "collect"], apps: ["google_pay", "phonepe", "paytm", "bhim"] }],
          },
        },
        sequence: ["block.upi"],
        preferences: { show_default_blocks: true },
      },
    },
  };
  const json = JSON.stringify(options).replace(/</g, "\\u003c")
    .replace('"__DISMISS__"', "function(){location.href='/pay'}");
  const html = `<!doctype html><html lang="ta"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Payment</title><style>body{font:16px system-ui,sans-serif;display:grid;place-items:center;min-height:90vh;margin:0;background:#f6f7f5;color:#1c2321;text-align:center}
button{font:inherit;font-weight:600;background:#4338ca;color:#fff;border:0;border-radius:10px;padding:14px 22px}</style></head>
<body><div><p>Payment பக்கம் திறக்கிறது…</p><button id="b" type="button">₹${order.amount / 100} செலுத்த தொடரவும்</button>
<p><a href="/pay">← திரும்பு</a></p></div>
<script src="https://checkout.razorpay.com/v1/checkout.js"></script>
<script>var o=${json};function go(){new Razorpay(o).open()}document.getElementById('b').onclick=go;go();</script></body></html>`;
  return new Response(html, { headers: { "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-store" } });
}
