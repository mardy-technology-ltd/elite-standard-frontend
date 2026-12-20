"use client";

import React, { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import SubServiceEditorScreen from "@/components/admin/SubServiceEditorScreen";

function EditSubServiceInner() {
  const searchParams = useSearchParams();
  const id = searchParams.get("id");
  const parentParam = searchParams.get("parent");
  return <SubServiceEditorScreen mode="edit" id={id} parentParam={parentParam} />;
}

export default function EditSubServicePage() {
  return (
    <Suspense
      fallback={
        <div className="p-8 text-center text-slate-500 text-xs">
          Loading Edit Screen...
        </div>
      }
    >
      <EditSubServiceInner />
    </Suspense>
  );
}
