import type { ReactNode } from "react";
import "./globals.css";

export const metadata = { title: "TokenTrim - find out what your LLM bill could be", description: "Free LLM cost optimizer: cheaper models, caching, batch and routing, worked out for your workload." };

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (<html lang="en"><body><main>{children}</main></body></html>);
}
