"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SubServiceEditorScreen from "@/components/admin/SubServiceEditorScreen";

function NewSubServiceInner() {
  const searchParams = useSearchParams();
  const parentParam = searchParams.get("parent");
  const categoryParam = searchParams.get("category");
  return (
    <SubServiceEditorScreen
      mode="create"
      parentParam={parentParam}
      categoryParam={categoryParam}
    />
  );
}

export default function NewSubServicePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 text-xs">
          Loading Add Sub-Service Screen...
        </div>
      }
    >
      <NewSubServiceInner />
    </Suspense>
  );
}
