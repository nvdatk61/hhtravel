"use client";

import { useActionState } from "react";
import { FormMessage, SaveButton, useKeepValuesSubmit } from "@/components/form";
import { PlusIcon } from "@/components/icons";
import { createPropertyAction } from "./actions";
import type { PropertyFormState } from "./actions";
import { PropertyFields } from "./property-fields";

type AccommodationType = { id: number; name: string };

export function PropertyForm({ types }: { types: AccommodationType[] }) {
  const [state, action, isPending] = useActionState<PropertyFormState, FormData>(createPropertyAction, {});
  const onSubmit = useKeepValuesSubmit(action);
  // A fresh form (new key) after each successful create clears every input, controlled ones included.
  const formKey = state.savedAt ?? 0;

  return (
    <details className="group rounded-2xl border border-border/60 bg-card shadow-sm">
      <summary className="flex list-none items-center justify-between gap-4 rounded-2xl p-4 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block font-semibold">Thêm cơ sở lưu trú</span>
          <span className="mt-1 block text-sm text-muted-foreground">Mở biểu mẫu để tạo hồ sơ mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-10 shrink-0 place-items-center rounded-lg border border-border/70 transition-transform group-open:rotate-45">
          <PlusIcon size={18} />
        </span>
      </summary>
      <form key={formKey} onSubmit={onSubmit} className="grid gap-4 border-t border-border/50 p-4 sm:grid-cols-2 sm:p-5">
        <PropertyFields types={types} errors={state.fieldErrors} />
        <div className="grid gap-3 sm:col-span-2">
          <FormMessage error={state.error} success={state.success} />
          <div><SaveButton label="Lưu cơ sở" pending={isPending} /></div>
        </div>
      </form>
    </details>
  );
}
