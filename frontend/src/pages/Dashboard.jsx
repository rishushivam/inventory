import {
  AlertTriangle,
  Building2,
  Package,
  ReceiptText,
  Tags,
  Truck,
  WalletCards,
} from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";

import { dashboardApi } from "../api/dashboardApi";
import { productApi } from "../api/productApi";
import { stockApi } from "../api/stockApi";
import Badge from "../components/Badge";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import StatCard from "../components/StatCard";
import { formatCurrency } from "../utils/formatCurrency";
import { formatDate } from "../utils/formatDate";
import { getErrorMessage } from "../utils/getErrorMessage";
import { getStockStatus } from "../utils/stockStatus";

export default function Dashboard() {
  const [summary, setSummary] = useState(null);
  const [transactions, setTransactions] = useState([]);
  const [lowStock, setLowStock] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const productById = useMemo(() => Object.fromEntries(products.map((product) => [product.id, product])), [products]);

  const loadDashboard = async () => {
    setLoading(true);
    setError("");
    try {
      const [summaryResponse, transactionsResponse, lowStockResponse, productsResponse] = await Promise.all([
        dashboardApi.getSummary(),
        stockApi.transactions(),
        stockApi.lowStock(),
        productApi.list(),
      ]);
      setSummary(summaryResponse.data);
      setTransactions(transactionsResponse.data);
      setLowStock(lowStockResponse.data);
      setProducts(productsResponse.data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load dashboard."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboard();
  }, []);

  if (loading) {
    return <LoadingState label="Loading dashboard..." />;
  }

  if (error) {
    return <ErrorState message={error} onRetry={loadDashboard} />;
  }

  const recentTransactions = [...transactions]
    .sort((a, b) => new Date(b.created_at) - new Date(a.created_at))
    .slice(0, 6);
  const lowStockPreview = lowStock.slice(0, 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">Inventory snapshot and recent movement.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadDashboard} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard title="Total Products" value={summary?.total_products ?? 0} icon={Package} tone="teal" />
        <StatCard title="Total Categories" value={summary?.total_categories ?? 0} icon={Tags} tone="stone" />
        <StatCard title="Total Suppliers" value={summary?.total_suppliers ?? 0} icon={Truck} tone="stone" />
        <StatCard title="Total Warehouses" value={summary?.total_warehouses ?? 0} icon={Building2} tone="stone" />
        <StatCard title="Low Stock Products" value={summary?.low_stock_products ?? 0} icon={AlertTriangle} tone="amber" />
        <StatCard title="Total Stock Value" value={formatCurrency(summary?.total_stock_value)} icon={WalletCards} tone="teal" />
      </div>

      <div className="grid gap-6 xl:grid-cols-2">
        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <ReceiptText size={18} className="text-teal-700" />
              <h2 className="font-semibold text-stone-950">Recent Transactions</h2>
            </div>
            <Link className="text-sm font-semibold text-teal-700 hover:text-teal-800" to="/transactions">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Product</th>
                  <th>Type</th>
                  <th>Qty</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {recentTransactions.length ? (
                  recentTransactions.map((transaction) => {
                    const product = productById[transaction.product_id];
                    return (
                      <tr key={transaction.id}>
                        <td>{formatDate(transaction.created_at)}</td>
                        <td className="font-medium text-stone-950">{product?.name || `Product #${transaction.product_id}`}</td>
                        <td>
                          <Badge tone={transaction.transaction_type === "STOCK_IN" ? "green" : "blue"}>
                            {transaction.transaction_type}
                          </Badge>
                        </td>
                        <td>{transaction.quantity}</td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan="4">No transactions yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>

        <section className="panel overflow-hidden">
          <div className="flex items-center justify-between border-b border-stone-200 px-5 py-4">
            <div className="flex items-center gap-2">
              <AlertTriangle size={18} className="text-amber-700" />
              <h2 className="font-semibold text-stone-950">Low Stock Preview</h2>
            </div>
            <Link className="text-sm font-semibold text-teal-700 hover:text-teal-800" to="/low-stock">
              View all
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="data-table">
              <thead>
                <tr>
                  <th>SKU</th>
                  <th>Product</th>
                  <th>Qty</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-stone-100">
                {lowStockPreview.length ? (
                  lowStockPreview.map((product) => {
                    const status = getStockStatus(product);
                    return (
                      <tr key={product.id}>
                        <td className="font-medium text-stone-950">{product.sku}</td>
                        <td>{product.name}</td>
                        <td>{product.quantity}</td>
                        <td><Badge tone={status.tone}>{status.label}</Badge></td>
                      </tr>
                    );
                  })
                ) : (
                  <tr><td colSpan="4">No low-stock products.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
