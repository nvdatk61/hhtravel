import { z } from "zod";
import { isProvince } from "./provinces";

/** Money: whole VND, digits only (up to 13 digits). Empty or non-numeric input is rejected. */
export const moneyField = z.preprocess(
  (value) => (typeof value === "number" ? String(value) : value),
  z
    .string({ error: "Vui lòng nhập số tiền" })
    .regex(/^\d{1,13}$/, "Số tiền chỉ gồm chữ số")
    .transform(Number),
);

export const provinceField = z
  .string()
  .refine(isProvince, "Vui lòng chọn tỉnh / thành phố trong danh sách");
