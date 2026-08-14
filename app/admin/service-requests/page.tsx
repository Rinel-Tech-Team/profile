import React from "react";
import type { Metadata } from "next";
import { getServiceRequests } from "@/core/actions/services";
import { ServiceRequestsClient } from "@/components/admin/service-requests/service-requests-client";

export const metadata: Metadata = {
  title: "Service Requests | Admin Dashboard",
  description: "Kelola permintaan layanan dan pengajuan proyek dari pengunjung.",
};

export default async function ServiceRequestsPage() {
  const requests = await getServiceRequests();

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <ServiceRequestsClient initialRequests={requests} />
    </div>
  );
}
