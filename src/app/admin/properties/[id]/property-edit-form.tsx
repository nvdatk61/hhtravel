"use client";

import { useActionState } from "react";
import { FormMessage, SaveButton, useCloseOnSuccess, useKeepValuesSubmit } from "@/components/form";
import { updatePropertyAction } from "../actions";
import type { PropertyFormState } from "../actions";
import { PropertyFields, type PropertyValues } from "../property-fields";

export function PropertyEditForm({
  property,
  types,
}: {
  property: PropertyValues & { id: number };
  types: { id: number; name: string }[];
}) {
  const action = updatePropertyAction.bind(null, property.id);
  const [state, formAction, isPending] = useActionState<PropertyFormState, FormData>(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);
  useCloseOnSuccess(state);

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <PropertyFields values={property} types={types} errors={state.fieldErrors} />
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage error={state.error} success={state.success} />
        <div><SaveButton label="Lưu thông tin cơ sở" pending={isPending} /></div>
      </div>
    </form>
  );
}
