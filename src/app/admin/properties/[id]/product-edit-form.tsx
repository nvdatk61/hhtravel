"use client";

import { useActionState } from "react";
import { FormMessage, SaveButton, useCloseOnSuccess, useKeepValuesSubmit } from "@/components/form";
import { updateProductDetailsAction } from "./actions";
import type { PropertyFormState } from "../actions";
import { ProductFields, type ProductValues } from "./product-fields";

export function ProductEditForm({
  propertyId,
  product,
}: {
  propertyId: number;
  product: ProductValues & { id: number };
}) {
  const action = updateProductDetailsAction.bind(null, propertyId, product.id);
  const [state, formAction, isPending] = useActionState<PropertyFormState, FormData>(action, {});
  const onSubmit = useKeepValuesSubmit(formAction);
  useCloseOnSuccess(state);

  return (
    <form onSubmit={onSubmit} className="grid gap-4 sm:grid-cols-2">
      <ProductFields values={product} errors={state.fieldErrors} />
      <div className="grid gap-3 sm:col-span-2">
        <FormMessage error={state.error} success={state.success} />
        <div><SaveButton label="Lưu thông tin sản phẩm" pending={isPending} /></div>
      </div>
    </form>
  );
}
