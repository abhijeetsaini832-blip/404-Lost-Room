import "./globals.css";
export const metadata = { title: "The Lost Room", description: "A 404 page that is an actual room." };
export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (<html lang="en"><body>{children}</body></html>);
}
