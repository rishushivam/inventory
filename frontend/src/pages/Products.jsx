import { Pencil, Plus, Search, SlidersHorizontal, Trash2, X } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { useForm } from "react-hook-form";

import { categoryApi } from "../api/categoryApi";
import { productApi } from "../api/productApi";
import { supplierApi } from "../api/supplierApi";
import { warehouseApi } from "../api/warehouseApi";
import Badge from "../components/Badge";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FormError from "../components/FormError";
import LoadingState from "../components/LoadingState";
import Pagination from "../components/Pagination";
import SortButton from "../components/SortButton";
import SubmitButton from "../components/SubmitButton";
import { useToast } from "../context/ToastContext";
import { formatCurrency } from "../utils/formatCurrency";
import { getErrorMessage } from "../utils/getErrorMessage";
import { nextSort, sortData } from "../utils/sortData";
import { getStockStatus } from "../utils/stockStatus";

const emptyForm = {
  sku: "",
  name: "",
  description: "",
  category_id: "",
  supplier_id: "",
  warehouse_id: "",
  unit_price: "",
  quantity: "",
  reorder_level: "",
};

const emptyFilters = {
  category_id: "ALL",
  supplier_id: "ALL",
  warehouse_id: "ALL",
  status: "ALL",
};

const pageSize = 8;

