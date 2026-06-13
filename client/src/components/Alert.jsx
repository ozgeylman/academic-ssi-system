import React from "react";
import { AlertCircle, CheckCircle } from "lucide-react";

export default function Alert({ type = "info", message }) {
  const styles = {
    success: "bg-green-50 border-green-200 text-green-800",
    error: "bg-red-50 border-red-200 text-red-800",
    warning: "bg-yellow-50 border-yellow-200 text-yellow-800",
    info: "bg-blue-50 border-blue-200 text-blue-800",
  };

  const Icon = type === "success" ? CheckCircle : AlertCircle;

  return (
    <div className={`flex items-center gap-3 p-4 rounded-lg border ${styles[type]}`}>
      <Icon size={20} />
      <span>{message}</span>
    </div>
  );
}
