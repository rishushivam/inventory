import { AlertTriangle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";

import { stockApi } from "../api/stockApi";
import { supplierApi } from "../api/supplierApi";
import { warehouseApi } from "../api/warehouseApi";
import Badge from "../components/Badge";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import LoadingState from "../components/LoadingState";
import { getErrorMessage } from "../utils/getErrorMessage";
import { getStockStatus } from "../utils/stockStatus";

export default function LowStock() {
  const [products, setProducts] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const supplierById = useMemo(() => Object.fromEntries(suppliers.map((supplier) => [supplier.id, supplier.name])), [suppliers]);
  const warehouseById = useMemo(() => Object.fromEntries(warehouses.map((warehouse) => [warehouse.id, warehouse])), [warehouses]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [lowStockResponse, supplierResponse, warehouseResponse] = await Promise.all([
        stockApi.lowStock(),
        supplierApi.list(),
        warehouseApi.list(),
      ]);
      setProducts(lowStockResponse.data);
      setSuppliers(supplierResponse.data);
      setWarehouses(warehouseResponse.data);
    } catch (err) {
      setError(getErrorMessage(err, "Unable to load low-stock products."));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="rounded-lg bg-amber-50 p-2 text-amber-700">
            <AlertTriangle size={22} />
          </div>
          <div>
            <h1 className="page-title">Low Stock</h1>
            <p className="page-subtitle">Products at or below reorder level.</p>
          </div>
        </div>
        <button type="button" className="btn-secondary" onClick={loadData} disabled={loading}>
          Refresh
        </button>
      </div>

      {error ? <ErrorState message={error} onRetry={loadData} /> : null}

      {loading ? (
        <LoadingState label="Loading low-stock products..." />
      ) : products.length ? (
        <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th>SKU</th>
              <th>Product</th>
              <th>Warehouse</th>
              <th>Quantity</th>
              <th>Reorder Level</th>
              <th>Supplier</th>
              <th>Status</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-stone-100">
            {products.map((product) => {
                const status = getStockStatus(product);
                const warehouse = warehouseById[product.warehouse_id];
                return (
                  <tr key={product.id}>
                    <td className="font-medium text-stone-950">{product.sku}</td>
                    <td>{product.name}</td>
                    <td>{warehouse ? `${warehouse.code} - ${warehouse.name}` : "-"}</td>
                    <td>{product.quantity}</td>
                    <td>{product.reorder_level}</td>
                    <td>{supplierById[product.supplier_id] || "-"}</td>
                    <td><Badge tone={status.tone}>{status.label}</Badge></td>
                  </tr>
                );
              })}
          </tbody>
        </table>
        </div>
      ) : (
        <EmptyState title="No low-stock products" message="Everything is above reorder level." />
      )}
    </div>
  );
}
