import { ReactNode, useEffect, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { cn } from "@/lib/utils";
import { LogOut, Settings, Bell } from "lucide-react";

interface LayoutProps {
  children: ReactNode;
}

interface User {
  loginId: string;
  email: string;
  role: "warehouse-staff" | "inventory-manager";
}

export default function Layout({ children }: LayoutProps) {
  const location = useLocation();
  const navigate = useNavigate();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    } else {
      navigate("/");
    }
  }, [navigate]);

  const navigationItems = user?.role === "inventory-manager"
    ? [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Operations", href: "/operations" },
        { label: "Stock", href: "/stock" },
        { label: "Products", href: "/products" },
        { label: "Move History", href: "/move-history" },
        { label: "Notifications", href: "/notification-history" },
        { label: "Settings", href: "/settings" },
      ]
    : [
        { label: "Dashboard", href: "/dashboard" },
        { label: "Receipts", href: "/receipts" },
        { label: "Deliveries", href: "/deliveries" },
        { label: "Stock", href: "/stock" },
        { label: "Adjustments", href: "/stock-adjustment" },
        { label: "Move History", href: "/move-history" },
        { label: "Notifications", href: "/notification-history" },
      ];

  const isActive = (href: string) => location.pathname === href;

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/");
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-blue-900 to-slate-900 overflow-hidden">
      {/* Animated Background Elements */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        {/* Animated gradient orbs */}
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute -top-40 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-2000"></div>
        <div className="absolute bottom-0 left-1/2 w-72 h-72 bg-cyan-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse animation-delay-4000"></div>

        {/* Animated grid */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage:
              "linear-gradient(0deg, transparent 24%, rgba(79, 172, 254, 0.05) 25%, rgba(79, 172, 254, 0.05) 26%, transparent 27%, transparent 74%, rgba(79, 172, 254, 0.05) 75%, rgba(79, 172, 254, 0.05) 76%, transparent 77%, transparent), linear-gradient(90deg, transparent 24%, rgba(79, 172, 254, 0.05) 25%, rgba(79, 172, 254, 0.05) 26%, transparent 27%, transparent 74%, rgba(79, 172, 254, 0.05) 75%, rgba(79, 172, 254, 0.05) 76%, transparent 77%, transparent)",
            backgroundSize: "50px 50px",
          }}
        ></div>

        {/* Floating elements */}
        <div className="absolute top-1/4 left-1/4 w-2 h-2 bg-cyan-400 rounded-full opacity-40 animate-float"></div>
        <div className="absolute top-1/3 right-1/4 w-3 h-3 bg-blue-400 rounded-full opacity-30 animate-float animation-delay-1000"></div>
        <div className="absolute bottom-1/4 left-1/3 w-2.5 h-2.5 bg-purple-400 rounded-full opacity-35 animate-float animation-delay-2000"></div>
      </div>

      {/* Navigation Bar */}
      <nav className="relative z-30 border-b border-blue-500/20 bg-slate-900/50 backdrop-blur-md sticky top-0">
        <div className="px-6 py-4">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              to="/dashboard"
              className="text-2xl font-bold flex items-center gap-2 group"
            >
              <div className="w-10 h-10 bg-gradient-to-br from-blue-400 to-cyan-500 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/50 group-hover:shadow-cyan-500/70 transition-all duration-300">
                SM
              </div>
              <span className="bg-gradient-to-r from-blue-400 to-cyan-400 bg-clip-text text-transparent">
                StockMaster
              </span>
            </Link>

            {/* Navigation Links */}
            <div className="flex gap-6">
              {navigationItems.map((item) => (
                <Link
                  key={item.href}
                  to={item.href}
                  className={cn(
                    "text-sm font-medium transition-all duration-300 pb-2 border-b-2",
                    isActive(item.href)
                      ? "text-cyan-400 border-cyan-400"
                      : "text-blue-200 border-transparent hover:text-cyan-300"
                  )}
                >
                  {item.label}
                </Link>
              ))}
            </div>

            {/* Right side actions */}
            <div className="flex items-center gap-4">
              {user && (
                <div className="flex items-center gap-3 mr-4 text-sm">
                  <div className="text-right">
                    <p className="font-medium text-blue-100">{user.loginId}</p>
                    <p className="text-xs text-blue-300">
                      {user.role === "inventory-manager" ? "Manager" : "Staff"}
                    </p>
                  </div>
                </div>
              )}
              <Link
                to="/notification-settings"
                title="Notification Settings"
                className="p-2 hover:bg-blue-400/10 rounded-lg transition-colors text-blue-300 hover:text-cyan-400"
              >
                <Bell className="w-5 h-5" />
              </Link>
              <Link
                to="/settings"
                title="Settings"
                className="p-2 hover:bg-blue-400/10 rounded-lg transition-colors text-blue-300 hover:text-cyan-400"
              >
                <Settings className="w-5 h-5" />
              </Link>
              <button
                onClick={handleLogout}
                className="p-2 hover:bg-blue-400/10 rounded-lg transition-colors text-blue-300 hover:text-cyan-400"
              >
                <LogOut className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Content */}
      <main className="relative z-10 p-6 min-h-[calc(100vh-80px)]">
        {children}
      </main>
    </div>
  );
}
