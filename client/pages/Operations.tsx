import { useState, useEffect } from "react";
import Layout from "@/components/Layout";
import { Calendar, Truck, Package, ChevronLeft, ChevronRight } from "lucide-react";
import { toast } from "sonner";

interface ScheduledOperation {
  _id: string;
  reference: string;
  type: "receipt" | "delivery";
  scheduleDate: Date;
  contact: string;
  status: string;
  itemCount: number;
}

export default function Operations() {
  const [currentDate, setCurrentDate] = useState(new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const [operations, setOperations] = useState<ScheduledOperation[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedDate, setSelectedDate] = useState<string | null>(null);

  useEffect(() => {
    fetchOperations();
  }, []);

  const fetchOperations = async () => {
    try {
      const [receiptsRes, deliveriesRes] = await Promise.all([
        fetch("/api/receipts"),
        fetch("/api/deliveries"),
      ]);

      let allOperations: ScheduledOperation[] = [];

      if (receiptsRes.ok) {
        const receipts = await receiptsRes.json();
        allOperations.push(
          ...receipts.map((r: any) => ({
            _id: r._id,
            reference: r.reference,
            type: "receipt" as const,
            scheduleDate: new Date(r.scheduleDate),
            contact: r.contact,
            status: r.status,
            itemCount: r.items?.length || 0,
          }))
        );
      }

      if (deliveriesRes.ok) {
        const deliveries = await deliveriesRes.json();
        allOperations.push(
          ...deliveries.map((d: any) => ({
            _id: d._id,
            reference: d.reference,
            type: "delivery" as const,
            scheduleDate: new Date(d.scheduleDate),
            contact: d.contact,
            status: d.status,
            itemCount: d.items?.length || 0,
          }))
        );
      }

      setOperations(allOperations);
    } catch (error) {
      console.error("Error fetching operations:", error);
      // Mock data for development
      const today = new Date();
      setOperations([
        {
          _id: "1",
          reference: "WH/IN/0001",
          type: "receipt",
          scheduleDate: today,
          contact: "Supplier A",
          status: "Ready",
          itemCount: 5,
        },
        {
          _id: "2",
          reference: "WH/OUT/0001",
          type: "delivery",
          scheduleDate: new Date(today.getTime() + 2 * 24 * 60 * 60 * 1000),
          contact: "Customer B",
          status: "Draft",
          itemCount: 3,
        },
        {
          _id: "3",
          reference: "WH/IN/0002",
          type: "receipt",
          scheduleDate: new Date(today.getTime() + 5 * 24 * 60 * 60 * 1000),
          contact: "Supplier C",
          status: "Draft",
          itemCount: 8,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const getDaysInMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  };

  const getFirstDayOfMonth = (date: Date) => {
    return new Date(date.getFullYear(), date.getMonth(), 1).getDay();
  };

  const getOperationsForDate = (date: Date) => {
    return operations.filter(
      (op) =>
        new Date(op.scheduleDate).toLocaleDateString() === date.toLocaleDateString()
    );
  };

  const prevMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() - 1, 1));
  };

  const nextMonth = () => {
    setCurrentDate(new Date(currentDate.getFullYear(), currentDate.getMonth() + 1, 1));
  };

  const getDayColor = (day: number) => {
    const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
    const opsCount = getOperationsForDate(date).length;
    if (opsCount > 0) return "bg-blue-50";
    return "bg-white";
  };

  const getStatusBadgeColor = (type: string, status: string) => {
    if (type === "receipt") {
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
    } else {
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

  const daysInMonth = getDaysInMonth(currentDate);
  const firstDay = getFirstDayOfMonth(currentDate);
  const monthName = currentDate.toLocaleDateString("en-US", {
    month: "long",
    year: "numeric",
  });

  const days = Array.from({ length: daysInMonth }, (_, i) => i + 1);
  const emptyDays = Array.from({ length: firstDay }, (_, i) => i);

  return (
    <Layout>
      <div className="max-w-7xl animate-fade-in">
        {/* Header */}
        <div className="mb-8 animate-slide-up">
          <h1 className="text-3xl font-bold gradient-text mb-2">Scheduled Operations</h1>
          <p className="text-blue-300">
            View all receipts and deliveries scheduled across your warehouses
          </p>
        </div>

        {/* Calendar */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Calendar Section */}
          <div className="lg:col-span-2">
            <div className="glass-effect-lg p-6 animate-slide-up" style={{ animationDelay: "0.1s" }}>
              {/* Calendar Header */}
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-2xl font-bold gradient-text">{monthName}</h2>
                <div className="flex gap-2">
                  <button
                    onClick={prevMonth}
                    className="p-2 hover:bg-slate-700/40 rounded-lg transition-colors text-cyan-400 hover:text-cyan-300"
                  >
                    <ChevronLeft className="w-5 h-5" />
                  </button>
                  <button
                    onClick={nextMonth}
                    className="p-2 hover:bg-slate-700/40 rounded-lg transition-colors text-cyan-400 hover:text-cyan-300"
                  >
                    <ChevronRight className="w-5 h-5" />
                  </button>
                </div>
              </div>

              {/* Weekdays */}
              <div className="grid grid-cols-7 gap-2 mb-4">
                {["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"].map((day) => (
                  <div
                    key={day}
                    className="text-center font-bold text-sm text-cyan-400 py-2"
                  >
                    {day}
                  </div>
                ))}
              </div>

{/* Calendar Days */}
              <div className="grid grid-cols-7 gap-2">
                {emptyDays.map((i) => (
                  <div key={`empty-${i}`} className="bg-slate-700/20 backdrop-blur rounded-lg p-2 min-h-[100px] border border-blue-400/10" />
                ))}
                {days.map((day) => {
                  const date = new Date(currentDate.getFullYear(), currentDate.getMonth(), day);
                  const dayOperations = getOperationsForDate(date);

                  return (
                    <div
                      key={day}
                      onClick={() => {
                        setSelectedDate(
                          dayOperations.length > 0
                            ? date.toISOString().split("T")[0]
                            : null
                        );
                      }}
                      className={`rounded-lg p-2 min-h-[100px] border-2 cursor-pointer transition-all hover:border-cyan-400/60 ${
                        dayOperations.length > 0
                          ? "bg-slate-700/40 backdrop-blur border-cyan-400/30 hover:bg-slate-700/60"
                          : "bg-slate-700/20 backdrop-blur border-blue-400/10"
                      } ${
                        selectedDate === date.toISOString().split("T")[0]
                          ? "border-cyan-400 bg-slate-700/60"
                          : ""
                      }`}
                    >
                      <div className="font-bold text-sm mb-1 text-cyan-400">{day}</div>
                      <div className="space-y-1">
                        {dayOperations.slice(0, 2).map((op) => (
                          <div
                            key={op._id}
                            className="text-xs px-1 py-0.5 rounded bg-opacity-50 truncate"
                            title={op.reference}
                          >
                            {op.type === "receipt" ? "📥" : "📦"} {op.reference}
                          </div>
                        ))}
                        {dayOperations.length > 2 && (
                          <div className="text-xs text-muted-foreground px-1">
                            +{dayOperations.length - 2} more
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Sidebar - Today's Operations */}
          <div className="lg:col-span-1">
            <div className="glass-effect-lg p-6 sticky top-20 animate-slide-up" style={{ animationDelay: "0.2s" }}>
              <h3 className="text-lg font-bold text-cyan-400 mb-4 flex items-center gap-2">
                <Calendar className="w-5 h-5" />
                Upcoming Operations
              </h3>

              {operations.length === 0 ? (
                <p className="text-blue-300 text-sm">No operations scheduled</p>
              ) : (
                <div className="space-y-3 max-h-96 overflow-y-auto">
                  {operations
                    .sort(
                      (a, b) =>
                        new Date(a.scheduleDate).getTime() -
                        new Date(b.scheduleDate).getTime()
                    )
                    .slice(0, 10)
                    .map((op) => (
                      <div
                        key={op._id}
                        className="p-3 glass-effect hover:border-cyan-400/60 transition-all duration-300"
                      >
                        <div className="flex items-start gap-2">
                          {op.type === "receipt" ? (
                            <Package className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
                          ) : (
                            <Truck className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
                          )}
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-sm text-cyan-400 truncate">
                              {op.reference}
                            </p>
                            <p className="text-xs text-blue-300 truncate">
                              {op.contact}
                            </p>
                            <p className="text-xs text-blue-400 mt-1">
                              {new Date(op.scheduleDate).toLocaleDateString()}
                            </p>
                          </div>
                        </div>
                        <div className="mt-2 flex items-center justify-between">
                          <span className="text-xs text-blue-300">
                            {op.itemCount} items
                          </span>
                          <span
                            className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusBadgeColor(
                              op.type,
                              op.status
                            )}`}
                          >
                            {op.status}
                          </span>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          </div>
        </div>

{/* Selected Date Details */}
        {selectedDate && (
          <div className="mt-6 glass-effect-lg p-6 animate-slide-up">
            <h3 className="text-xl font-bold text-cyan-400 mb-4">
              Operations on {new Date(selectedDate).toLocaleDateString("en-US", {
                weekday: "long",
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {getOperationsForDate(new Date(selectedDate)).length === 0 ? (
                <p className="text-blue-300 col-span-full">
                  No operations scheduled for this date
                </p>
              ) : (
                getOperationsForDate(new Date(selectedDate)).map((op) => (
                  <div
                    key={op._id}
                    className="p-4 glass-effect hover:border-cyan-400/60 transition-all duration-300"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <p className="font-bold text-cyan-400">{op.reference}</p>
                        <p className="text-sm text-blue-300">{op.contact}</p>
                      </div>
                      {op.type === "receipt" ? (
                        <Package className="w-5 h-5 text-emerald-400" />
                      ) : (
                        <Truck className="w-5 h-5 text-cyan-400" />
                      )}
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-blue-300">{op.itemCount} items</span>
                      <span
                        className={`px-3 py-1 rounded-full font-medium text-xs ${getStatusBadgeColor(
                          op.type,
                          op.status
                        )}`}
                      >
                        {op.status}
                      </span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
}
