import { getAdminOverview } from "@/server/catalog";
import { AdminDashboard } from "./admin-dashboard";

export const metadata = {
  title: "Tổng quan quản trị | HH Travel",
  description: "Quản lý cơ sở lưu trú, sản phẩm và tài khoản nhân viên HH Travel.",
};

export default async function AdminHome() {
  const overview = await getAdminOverview();
  return <AdminDashboard data={overview} />;
}