export default function Products() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  const [warehouses, setWarehouses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [confirmItem, setConfirmItem] = useState(null);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState(emptyFilters);
  const [sortConfig, setSortConfig] = useState({ key: "sku", direction: "asc" });
  const [page, setPage] = useState(1);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState("");
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: emptyForm });

  const categoryById = useMemo(() => Object.fromEntries(categories.map((item) => [item.id, item.name])), [categories]);
  const supplierById = useMemo(() => Object.fromEntries(suppliers.map((item) => [item.id, item.name])), [suppliers]);
  const warehouseById = useMemo(() => Object.fromEntries(warehouses.map((item) => [item.id, item.code])), [warehouses]);

  const filteredProducts = useMemo(() => {
    const term = search.trim().toLowerCase();
    return products.filter((product) => {
      const status = getStockStatus(product).value;
      const matchesSearch = !term || product.sku.toLowerCase().includes(term) || product.name.toLowerCase().includes(term);
      const matchesCategory = filters.category_id === "ALL" || String(product.category_id) === filters.category_id;
      const matchesSupplier = filters.supplier_id === "ALL" || String(product.supplier_id) === filters.supplier_id;
      const matchesWarehouse = filters.warehouse_id === "ALL" || String(product.warehouse_id) === filters.warehouse_id;
      const matchesStatus = filters.status === "ALL" || status === filters.status;
      return matchesSearch && matchesCategory && matchesSupplier && matchesWarehouse && matchesStatus;
    });
  }, [filters, products, search]);

  const sortedProducts = useMemo(() => {
    return sortData(filteredProducts, sortConfig, {
      category: (product) => categoryById[product.category_id] || "",
      supplier: (product) => supplierById[product.supplier_id] || "",
      warehouse: (product) => warehouseById[product.warehouse_id] || "",
      status: (product) => getStockStatus(product).label,
    });
  }, [categoryById, filteredProducts, sortConfig, supplierById, warehouseById]);

  const paginatedProducts = useMemo(() => {
    const start = (page - 1) * pageSize;
    return sortedProducts.slice(start, start + pageSize);
  }, [page, sortedProducts]);

  useEffect(() => {
    setPage(1);
  }, [filters, search, sortConfig]);

  const loadData = async () => {
    setLoading(true);
    setError("");
    try {
      const [productResponse, categoryResponse, supplierResponse, warehouseResponse] = await Promise.all([
        productApi.list(),
        categoryApi.list(),
        supplierApi.list(),
        warehouseApi.list(),
      ]);
      setProducts(productResponse.data);
      setCategories(categoryResponse.data);
      setSuppliers(supplierResponse.data);
      setWarehouses(warehouseResponse.data);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  const normalize = (values) => ({
    sku: values.sku.trim(),
    name: values.name.trim(),
    description: values.description || null,
    category_id: Number(values.category_id),
    supplier_id: Number(values.supplier_id),
    warehouse_id: Number(values.warehouse_id),
    unit_price: String(values.unit_price),
    quantity: Number(values.quantity),
    reorder_level: Number(values.reorder_level),
  });

  const onSubmit = async (values) => {
    setError("");
    try {
      if (editing) {
        await productApi.update(editing.id, normalize(values));
        toast.success("Product updated.");
      } else {
        await productApi.create(normalize(values));
        toast.success("Product created.");
      }
      setEditing(null);
      reset(emptyForm);
      await loadData();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  };

  const startEdit = (product) => {
    setEditing(product);
    reset({
      sku: product.sku,
      name: product.name,
      description: product.description || "",
      category_id: String(product.category_id),
      supplier_id: String(product.supplier_id),
      warehouse_id: String(product.warehouse_id),
      unit_price: String(product.unit_price),
      quantity: String(product.quantity),
      reorder_level: String(product.reorder_level),
    });
  };

  const cancelEdit = () => {
    setEditing(null);
    reset(emptyForm);
  };

  const deleteProduct = async () => {
    if (!confirmItem) return;
    setDeleting(true);
    setError("");
    try {
      await productApi.remove(confirmItem.id);
      toast.success("Product deleted.");
      setConfirmItem(null);
      await loadData();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const setFilter = (key, value) => {
    setFilters((current) => ({ ...current, [key]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="page-title">Products</h1>
          <p className="page-subtitle">Manage stock items and reorder thresholds.</p>
        </div>
        <button type="button" className="btn-secondary" onClick={loadData} disabled={loading}>
          Refresh
        </button>
      </div>

      <div className="grid gap-6 2xl:grid-cols-[420px_minmax(0,1fr)]">
        <form className="panel p-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-950">{editing ? "Edit Product" : "Add Product"}</h2>
            {editing ? (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>
                <X size={16} />
                Cancel
              </button>
            ) : null}
          </div>
          <div className="grid gap-4 sm:grid-cols-2 2xl:grid-cols-1">
            <div>
              <label className="field-label" htmlFor="product-sku">SKU</label>
              <input
                id="product-sku"
                className="field-input"
                {...register("sku", {
                  required: "SKU is required.",
                  minLength: { value: 2, message: "SKU must be at least 2 characters." },
                  maxLength: { value: 100, message: "SKU must be 100 characters or less." },
                })}
              />
              <FormError message={errors.sku?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-name">Name</label>
              <input
                id="product-name"
                className="field-input"
                {...register("name", {
                  required: "Product name is required.",
                  minLength: { value: 2, message: "Name must be at least 2 characters." },
                  maxLength: { value: 150, message: "Name must be 150 characters or less." },
                })}
              />
              <FormError message={errors.name?.message} />
            </div>
            <div className="sm:col-span-2 2xl:col-span-1">
              <label className="field-label" htmlFor="product-description">Description</label>
              <textarea id="product-description" rows="3" className="field-input" {...register("description", { maxLength: { value: 500, message: "Description must be 500 characters or less." } })} />
              <FormError message={errors.description?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-category">Category</label>
              <select id="product-category" className="field-input" {...register("category_id", { required: "Category is required." })}>
                <option value="">Select category</option>
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>{category.name}</option>
                ))}
              </select>
              <FormError message={errors.category_id?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-supplier">Supplier</label>
              <select id="product-supplier" className="field-input" {...register("supplier_id", { required: "Supplier is required." })}>
                <option value="">Select supplier</option>
                {suppliers.map((supplier) => (
                  <option key={supplier.id} value={supplier.id}>{supplier.name}</option>
                ))}
              </select>
              <FormError message={errors.supplier_id?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-warehouse">Warehouse</label>
              <select id="product-warehouse" className="field-input" {...register("warehouse_id", { required: "Warehouse is required." })}>
                <option value="">Select warehouse</option>
                {warehouses.map((warehouse) => (
                  <option key={warehouse.id} value={warehouse.id}>{warehouse.code} - {warehouse.name}</option>
                ))}
              </select>
              <FormError message={errors.warehouse_id?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-price">Unit Price</label>
              <input
                id="product-price"
                type="number"
                min="0"
                step="0.01"
                className="field-input"
                {...register("unit_price", {
                  required: "Unit price is required.",
                  min: { value: 0, message: "Unit price cannot be negative." },
                })}
              />
              <FormError message={errors.unit_price?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-quantity">Quantity</label>
              <input
                id="product-quantity"
                type="number"
                min="0"
                className="field-input"
                {...register("quantity", {
                  required: "Quantity is required.",
                  min: { value: 0, message: "Quantity cannot be negative." },
                })}
              />
              <FormError message={errors.quantity?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="product-reorder">Reorder Level</label>
              <input
                id="product-reorder"
                type="number"
                min="0"
                className="field-input"
                {...register("reorder_level", {
                  required: "Reorder level is required.",
                  min: { value: 0, message: "Reorder level cannot be negative." },
                })}
              />
              <FormError message={errors.reorder_level?.message} />
            </div>
          </div>
          <SubmitButton loading={isSubmitting} icon={Plus} className="mt-5 w-full">
            {editing ? "Update" : "Create"}
          </SubmitButton>
        </form>

        <div className="space-y-3">
          {error ? <ErrorState message={error} onRetry={loadData} /> : null}
          <div className="panel p-4">
            <div className="mb-3 flex items-center gap-2 text-sm font-semibold text-stone-700">
              <SlidersHorizontal size={16} />
              Filters
            </div>
            <div className="grid gap-3 md:grid-cols-2 xl:grid-cols-5">
              <div className="relative md:col-span-2 xl:col-span-1">
                <Search className="pointer-events-none absolute left-3 top-2.5 text-stone-400" size={18} />
                <input className="field-input pl-10" value={search} onChange={(event) => setSearch(event.target.value)} placeholder="Search SKU/name" />
              </div>
              <select className="field-input" value={filters.category_id} onChange={(event) => setFilter("category_id", event.target.value)}>
                <option value="ALL">All categories</option>
                {categories.map((category) => <option key={category.id} value={category.id}>{category.name}</option>)}
              </select>
              <select className="field-input" value={filters.supplier_id} onChange={(event) => setFilter("supplier_id", event.target.value)}>
                <option value="ALL">All suppliers</option>
                {suppliers.map((supplier) => <option key={supplier.id} value={supplier.id}>{supplier.name}</option>)}
              </select>
              <select className="field-input" value={filters.warehouse_id} onChange={(event) => setFilter("warehouse_id", event.target.value)}>
                <option value="ALL">All warehouses</option>
                {warehouses.map((warehouse) => <option key={warehouse.id} value={warehouse.id}>{warehouse.code} - {warehouse.name}</option>)}
              </select>
              <select className="field-input" value={filters.status} onChange={(event) => setFilter("status", event.target.value)}>
                <option value="ALL">All statuses</option>
                <option value="IN_STOCK">In Stock</option>
                <option value="LOW_STOCK">Low Stock</option>
                <option value="OUT_OF_STOCK">Out of Stock</option>
              </select>
            </div>
          </div>

          {loading ? (
            <LoadingState label="Loading products..." />
          ) : sortedProducts.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th><SortButton label="SKU" sortKey="sku" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Product" sortKey="name" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Category" sortKey="category" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Supplier" sortKey="supplier" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Warehouse" sortKey="warehouse" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Price" sortKey="unit_price" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Qty" sortKey="quantity" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th><SortButton label="Status" sortKey="status" sortConfig={sortConfig} onSort={(key) => setSortConfig(nextSort(sortConfig, key))} /></th>
                    <th className="w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {paginatedProducts.map((product) => {
                    const status = getStockStatus(product);
                    return (
                      <tr key={product.id}>
                        <td className="font-medium text-stone-950">{product.sku}</td>
                        <td>{product.name}</td>
                        <td>{categoryById[product.category_id] || "-"}</td>
                        <td>{supplierById[product.supplier_id] || "-"}</td>
                        <td>{warehouseById[product.warehouse_id] || "-"}</td>
                        <td>{formatCurrency(product.unit_price)}</td>
                        <td>{product.quantity}</td>
                        <td><Badge tone={status.tone}>{status.label}</Badge></td>
                        <td>
                          <div className="flex gap-2">
                            <button type="button" className="btn-secondary" onClick={() => startEdit(product)}>
                              <Pencil size={15} />
                            </button>
                            <button type="button" className="btn-danger" onClick={() => setConfirmItem(product)}>
                              <Trash2 size={15} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              <Pagination page={page} pageSize={pageSize} totalItems={sortedProducts.length} onPageChange={setPage} />
            </div>
          ) : (
            <EmptyState title="No products found" message="Adjust filters or create a new product." />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title="Delete product"
        message={confirmItem ? `Soft delete ${confirmItem.name}? It will be hidden from active inventory.` : ""}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setConfirmItem(null)}
        onConfirm={deleteProduct}
      />
    </div>
  );
}
