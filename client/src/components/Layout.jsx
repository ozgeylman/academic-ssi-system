import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  Menu,
  X,
  BarChart3,
  Building2,
  Users,
  CheckCircle,
} from "lucide-react";

export default function Layout({ children }) {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const location = useLocation();

  const isActive = (path) => location.pathname === path;

  const menuItems = [
    {
      name: "Dashboard",
      path: "/",
      icon: BarChart3,
    },
    {
      name: "Üniversite Paneli",
      path: "/issuer",
      icon: Building2,
    },
    {
      name: "Öğrenci Wallet",
      path: "/holder",
      icon: Users,
    },
    {
      name: "İşveren Doğrulama",
      path: "/verifier",
      icon: CheckCircle,
    },
  ];

  return (
    <div className="flex h-screen bg-gray-50">
      <aside
        className={`bg-slate-900 text-white transition-all duration-300 ${
          sidebarOpen ? "w-64" : "w-20"
        }`}
      >
        <div className="h-20 flex items-center justify-between px-4 bg-slate-800 border-b border-slate-700">
          {sidebarOpen && (
            <h1 className="text-xl font-bold">Academic SSI</h1>
          )}
          <button
            onClick={() => setSidebarOpen(!sidebarOpen)}
            className="p-2 hover:bg-slate-700 rounded-lg transition"
          >
            {sidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>

        <nav className="p-4 space-y-2">
          {menuItems.map((item) => {
            const Icon = item.icon;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-3 rounded-lg transition ${
                  isActive(item.path)
                    ? "bg-purple-600 text-white"
                    : "text-gray-300 hover:bg-slate-800"
                }`}
              >
                <Icon size={20} />
                {sidebarOpen && <span>{item.name}</span>}
              </Link>
            );
          })}
        </nav>
      </aside>

      <main className="flex-1 overflow-auto">
        <div className="h-20 bg-white border-b border-gray-200 flex items-center px-8">
          <h2 className="text-2xl font-bold text-gray-800">
            Academic Credential System
          </h2>
        </div>
        <div className="p-8">{children}</div>
      </main>
    </div>
  );
}
