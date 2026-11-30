import type { Metadata } from "next";
import Link from "next/link";
import { siteUrl } from "@/lib/seo";

export const metadata: Metadata = {
  title: "Privacy & Cookies",
  description: "How this portfolio uses analytics, browser storage and third-party services.",
  alternates: { canonical: `${siteUrl}/privacy` },
};

export default function PrivacyPage() {
  return (
    <main className="blog-main privacy-policy">
      <p><Link href="/">Back to the portfolio</Link></p>
      <h1>Privacy &amp; Cookies</h1>

      <h2>Optional analytics</h2>
      <p>
        This site uses Vercel Web Analytics by default to measure visits. Vercel may receive page URLs, filtered query parameters,
        referring sites, timestamps, and general information about browsers, devices and locations.
        Vercel describes Web Analytics as cookie-free and uses a short-lived identifier derived
        from the incoming request to measure visits.
        Read more in <a href="https://vercel.com/docs/analytics/privacy-policy">Vercel’s Web Analytics privacy documentation</a>.
      </p>
      <p>
        This site saves your analytics choice in this browser’s local storage so it can remember your
        preference on later visits. Use Analytics preferences in the footer to change your choice at
        any time. Choose Disable to stop future analytics events, or Enable to turn analytics back on.
        Any previously saved choice still applies across the site in this browser.
      </p>

      <h2>Services used to deliver the site</h2>
      <p>
        Vercel hosts the site and receives connection information such as your IP address when
        your browser requests a page. The site server fetches portfolio and services content from
        Contentful and blog posts from a separate API hosted on Render. Blog images can load directly
        from Cloudinary or other image hosts, which receive your browser’s request for the image.
      </p>
      <p>
        External links take you to other sites. If you email me, I receive your email address and the information
        you send and use them to respond to your enquiry.
      </p>

      <h2>Private administration</h2>
      <p>
        The private editor uses GitHub sign-in through Auth.js. Auth.js uses cookies for the sign-in
        flow and to maintain the admin session. These cookies serve authentication and work independently
        of the analytics setting.
      </p>

      <h2>Contact</h2>
      <p>For questions about privacy on this site, use the email link on the <Link href="/">portfolio</Link>.</p>
    </main>
  );
}
