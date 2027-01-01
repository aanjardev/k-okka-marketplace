import "@fontsource-variable/plus-jakarta-sans";
import "./globals.css";
import { headers } from "next/headers";
import { auth } from "@/server/auth";
import { snapshot } from "@/server/market";
import { Provider } from "@/components/market";
export const metadata = {
  title: "K-OkkA Marketplace",
  description: "Belanja bolu pisang cokelat untuk setiap momen.",
};
export default async function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession({ headers: await headers() });
  const data = await snapshot(session?.user.id);
  return (
    <html lang="id">
      <body className="font-sans antialiased">
        <Provider initial={data}>{children}</Provider>
      </body>
    </html>
  );
}
