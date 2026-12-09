import { Outlet } from "react-router-dom";
import ProtectedRoute from "@/components/ProtectedRoute";

export default function FocusLayout() {
  return (
    <ProtectedRoute>
      <Outlet />
    </ProtectedRoute>
  );
}
