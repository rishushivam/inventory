import { ArrowUpCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { productApi } from "../api/productApi";
import { stockApi } from "../api/stockApi";
import ErrorState from "../components/ErrorState";
import FormError from "../components/FormError";
import SubmitButton from "../components/SubmitButton";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const emptyForm = { product_id: "", quantity: "", note: "" };

export default function StockOut() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const toast = useToast();
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({ defaultValues: emptyForm });

  const loadProducts = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await productApi.list();
      setProducts(response.data);
    } catch (err) {
      const message = getErrorMessage(err, "Unable to load products.");
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const onSubmit = async (values) => {
    setError("");
    try {
      await stockApi.stockOut({
        product_id: Number(values.product_id),
        quantity: Number(values.quantity),
        note: values.note || null,
      });
      toast.success("Stock out recorded.");
      reset(emptyForm);
      await loadProducts();
    } catch (err) {
      const message = getErrorMessage(err, "Stock out failed.");
      setError(message);
      toast.error(message);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Stock Out</h1>
        <p className="page-subtitle">Decrease available product quantity.</p>
      </div>

      <form className="panel max-w-2xl p-5" onSubmit={handleSubmit(onSubmit)}>
        {error ? <div className="mb-4"><ErrorState message={error} onRetry={loadProducts} /></div> : null}
        <div className="space-y-4">
          <div>
            <label className="field-label" htmlFor="stock-out-product">Product</label>
            <select id="stock-out-product" className="field-input" disabled={loading} {...register("product_id", { required: "Product is required." })}>
              <option value="">{loading ? "Loading products..." : "Select product"}</option>
              {products.map((product) => (
                <option key={product.id} value={product.id}>
                  {product.sku} - {product.name} ({product.quantity} available)
                </option>
              ))}
            </select>
            <FormError message={errors.product_id?.message} />
          </div>
          <div>
            <label className="field-label" htmlFor="stock-out-quantity">Quantity</label>
            <input
              id="stock-out-quantity"
              type="number"
              min="1"
              className="field-input"
              {...register("quantity", {
                required: "Quantity is required.",
                min: { value: 1, message: "Quantity must be greater than 0." },
              })}
            />
            <FormError message={errors.quantity?.message} />
          </div>
          <div>
            <label className="field-label" htmlFor="stock-out-note">Note</label>
            <textarea id="stock-out-note" rows="3" className="field-input" {...register("note", { maxLength: { value: 500, message: "Note must be 500 characters or less." } })} />
            <FormError message={errors.note?.message} />
          </div>
          <SubmitButton loading={isSubmitting} icon={ArrowUpCircle} disabled={loading}>
            Record Stock Out
          </SubmitButton>
        </div>
      </form>
    </div>
  );
}
