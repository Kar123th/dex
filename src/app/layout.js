
import React from 'react';
import ClientOnly from "@/components/ClientOnly";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { Provider } from "@/components/ui/provider";
import { SidebarProvider } from "@/contexts/SidebarContext";
import { FilterProvider } from "@/contexts/FilterContext";
import LayoutContent from "./components/LayoutContent";
import { DexBarProvider } from "../contexts/DexBarContext";
import { MoralisProvider } from "@/contexts/MoralisContext";
import { UserProvider } from "@/contexts/UserContext";
import Web3Provider from "@/components/Web3Provider";
import '@rainbow-me/rainbowkit/styles.css';

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata = {
  title: "DEXTRACKER",
  description: "A DEX Tracker for your SOLANA and SUI Chains",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body
        className={`${geistSans.variable} ${geistMono.variable} antialiased bg-[#0d111c] text-white`}
        suppressHydrationWarning
      >
        <ClientOnly>
          <Web3Provider>
            <UserProvider>
              <MoralisProvider>
                <DexBarProvider>
                  <Provider>
                    <SidebarProvider>
                      <FilterProvider>
                        <LayoutContent>
                          {children}
                        </LayoutContent>
                      </FilterProvider>
                    </SidebarProvider>
                  </Provider>
                </DexBarProvider>
              </MoralisProvider>
            </UserProvider>
          </Web3Provider>
        </ClientOnly>
      </body>
    </html>
  );
}
