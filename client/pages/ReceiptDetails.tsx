import { useState, useEffect } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import Layout from "@/components/Layout";
import { ChevronLeft, Plus, Trash2, Check, Edit2, Printer } from "lucide-react";
import { toast } from "sonner";

interface ReceiptItem {
  _id?: string;
  productId: string;
  quantity: number;
  productName?: string;
}

interface Receipt {
  _id: string;
  reference: string;
  fromWarehouse: string;
  toWarehouse: string;
  toLocation: string;
  contact: string;
  scheduleDate: Date;
  responsible: string;
  status: "Draft" | "Ready" | "Done";
  items: ReceiptItem[];
  createdAt?: Date;
  updatedAt?: Date;
}

export default function ReceiptDetails() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [receipt, setReceipt] = useState<Receipt | null>(null);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(false);
  const [formData, setFormData] = useState<Partial<Receipt>>({});
  const [newItem, setNewItem] = useState({ productId: "", quantity: 0 });

  useEffect(() => {
    if (id) {
      fetchReceipt();
    }
  }, [id]);

  const fetchReceipt = async () => {
    try {
      const response = await fetch(`/api/receipts/${id}`);
      if (response.ok) {
        const data = await response.json();
        setReceipt(data);
        setFormData(data);
      } else {
        toast.error("Failed to load receipt");
      }
    } catch (error) {
      toast.error("Error loading receipt");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  const handleStatusChange = async (newStatus: "Ready" | "Done") => {
    if (!receipt) return;

    try {
      const response = await fetch(`/api/receipts/${receipt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updated = await response.json();
        setReceipt(updated);
        toast.success(`Receipt status changed to ${newStatus}`);
      } else {
        toast.error("Failed to update receipt status");
      }
    } catch (error) {
      toast.error("Error updating receipt");
      console.error(error);
    }
  };

  const handleAddItem = () => {
    if (!newItem.productId || newItem.quantity <= 0) {
      toast.error("Please fill in all item fields");
      return;
    }

    const items = [...(formData.items || [])];
    items.push({
      _id: Date.now().toString(),
      productId: newItem.productId,
      quantity: newItem.quantity,
    });
    setFormData({ ...formData, items });
    setNewItem({ productId: "", quantity: 0 });
    toast.success("Item added");
  };

  const handleRemoveItem = (itemId: string | undefined) => {
    if (!itemId) return;
    const items = (formData.items || []).filter((i) => i._id !== itemId);
    setFormData({ ...formData, items });
    toast.success("Item removed");
  };

  const handleSave = async () => {
    if (!receipt) return;

    try {
      const response = await fetch(`/api/receipts/${receipt._id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (response.ok) {
        const updated = await response.json();
        setReceipt(updated);
        setEditing(false);
        toast.success("Receipt updated successfully");
      } else {
        toast.error("Failed to update receipt");
      }
    } catch (error) {
      toast.error("Error saving receipt");
      console.error(error);
    }
  };

  if (loading) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-blue-300">Loading...</div>
        </div>
      </Layout>
    );
  }

  if (!receipt) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-96">
          <div className="text-center">
            <p className="text-blue-300 mb-4">Receipt not found</p>
            <Link to="/receipts" className="text-cyan-400 hover:text-cyan-300 transition-colors">
              Back to Receipts
            </Link>
          </div>
        </div>
      </Layout>
    );
  }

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

  const canTransition = (currentStatus: string) => {
    if (currentStatus === "Draft") return true;
    if (currentStatus === "Ready") return true;
    return false;
  };

  const getNextStatus = (currentStatus: string) => {
    if (currentStatus === "Draft") return "Ready";
    if (currentStatus === "Ready") return "Done";
    return null;
  };

  const handlePrint = () => {
    const printWindow = window.open("", "", "height=800,width=1000");
    if (!printWindow) {
      toast.error("Failed to open print window");
      return;
    }

    const totalQuantity = (formData.items || []).reduce(
      (sum, item) => sum + (item.quantity || 0),
      0
    );

    const html = `
      <!DOCTYPE html>
      <html lang="en">
      <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Receipt - ${receipt.reference}</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            margin: 0;
            padding: 20px;
            background-color: #f5f5f5;
          }
          .container {
            max-width: 800px;
            margin: 0 auto;
            background-color: white;
            padding: 40px;
            border-radius: 8px;
            box-shadow: 0 2px 4px rgba(0,0,0,0.1);
          }
          .header {
            text-align: center;
            margin-bottom: 40px;
            border-bottom: 2px solid #06b6d4;
            padding-bottom: 20px;
          }
          .header h1 {
            color: #06b6d4;
            margin: 0;
            font-size: 28px;
          }
          .header p {
            color: #666;
            margin: 5px 0;
          }
          .receipt-number {
            font-size: 18px;
            font-weight: bold;
            color: #06b6d4;
            margin-top: 10px;
          }
          .section {
            margin-bottom: 30px;
          }
          .section-title {
            color: #06b6d4;
            font-size: 14px;
            font-weight: bold;
            text-transform: uppercase;
            border-bottom: 1px solid #ddd;
            padding-bottom: 8px;
            margin-bottom: 12px;
          }
          .info-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #f0f0f0;
          }
          .info-label {
            color: #666;
            font-size: 12px;
          }
          .info-value {
            font-weight: bold;
            color: #333;
          }
          table {
            width: 100%;
            border-collapse: collapse;
            margin: 20px 0;
          }
          th {
            background-color: #06b6d4;
            color: white;
            padding: 12px;
            text-align: left;
            font-size: 12px;
            font-weight: bold;
          }
          td {
            padding: 10px 12px;
            border-bottom: 1px solid #f0f0f0;
            font-size: 13px;
          }
          tr:last-child td {
            border-bottom: none;
          }
          .summary {
            background-color: #f9f9f9;
            padding: 20px;
            border-radius: 4px;
            margin-top: 20px;
          }
          .summary-row {
            display: flex;
            justify-content: space-between;
            padding: 8px 0;
            border-bottom: 1px solid #ddd;
          }
          .summary-row:last-child {
            border-bottom: none;
          }
          .summary-label {
            font-size: 13px;
            color: #666;
          }
          .summary-value {
            font-weight: bold;
            color: #06b6d4;
            font-size: 14px;
          }
          .footer {
            text-align: center;
            margin-top: 40px;
            padding-top: 20px;
            border-top: 1px solid #ddd;
            color: #999;
            font-size: 11px;
          }
          .status-badge {
            display: inline-block;
            padding: 4px 12px;
            border-radius: 20px;
            font-size: 12px;
            font-weight: bold;
          }
          .status-draft {
            background-color: #64748b;
            color: #fff;
          }
          .status-ready {
            background-color: #10b981;
            color: white;
          }
          .status-done {
            background-color: #06b6d4;
            color: white;
          }
          @media print {
            body {
              background-color: white;
            }
            .container {
              box-shadow: none;
              padding: 0;
            }
          }
        </style>
      </head>
      <body>
        <div class="container">
          <div class="header">
            <h1>📥 RECEIPT</h1>
            <div class="receipt-number">Reference: ${receipt.reference}</div>
            <span class="status-badge status-${receipt.status.toLowerCase()}">
              ${receipt.status}
            </span>
          </div>

          <div class="section">
            <div class="section-title">Receipt Details</div>
            <div class="info-row">
              <span class="info-label">FROM WAREHOUSE</span>
              <span class="info-value">${receipt.fromWarehouse}</span>
            </div>
            <div class="info-row">
              <span class="info-label">TO LOCATION</span>
              <span class="info-value">${receipt.toLocation}</span>
            </div>
            <div class="info-row">
              <span class="info-label">SUPPLIER/CONTACT</span>
              <span class="info-value">${receipt.contact}</span>
            </div>
            <div class="info-row">
              <span class="info-label">RESPONSIBLE PERSON</span>
              <span class="info-value">${receipt.responsible}</span>
            </div>
            <div class="info-row">
              <span class="info-label">SCHEDULE DATE</span>
              <span class="info-value">
                ${new Date(receipt.scheduleDate).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                })}
              </span>
            </div>
            <div class="info-row">
              <span class="info-label">CREATED DATE</span>
              <span class="info-value">
                ${receipt.createdAt ? new Date(receipt.createdAt).toLocaleDateString("en-US", {
                  year: "numeric",
                  month: "long",
                  day: "numeric",
                }) : "N/A"}
              </span>
            </div>
          </div>

          <div class="section">
            <div class="section-title">Items Received</div>
            <table>
              <thead>
                <tr>
                  <th>Product ID</th>
                  <th>Quantity</th>
                </tr>
              </thead>
              <tbody>
                ${
                  (formData.items || []).length > 0
                    ? (formData.items || [])
                        .map(
                          (item) => `
                    <tr>
                      <td>${item.productId}</td>
                      <td>${item.quantity}</td>
                    </tr>
                  `
                        )
                        .join("")
                    : '<tr><td colspan="2" style="text-align: center; color: #999;">No items</td></tr>'
                }
              </tbody>
            </table>
          </div>

          <div class="summary">
            <div class="summary-row">
              <span class="summary-label">Total Items</span>
              <span class="summary-value">${(formData.items || []).length}</span>
            </div>
            <div class="summary-row">
              <span class="summary-label">Total Quantity</span>
              <span class="summary-value">${totalQuantity}</span>
            </div>
          </div>

          <div class="footer">
            <p>Generated on ${new Date().toLocaleString()}</p>
            <p>StockMaster - Inventory Management System</p>
          </div>
        </div>
      </body>
      </html>
    `;

    printWindow.document.write(html);
    printWindow.document.close();
    printWindow.print();
  };

  return (
    <Layout>
      <div className="max-w-4xl animate-fade-in">
        {/* Header */}
        <div className="flex items-center gap-4 mb-8 animate-slide-up">
          <button
            onClick={() => navigate("/receipts")}
            className="p-2 hover:bg-slate-700/40 rounded-lg transition-colors text-cyan-400 hover:text-cyan-300"
          >
            <ChevronLeft className="w-6 h-6" />
          </button>
          <div>
            <h1 className="text-3xl font-bold gradient-text">{receipt.reference}</h1>
            <p className="text-blue-300 text-sm">Receipt Details</p>
          </div>
        </div>

        {/* Status and Actions */}
        <div className="glass-effect-lg p-6 mb-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <span className={`px-4 py-2 rounded-full text-sm font-bold ${getStatusColor(receipt.status)}`}>
                {receipt.status}
              </span>
              <div>
                <p className="text-sm text-blue-300">Status</p>
                <p className="text-sm font-medium text-cyan-400">
                  {receipt.status === "Draft" && "Ready to be reviewed"}
                  {receipt.status === "Ready" && "Waiting for delivery"}
                  {receipt.status === "Done" && "Completed"}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 flex-wrap">
              <button
                onClick={handlePrint}
                className="flex items-center gap-2 gradient-button px-4 py-2 text-sm"
                title="Print Receipt"
              >
                <Printer className="w-5 h-5" />
                Print
              </button>
              {canTransition(receipt.status) && (
                <button
                  onClick={() => {
                    const nextStatus = getNextStatus(receipt.status);
                    if (nextStatus) {
                      handleStatusChange(nextStatus as "Ready" | "Done");
                    }
                  }}
                  className="flex items-center gap-2 bg-gradient-to-r from-emerald-500 to-cyan-600 hover:from-emerald-400 hover:to-cyan-500 text-white font-bold px-6 py-2 rounded-lg transition-all duration-300 shadow-lg shadow-emerald-500/50 text-sm"
                >
                  <Check className="w-5 h-5" />
                  Move to {getNextStatus(receipt.status)}
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Receipt Information */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6 animate-slide-up" style={{ animationDelay: "0.2s" }}>
          {/* Left Column */}
          <div className="glass-effect-lg p-6">
            <h2 className="text-xl font-bold text-cyan-400 mb-6">Receipt Information</h2>

            {!editing ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-blue-300">From Warehouse</p>
                  <p className="font-medium text-blue-100">{receipt.fromWarehouse}</p>
                </div>
                <div>
                  <p className="text-sm text-blue-300">To Location</p>
                  <p className="font-medium text-blue-100">{receipt.toLocation}</p>
                </div>
                <div>
                  <p className="text-sm text-blue-300">Contact</p>
                  <p className="font-medium text-blue-100">{receipt.contact}</p>
                </div>
                <div>
                  <p className="text-sm text-blue-300">Schedule Date</p>
                  <p className="font-medium text-blue-100">
                    {new Date(receipt.scheduleDate).toLocaleDateString()}
                  </p>
                </div>
                <div>
                  <p className="text-sm text-blue-300">Responsible</p>
                  <p className="font-medium text-blue-100">{receipt.responsible}</p>
                </div>
                {receipt.status === "Draft" && (
                  <button
                    onClick={() => setEditing(true)}
                    className="w-full flex items-center justify-center gap-2 gradient-button px-4 py-2 rounded-lg mt-6 text-sm"
                  >
                    <Edit2 className="w-4 h-4" />
                    Edit Receipt
                  </button>
                )}
              </div>
            ) : (
              <div className="space-y-4">
                <div>
                  <label className="text-sm text-blue-300">From Warehouse</label>
                  <input
                    type="text"
                    value={formData.fromWarehouse || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, fromWarehouse: e.target.value })
                    }
                    className="w-full bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg px-3 py-2 mt-1 text-blue-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-300">To Location</label>
                  <input
                    type="text"
                    value={formData.toLocation || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, toLocation: e.target.value })
                    }
                    className="w-full bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg px-3 py-2 mt-1 text-blue-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-300">Contact</label>
                  <input
                    type="text"
                    value={formData.contact || ""}
                    onChange={(e) =>
                      setFormData({ ...formData, contact: e.target.value })
                    }
                    className="w-full bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg px-3 py-2 mt-1 text-blue-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                </div>
                <div>
                  <label className="text-sm text-blue-300">Schedule Date</label>
                  <input
                    type="date"
                    value={formData.scheduleDate
                      ? new Date(formData.scheduleDate).toISOString().split("T")[0]
                      : ""}
                    onChange={(e) =>
                      setFormData({ ...formData, scheduleDate: new Date(e.target.value) })
                    }
                    className="w-full bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg px-3 py-2 mt-1 text-blue-100 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                </div>
                <div className="flex gap-2 mt-6">
                  <button
                    onClick={handleSave}
                    className="flex-1 gradient-button px-4 py-2 rounded-lg text-sm"
                  >
                    Save
                  </button>
                  <button
                    onClick={() => setEditing(false)}
                    className="flex-1 bg-slate-700/60 text-blue-300 hover:text-blue-100 border border-blue-400/30 font-bold px-4 py-2 rounded-lg transition-colors text-sm"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* Right Column - Summary */}
          <div className="glass-effect-lg p-6">
            <h2 className="text-xl font-bold text-cyan-400 mb-6">Summary</h2>
            <div className="space-y-4">
              <div className="flex items-center justify-between p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-cyan-400/20">
                <span className="text-sm text-blue-300">Reference</span>
                <span className="font-bold text-cyan-400">{receipt.reference}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-cyan-400/20">
                <span className="text-sm text-blue-300">Total Items</span>
                <span className="font-bold text-cyan-400">{(formData.items || []).length}</span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-cyan-400/20">
                <span className="text-sm text-blue-300">Total Quantity</span>
                <span className="font-bold text-cyan-400">
                  {(formData.items || []).reduce((sum, item) => sum + (item.quantity || 0), 0)}
                </span>
              </div>
              <div className="flex items-center justify-between p-3 bg-slate-700/40 backdrop-blur rounded-lg border border-cyan-400/20">
                <span className="text-sm text-blue-300">Created</span>
                <span className="font-bold text-blue-100">
                  {receipt.createdAt ? new Date(receipt.createdAt).toLocaleDateString() : "N/A"}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Items Section */}
        <div className="glass-effect-lg p-6 animate-slide-up" style={{ animationDelay: "0.3s" }}>
          <h2 className="text-xl font-bold text-cyan-400 mb-6">Items</h2>

          {/* Items Table */}
          {(formData.items && formData.items.length > 0) ? (
            <div className="overflow-x-auto mb-6">
              <table className="w-full">
                <thead className="bg-gradient-to-r from-cyan-500/20 to-blue-500/20 border-b border-cyan-400/30">
                  <tr>
                    <th className="px-4 py-3 text-left text-sm font-bold text-cyan-400">Product ID</th>
                    <th className="px-4 py-3 text-left text-sm font-bold text-cyan-400">Quantity</th>
                    <th className="px-4 py-3 text-center text-sm font-bold text-cyan-400">Action</th>
                  </tr>
                </thead>
                <tbody>
                  {formData.items.map((item) => (
                    <tr key={item._id} className="border-t border-blue-400/10 hover:bg-slate-700/40 transition-colors duration-200">
                      <td className="px-4 py-3 text-blue-200">{item.productId}</td>
                      <td className="px-4 py-3 font-medium text-blue-200">{item.quantity}</td>
                      <td className="px-4 py-3 text-center">
                        {editing && (
                          <button
                            onClick={() => handleRemoveItem(item._id)}
                            className="text-red-400 hover:text-red-300 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-8 text-blue-300 mb-6">No items added yet</div>
          )}

          {/* Add Item Form */}
          {editing && (
            <div className="glass-effect p-6 mt-6">
              <h3 className="font-bold text-cyan-400 mb-4">Add New Item</h3>
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="flex-1">
                  <label className="text-sm text-blue-300">Product ID</label>
                  <input
                    type="text"
                    placeholder="e.g., PROD-001"
                    value={newItem.productId}
                    onChange={(e) =>
                      setNewItem({ ...newItem, productId: e.target.value })
                    }
                    className="w-full bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg px-3 py-2 mt-1 text-blue-100 placeholder-blue-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                </div>
                <div className="flex-1">
                  <label className="text-sm text-blue-300">Quantity</label>
                  <input
                    type="number"
                    placeholder="0"
                    value={newItem.quantity}
                    onChange={(e) =>
                      setNewItem({ ...newItem, quantity: parseInt(e.target.value) || 0 })
                    }
                    className="w-full bg-slate-700/40 backdrop-blur border border-cyan-400/30 rounded-lg px-3 py-2 mt-1 text-blue-100 placeholder-blue-400/50 focus:outline-none focus:ring-2 focus:ring-cyan-400/50"
                  />
                </div>
                <div className="flex items-end">
                  <button
                    onClick={handleAddItem}
                    className="flex items-center gap-2 gradient-button px-6 py-2 rounded-lg text-sm"
                  >
                    <Plus className="w-4 h-4" />
                    Add Item
                  </button>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </Layout>
  );
}
