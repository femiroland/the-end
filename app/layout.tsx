import "./globals.css";
const title = "THE END — Your Future Called. It’s Not Impressed.";
const description = "Take a brutally honest look at where your current habits might take you. No registration. No excuses. Just THE END.";
export const metadata = { metadataBase: new URL(process.env.NEXT_PUBLIC_SITE_URL || (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : "http://localhost:3000")), title, description, openGraph: { title, description }, twitter: { card: "summary_large_image", title, description } };
export default function Layout({ children }: { children: React.ReactNode }) {
 return <html lang="en"><body>{children}</body></html>;
}
