"use client";

import React from "react";
import { useStore } from "@/context/StoreContext";
import { TrailerStatusBanner } from "@/components/TrailerStatusBanner";
import { Header } from "@/components/Header";
import { Storefront } from "@/components/Storefront";
import { KitchenDashboard } from "@/components/KitchenDashboard";
import { CartDrawer } from "@/components/CartDrawer";
import { CateringModal } from "@/components/CateringModal";
import { QrPosterModal } from "@/components/QrPosterModal";
import { OrderReceiptModal } from "@/components/OrderReceiptModal";
import { ToastContainer } from "@/components/ToastContainer";
import { Footer } from "@/components/Footer";

export function AppShell() {
  const { activeMode, activeOrderReceipt, setActiveOrderReceipt } = useStore();

  return (
    <div className="min-h-screen flex flex-col bg-[#F9FAFB] text-[#111111]">
      <TrailerStatusBanner />
      <Header />

      <div className="flex-1">
        {activeMode === "customer" ? <Storefront /> : <KitchenDashboard />}
      </div>

      <Footer />

      <CartDrawer />
      <CateringModal />
      <QrPosterModal />

      {activeOrderReceipt && (
        <OrderReceiptModal
          order={activeOrderReceipt}
          onClose={() => setActiveOrderReceipt(null)}
        />
      )}

      <ToastContainer />
    </div>
  );
}
