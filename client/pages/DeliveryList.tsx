import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Eye, Grid3x3, List } from "lucide-react";
import { Link } from "react-router-dom";

interface Delivery {
  _id: string;
  reference: string;
  from: string;
  to: string;
  contact: string;
  scheduleDate: string;
  status: "Draft" | "Waiting" | "Ready" | "Done";
}

export default function DeliveryList() {
  const [deliveries, setDeliveries] = useState<Delivery[]>([]);
  const [filteredDeliveries, setFilteredDeliveries] = useState<Delivery[]>([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDeliveries();
  }, []);

  useEffect(() => {
    const filtered = deliveries.filter(
      (delivery) =>
        delivery.reference.toLowerCase().includes(search.toLowerCase()) ||
        delivery.contact.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredDeliveries(filtered);
  }, [search, deliveries]);

  const fetchDeliveries = async () => {
    try {
      const response = await fetch("/api/deliveries");
      if (response.ok) {
        const data = await response.json();
        setDeliveries(data);
      }
    } catch (error) {
      console.error("Error fetching deliveries:", error);
      setDeliveries([
        {
          _id: "1",
          reference: "WH/OUT/0001",
          from: "WH/StockA1",
          to: "vendor",
          contact: "acme interior",
          scheduleDate: "2025-01-15",
          status: "Ready",
        },
        {
          _id: "2",
          reference: "WH/OUT/0002",
          from: "WH/StockA1",
          to: "vendor",
          contact: "acme interior",
          scheduleDate: "2025-01-16",
          status: "Waiting",
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Draft":
        return "bg-slate-700/60 text-blue-300 border border-blue-400/30";
      case "Waiting":
        return "bg-orange-500/20 text-orange-400 border border-orange-400/50";
      case "Ready":
        return "bg-emerald-500/20 text-emerald-400 border border-emerald-400/50";
      case "Done":
        return "bg-cyan-500/20 text-cyan-400 border border-cyan-400/50";
      default:
        return "bg-slate-700/60 text-blue-300 border border-blue-400/30";
    }
  };

  return (
    <Layout>
      <div className="max-w-7xl animate-fade-in">
        <div className="flex items-center justify-between mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold gradient-text">Deliveries</h1>
          <Link
            to="/deliveries/new"
            className="flex items-center gap-2 gradient-button px-4 py-2"
          >
            <Plus className="w-5 h-5" />
            New Delivery
          </Link>
        </div>

        {/* Search and View Toggle */}
        <div className="flex gap-4 mb-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-cyan-400" />
            <input
              type="text"
              placeholder="Search by reference or contact..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full pl-10 pr-4 py-2 bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg focus:outline-none focus:ring-2 focus:ring-cyan-400/50 text-blue-100 placeholder-blue-400/50 transition-all duration-300"
            />
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setViewMode("list")}
              className={`p-2 rounded-lg transition-all duration-300 ${
                viewMode === "list"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50"
                  : "glass-effect hover:border-cyan-400/60"
              }`}
            >
              <List className="w-5 h-5" />
            </button>
            <button
              onClick={() => setViewMode("kanban")}
              className={`p-2 rounded-lg transition-all duration-300 ${
                viewMode === "kanban"
                  ? "bg-gradient-to-r from-cyan-500 to-blue-600 text-white shadow-lg shadow-cyan-500/50"
                  : "glass-effect hover:border-cyan-400/60"
              }`}
            >
              <Grid3x3 className="w-5 h-5" />
            </button>
          </div>
        </div>

        {loading ? (
          <div className="text-center py-12 text-blue-300">Loading...</div>
        ) : viewMode === "list" ? (
          /* List View */
          <div className="glass-effect-lg overflow-hidden animate-slide-up" style={{ animationDelay: "0.2s" }}>
            <table className="w-full">
              <thead className="bg-gradient-to-r from-purple-500/20 to-blue-500/20 border-b border-purple-400/30">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">Reference</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">From</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">To</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">Schedule Date</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-purple-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredDeliveries.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-blue-300">
                      No deliveries found
                    </td>
                  </tr>
                ) : (
                  filteredDeliveries.map((delivery) => (
                    <tr
                      key={delivery._id}
                      className="border-t border-blue-400/10 hover:bg-slate-700/40 transition-colors duration-200"
                    >
                      <td className="px-6 py-4 font-bold text-cyan-400">{delivery.reference}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{delivery.from}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{delivery.to}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{delivery.contact}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{delivery.scheduleDate}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(delivery.status)}`}>
                          {delivery.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to={`/deliveries/${delivery._id}`}
                          className="text-purple-400 hover:text-purple-300 font-medium flex items-center gap-1 transition-colors"
                        >
                          <Eye className="w-4 h-4" />
                          View
                        </Link>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        ) : (
          /* Kanban View */
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            {["Draft", "Waiting", "Ready", "Done"].map((status) => (
              <div key={status} className="glass-effect-lg p-4 group hover:border-purple-400/60 transition-all duration-300">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-bold text-purple-400 text-sm">{status}</h3>
                  <span className="bg-slate-700/60 text-blue-300 text-xs font-bold px-2 py-1 rounded border border-blue-400/30">
                    {filteredDeliveries.filter((d) => d.status === status).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {filteredDeliveries
                    .filter((d) => d.status === status)
                    .map((delivery) => (
                      <Link
                        key={delivery._id}
                        to={`/deliveries/${delivery._id}`}
                        className="block glass-effect hover:border-purple-400/60 rounded-lg p-4 hover:shadow-lg hover:shadow-purple-500/20 transition-all duration-300 transform hover:scale-105"
                      >
                        <p className="font-bold text-purple-400 text-sm">{delivery.reference}</p>
                        <p className="text-xs text-blue-300 mt-2">{delivery.contact}</p>
                        <p className="text-xs text-blue-400">{delivery.scheduleDate}</p>
                      </Link>
                    ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
}
