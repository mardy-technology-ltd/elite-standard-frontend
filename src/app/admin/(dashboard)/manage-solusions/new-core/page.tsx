"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CoreServiceEditorScreen from "@/components/admin/CoreServiceEditorScreen";

function NewCorePageInner() {
  const searchParams = useSearchParams();
  const category = searchParams.get("category");
  return <CoreServiceEditorScreen mode="create" defaultCategory={category} />;
}

export default function NewCoreServicePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 text-xs">
          Loading Add Core Service Screen...
        </div>
      }
    >
      <NewCorePageInner />
    </Suspense>
  );
}
