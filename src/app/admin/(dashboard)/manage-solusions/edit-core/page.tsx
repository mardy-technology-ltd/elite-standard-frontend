"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import CoreServiceEditorScreen from "@/components/admin/CoreServiceEditorScreen";

function EditCorePageInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  return <CoreServiceEditorScreen mode="edit" id={id} />;
}

export default function EditCoreServicePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 text-xs">
          Loading Core Service Editor...
        </div>
      }
    >
      <EditCorePageInner />
    </Suspense>
  );
}
