import Link from "next/link";
import type { Metadata, Viewport } from "next";
import "./globals.css";
import SwRegister from "./sw-register";
import Lang from "./lang";

export const metadata: Metadata = {
  title: "கட்டண கணக்கு — Fees Details",
  description: "Tuition / class மாணவர் கட்டண கணக்கு — மாத வசூல், நிலுவை, மாணவர் அறிக்கை",
};
export const viewport: Viewport = { width: "device-width", initialScale: 1, themeColor: "#4338ca" };

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ta" suppressHydrationWarning>
      <head>
        {/* Non-Tamil language chosen: hide the page until it is translated (app/lang.tsx), at most 2 s. */}
        <script dangerouslySetInnerHTML={{ __html: "try{var l=localStorage.getItem('feesLang');if(l&&l!=='ta'){document.documentElement.classList.add('lt-hide');setTimeout(function(){document.documentElement.classList.remove('lt-hide')},2000)}}catch(e){}" }} />
      </head>
      <body>
        <SwRegister />
        <header className="top"><Link href="/">கட்டண கணக்கு · Fees Details</Link><Lang /></header>
        <main className="wrap">{children}</main>
        <footer className="foot">
          <Link href="/feedback">Feedback</Link> · <Link href="/contact">Contact Us</Link> · <Link href="/terms">Terms</Link> ·{" "}
          <Link href="/privacy">Privacy</Link> · <Link href="/refund">Refund Policy</Link> ·{" "}
          <Link href="/delete-account">Delete account</Link>
          <div>© 2026 P Square Enterprises · Thanjavur, Tamil Nadu</div>
        </footer>
      </body>
    </html>
  );
}
