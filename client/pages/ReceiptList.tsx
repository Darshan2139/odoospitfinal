import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Plus, Search, Eye, Grid3x3, List } from "lucide-react";
import { Link } from "react-router-dom";

interface Receipt {
  _id: string;
  reference: string;
  from: string;
  to: string;
  contact: string;
  scheduleDate: string;
  status: "Draft" | "Ready" | "Done";
}

export default function ReceiptList() {
  const [receipts, setReceipts] = useState<Receipt[]>([]);
  const [filteredReceipts, setFilteredReceipts] = useState<Receipt[]>([]);
  const [search, setSearch] = useState("");
  const [viewMode, setViewMode] = useState<"list" | "kanban">("list");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchReceipts();
  }, []);

  useEffect(() => {
    const filtered = receipts.filter(
      (receipt) =>
        receipt.reference.toLowerCase().includes(search.toLowerCase()) ||
        receipt.contact.toLowerCase().includes(search.toLowerCase())
    );
    setFilteredReceipts(filtered);
  }, [search, receipts]);

  const fetchReceipts = async () => {
    try {
      const response = await fetch("/api/receipts");
      if (response.ok) {
        const data = await response.json();
        setReceipts(data);
      }
    } catch (error) {
      console.error("Error fetching receipts:", error);
      setReceipts([
        {
          _id: "1",
          reference: "WH/IN/0001",
          from: "vendor",
          to: "WH/StockA1",
          contact: "acme interior",
          scheduleDate: "2025-01-15",
          status: "Ready",
        },
        {
          _id: "2",
          reference: "WH/IN/0002",
          from: "vendor",
          to: "WH/StockA1",
          contact: "acme interior",
          scheduleDate: "2025-01-16",
          status: "Draft",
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
          <h1 className="text-3xl font-bold gradient-text">Receipts</h1>
          <Link
            to="/receipts/new"
            className="flex items-center gap-2 gradient-button px-4 py-2"
          >
            <Plus className="w-5 h-5" />
            New Receipt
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
              <thead className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-b border-cyan-400/30">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">Reference</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">From</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">To</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">Contact</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">Schedule Date</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">Status</th>
                  <th className="px-6 py-4 text-left text-sm font-bold text-cyan-400">Action</th>
                </tr>
              </thead>
              <tbody>
                {filteredReceipts.length === 0 ? (
                  <tr>
                    <td colSpan={7} className="px-6 py-8 text-center text-blue-300">
                      No receipts found
                    </td>
                  </tr>
                ) : (
                  filteredReceipts.map((receipt) => (
                    <tr
                      key={receipt._id}
                      className="border-t border-blue-400/10 hover:bg-slate-700/40 transition-colors duration-200"
                    >
                      <td className="px-6 py-4 font-bold text-cyan-400">{receipt.reference}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{receipt.from}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{receipt.to}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{receipt.contact}</td>
                      <td className="px-6 py-4 text-sm text-blue-200">{receipt.scheduleDate}</td>
                      <td className="px-6 py-4">
                        <span className={`px-3 py-1 rounded-full text-xs font-bold ${getStatusColor(receipt.status)}`}>
                          {receipt.status}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <Link
                          to={`/receipts/${receipt._id}`}
                          className="text-cyan-400 hover:text-cyan-300 font-medium flex items-center gap-1 transition-colors"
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
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
            {["Draft", "Ready", "Done"].map((status) => (
              <div key={status} className="glass-effect-lg p-4 group hover:border-cyan-400/60 transition-all duration-300">
                <div className="flex items-center gap-2 mb-4">
                  <h3 className="font-bold text-cyan-400">{status}</h3>
                  <span className="bg-slate-700/60 text-blue-300 text-xs font-bold px-2 py-1 rounded border border-blue-400/30">
                    {filteredReceipts.filter((r) => r.status === status).length}
                  </span>
                </div>
                <div className="space-y-3">
                  {filteredReceipts
                    .filter((r) => r.status === status)
                    .map((receipt) => (
                      <Link
                        key={receipt._id}
                        to={`/receipts/${receipt._id}`}
                        className="block glass-effect hover:border-cyan-400/60 rounded-lg p-4 hover:shadow-lg hover:shadow-cyan-500/20 transition-all duration-300 transform hover:scale-105"
                      >
                        <p className="font-bold text-cyan-400 text-sm">{receipt.reference}</p>
                        <p className="text-xs text-blue-300 mt-2">{receipt.contact}</p>
                        <p className="text-xs text-blue-400">{receipt.scheduleDate}</p>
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
