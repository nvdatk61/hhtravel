import { getAdminOverview } from "@/server/catalog";
import { AdminDashboard } from "./admin-dashboard";

export const metadata = { title: "Tổng quan quản trị | HH Travel" };

export default async function AdminHome() {
  const overview = await getAdminOverview();
  return <AdminDashboard data={overview} />;
}
