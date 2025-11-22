import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import {
  Package,
  Truck,
  AlertCircle,
  TrendingUp,
  Clock,
  CheckCircle,
  Settings,
  RefreshCw,
} from "lucide-react";
import { Link } from "react-router-dom";

interface DashboardStats {
  receipts: {
    toReceive: number;
    lateCount: number;
    totalOperations: number;
    doneCount: number;
  };
  deliveries: {
    toDeliver: number;
    late: number;
    waiting: number;
    totalOperations: number;
    doneCount: number;
  };
  stock?: {
    totalProducts: number;
    lowStockItems: number;
    outOfStockItems: number;
  };
  movements?: {
    totalMovements: number;
    inMovements: number;
    outMovements: number;
  };
}

export default function Dashboard() {
  const [stats, setStats] = useState<DashboardStats | null>(null);
  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<any>(null);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [lastRefresh, setLastRefresh] = useState<Date | null>(null);

  useEffect(() => {
    const userStr = localStorage.getItem("user");
    if (userStr) {
      setUser(JSON.parse(userStr));
    }
    fetchDashboardStats();
  }, []);

  useEffect(() => {
    if (!autoRefresh) return;

    const interval = setInterval(() => {
      fetchDashboardStats();
      setLastRefresh(new Date());
    }, 30000);

    return () => clearInterval(interval);
  }, [autoRefresh]);

  const fetchDashboardStats = async () => {
    try {
      const response = await fetch("/api/dashboard/stats");
      if (response.ok) {
        const data = await response.json();
        setStats(data);
        setLoading(false);
      } else {
        setDefaultStats();
      }
    } catch (error) {
      console.error("Error fetching dashboard stats:", error);
      setDefaultStats();
    }
  };

  const setDefaultStats = () => {
    setStats({
      receipts: {
        toReceive: 5,
        lateCount: 2,
        totalOperations: 12,
        doneCount: 7,
      },
      deliveries: {
        toDeliver: 8,
        late: 1,
        waiting: 3,
        totalOperations: 20,
        doneCount: 11,
      },
      stock: {
        totalProducts: 45,
        lowStockItems: 8,
        outOfStockItems: 2,
      },
      movements: {
        totalMovements: 85,
        inMovements: 35,
        outMovements: 50,
      },
    });
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-muted-foreground">Loading...</div>
        </div>
      </Layout>
    );
  }

  const isManager = user?.role === "inventory-manager";
  const isStaff = user?.role === "warehouse-staff";

  return (
    <Layout>
      <div className="max-w-7xl animate-fade-in">
        <div className="mb-8">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-4xl font-bold gradient-text mb-2 animate-slide-up">
                Welcome, {user?.loginId}!
              </h1>
              <p className="text-blue-300 animate-slide-up" style={{ animationDelay: "0.1s" }}>
                {isManager
                  ? "Inventory Manager Dashboard"
                  : "Warehouse Staff Dashboard"}
              </p>
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => {
                  fetchDashboardStats();
                  setLastRefresh(new Date());
                }}
                className="flex items-center gap-2 bg-gradient-cyan-blue gradient-cyan-blue-hover text-white font-bold px-4 py-2 rounded-lg transition-all duration-300 shadow-lg shadow-cyan-500/30 hover:shadow-cyan-500/50"
                title="Refresh now"
              >
                <RefreshCw className="w-5 h-5" />
                Refresh
              </button>
              <label className="flex items-center gap-2 bg-slate-800/60 backdrop-blur-xl px-4 py-2 rounded-lg border border-blue-400/30 cursor-pointer hover:border-blue-400/60 transition-all duration-300">
                <input
                  type="checkbox"
                  checked={autoRefresh}
                  onChange={(e) => setAutoRefresh(e.target.checked)}
                  className="w-4 h-4 cursor-pointer"
                />
                <span className="text-sm font-medium text-blue-100">
                  Auto-refresh
                </span>
              </label>
            </div>
          </div>
          {lastRefresh && (
            <p className="text-xs text-blue-400 mt-2">
              Last updated: {lastRefresh.toLocaleTimeString()}
            </p>
          )}
        </div>

        {/* Key Metrics */}
        {isManager && (
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="glass-effect group hover:border-cyan-400/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Pending Receipts</p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {stats?.receipts.toReceive}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center glow-cyan group-hover:glow-cyan-hover transition-all duration-300">
                  <Package className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="glass-effect group hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Pending Deliveries</p>
                  <p className="text-3xl font-bold text-purple-400">
                    {stats?.deliveries.toDeliver}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center glow-purple group-hover:glow-purple-hover transition-all duration-300">
                  <Truck className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="glass-effect group hover:border-cyan-400/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Total Products</p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {stats?.stock?.totalProducts}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-teal-500 rounded-lg flex items-center justify-center glow-cyan group-hover:glow-cyan-hover transition-all duration-300">
                  <Package className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="glass-effect group hover:border-orange-400/60 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Low Stock Items</p>
                  <p className="text-3xl font-bold text-orange-400">
                    {stats?.stock?.lowStockItems}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center glow-orange group-hover:glow-orange-hover transition-all duration-300 shadow-lg shadow-orange-500/50">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Staff Dashboard */}
        {isStaff && (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <div className="glass-effect group hover:border-cyan-400/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Receipts to Process</p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {stats?.receipts.toReceive}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center glow-cyan group-hover:glow-cyan-hover transition-all duration-300">
                  <Package className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="glass-effect group hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Deliveries to Handle</p>
                  <p className="text-3xl font-bold text-purple-400">
                    {stats?.deliveries.toDeliver}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center glow-purple group-hover:glow-purple-hover transition-all duration-300">
                  <Truck className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>

            <div className="glass-effect group hover:border-orange-400/60 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300 p-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-sm text-blue-300">Waiting Deliveries</p>
                  <p className="text-3xl font-bold text-orange-400">
                    {stats?.deliveries.waiting}
                  </p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center shadow-lg shadow-orange-500/50 group-hover:shadow-orange-500/70 transition-all duration-300">
                  <Clock className="w-6 h-6 text-white" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Main Content Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mb-8 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          {/* Receipt Card */}
          <div className="glass-effect-lg group hover:border-cyan-400/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-cyan-400 mb-2">Receipts</h2>
                <p className="text-blue-300 text-sm">Incoming goods management</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center glow-cyan group-hover:glow-cyan-hover transition-all duration-300">
                <Package className="w-6 h-6 text-white" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-700/40 backdrop-blur rounded-lg border border-cyan-400/20">
                <div>
                  <p className="text-blue-300 text-sm">Pending</p>
                  <p className="text-3xl font-bold text-cyan-400">
                    {stats?.receipts.toReceive}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-red-400/20">
                  <p className="text-blue-300 text-xs mb-1">Late</p>
                  <p className="text-2xl font-bold text-red-400">
                    {stats?.receipts.lateCount}
                  </p>
                </div>
                <div className="p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-emerald-400/20">
                  <p className="text-blue-300 text-xs mb-1">Completed</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {stats?.receipts.doneCount}
                  </p>
                </div>
              </div>

              <Link
                to="/receipts"
                className="w-full gradient-button text-center py-2"
              >
                View Receipts
              </Link>
            </div>
          </div>

          {/* Delivery Card */}
          <div className="glass-effect-lg group hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 p-8">
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-2xl font-bold text-purple-400 mb-2">Deliveries</h2>
                <p className="text-blue-300 text-sm">Outgoing goods management</p>
              </div>
              <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center glow-purple group-hover:glow-purple-hover transition-all duration-300">
                <Truck className="w-6 h-6 text-white" />
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center justify-between p-4 bg-slate-700/40 backdrop-blur rounded-lg border border-purple-400/20">
                <div>
                  <p className="text-blue-300 text-sm">Pending</p>
                  <p className="text-3xl font-bold text-purple-400">
                    {stats?.deliveries.toDeliver}
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-orange-400/20">
                  <p className="text-blue-300 text-xs mb-1">Waiting</p>
                  <p className="text-2xl font-bold text-orange-400">
                    {stats?.deliveries.waiting}
                  </p>
                </div>
                <div className="p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-red-400/20">
                  <p className="text-blue-300 text-xs mb-1">Late</p>
                  <p className="text-2xl font-bold text-red-400">
                    {stats?.deliveries.late}
                  </p>
                </div>
                <div className="p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-emerald-400/20">
                  <p className="text-blue-300 text-xs mb-1">Completed</p>
                  <p className="text-2xl font-bold text-emerald-400">
                    {stats?.deliveries.doneCount}
                  </p>
                </div>
              </div>

              <Link
                to="/deliveries"
                className="w-full gradient-button text-center py-2"
              >
                View Deliveries
              </Link>
            </div>
          </div>
        </div>

        {/* Additional Info Section */}
        <div className="glass-effect border-orange-400/20 rounded-xl p-6 mb-8 animate-slide-up" style={{ animationDelay: "0.4s" }}>
          <div className="flex gap-3 items-start">
            <div className="w-8 h-8 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center mt-1 flex-shrink-0 glow-orange">
              <AlertCircle className="w-5 h-5 text-white" />
            </div>
            <div>
              <h3 className="font-bold text-orange-400 mb-2">System Status</h3>
              <ul className="text-sm text-blue-200 space-y-1">
                {stats?.receipts.lateCount! > 0 && (
                  <li>
                    • <strong className="text-orange-300">{stats?.receipts.lateCount} late receipts</strong> - Requires
                    immediate attention
                  </li>
                )}
                {stats?.deliveries.waiting! > 0 && (
                  <li>
                    • <strong className="text-orange-300">{stats?.deliveries.waiting} deliveries waiting</strong> - Stock
                    verification needed
                  </li>
                )}
                {stats?.stock?.outOfStockItems! > 0 && (
                  <li>
                    • <strong className="text-orange-300">{stats?.stock?.outOfStockItems} out of stock items</strong> -
                    Reorder required
                  </li>
                )}
                {stats?.stock?.lowStockItems! > 0 && (
                  <li>
                    • <strong className="text-orange-300">{stats?.stock?.lowStockItems} low stock items</strong> - Monitor
                    inventory levels
                  </li>
                )}
              </ul>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 animate-slide-up" style={{ animationDelay: "0.5s" }}>
          {isStaff && (
            <>
              <Link
                to="/receipts"
                className="group glass-effect-lg hover:border-cyan-400/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center mx-auto mb-3 glow-cyan group-hover:glow-cyan-hover transition-all duration-300">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <p className="font-bold text-cyan-400">Process Receipts</p>
                <p className="text-sm text-blue-300 mt-1">Handle incoming goods</p>
              </Link>
              <Link
                to="/deliveries"
                className="group glass-effect-lg hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center mx-auto mb-3 glow-purple group-hover:glow-purple-hover transition-all duration-300">
                  <Truck className="w-6 h-6 text-white" />
                </div>
                <p className="font-bold text-purple-400">Process Deliveries</p>
                <p className="text-sm text-blue-300 mt-1">Handle outgoing goods</p>
              </Link>
              <Link
                to="/stock-adjustment"
                className="group glass-effect-lg hover:border-emerald-400/60 hover:shadow-lg hover:shadow-emerald-500/20 transition-all duration-300 rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-emerald-400 to-emerald-600 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-lg shadow-emerald-500/50 group-hover:shadow-emerald-500/70 transition-all duration-300">
                  <AlertCircle className="w-6 h-6 text-white" />
                </div>
                <p className="font-bold text-emerald-400">Stock Adjustments</p>
                <p className="text-sm text-blue-300 mt-1">Report discrepancies</p>
              </Link>
            </>
          )}

          {isManager && (
            <>
              <Link
                to="/stock"
                className="group glass-effect-lg hover:border-cyan-400/60 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-cyan-400 to-blue-500 rounded-lg flex items-center justify-center mx-auto mb-3 glow-cyan group-hover:glow-cyan-hover transition-all duration-300">
                  <Package className="w-6 h-6 text-white" />
                </div>
                <p className="font-bold text-cyan-400">Stock Management</p>
                <p className="text-sm text-blue-300 mt-1">Monitor all warehouses</p>
              </Link>
              <Link
                to="/move-history"
                className="group glass-effect-lg hover:border-purple-400/60 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-purple-400 to-blue-500 rounded-lg flex items-center justify-center mx-auto mb-3 glow-purple group-hover:glow-purple-hover transition-all duration-300">
                  <TrendingUp className="w-6 h-6 text-white" />
                </div>
                <p className="font-bold text-purple-400">Movement History</p>
                <p className="text-sm text-blue-300 mt-1">View all transactions</p>
              </Link>
              <Link
                to="/settings"
                className="group glass-effect-lg hover:border-orange-400/60 hover:shadow-lg hover:shadow-orange-500/20 transition-all duration-300 rounded-xl p-6 text-center"
              >
                <div className="w-12 h-12 bg-gradient-to-br from-orange-400 to-orange-600 rounded-lg flex items-center justify-center mx-auto mb-3 shadow-lg shadow-orange-500/50 group-hover:shadow-orange-500/70 transition-all duration-300">
                  <Settings className="w-6 h-6 text-white" />
                </div>
                <p className="font-bold text-orange-400">System Settings</p>
                <p className="text-sm text-blue-300 mt-1">Configure warehouse</p>
              </Link>
            </>
          )}
        </div>
      </div>
    </Layout>
  );
}
