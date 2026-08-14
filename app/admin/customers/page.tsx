import React from "react";
import type { Metadata } from "next";
import { getCustomers } from "@/core/actions/services";
import { CustomersClient } from "@/components/admin/customers/customers-client";

export const metadata: Metadata = {
  title: "Customers & Business Requirements | Admin Dashboard",
  description: "Kelola data customer, dokumen requirement gathering (PRD), dan kontrak kerja sama.",
};

export default async function CustomersPage() {
  const customers = await getCustomers();

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6">
      <CustomersClient initialCustomers={customers} />
    </div>
  );
}
