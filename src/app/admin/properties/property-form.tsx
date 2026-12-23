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
    <details className="group overflow-hidden rounded-2xl border-2 border-primary bg-card shadow-md">
      <summary className="flex list-none items-center justify-between gap-4 bg-primary p-4 text-primary-foreground transition-colors hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-accent sm:p-5 [&::-webkit-details-marker]:hidden">
        <span>
          <span className="block text-lg font-semibold">Thêm cơ sở lưu trú</span>
          <span className="mt-1 block text-sm text-primary-foreground/85">Mở biểu mẫu để tạo hồ sơ mới.</span>
        </span>
        <span aria-hidden="true" className="grid size-11 shrink-0 place-items-center rounded-full bg-primary-foreground text-primary transition-transform group-open:rotate-45">
          <PlusIcon size={18} />
        </span>
      </summary>
      <form key={formKey} onSubmit={onSubmit} className="grid gap-4 p-4 sm:grid-cols-2 sm:p-5">
        <PropertyFields types={types} errors={state.fieldErrors} />
        <div className="grid gap-3 sm:col-span-2">
          <FormMessage error={state.error} success={state.success} />
          <div><SaveButton label="Lưu cơ sở" pending={isPending} /></div>
        </div>
      </form>
    </details>
  );
}
