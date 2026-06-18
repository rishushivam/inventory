import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { warehouseApi } from "../api/warehouseApi";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FormError from "../components/FormError";
import LoadingState from "../components/LoadingState";
import SubmitButton from "../components/SubmitButton";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const emptyForm = { name: "", code: "", location: "" };

export default function Warehouses() {
  const [warehouses, setWarehouses] = useState([]);
  const [editing, setEditing] = useState(null);
  const [confirmItem, setConfirmItem] = useState(null);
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

  const loadWarehouses = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await warehouseApi.list();
      setWarehouses(response.data);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadWarehouses();
  }, []);

  const onSubmit = async (values) => {
    setError("");
    const payload = { ...values, code: values.code.toUpperCase(), location: values.location || null };
    try {
      if (editing) {
        await warehouseApi.update(editing.id, payload);
        toast.success("Warehouse updated.");
      } else {
        await warehouseApi.create(payload);
        toast.success("Warehouse created.");
      }
      setEditing(null);
      reset(emptyForm);
      await loadWarehouses();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  };

  const startEdit = (warehouse) => {
    setEditing(warehouse);
    reset({
      name: warehouse.name,
      code: warehouse.code,
      location: warehouse.location || "",
    });
  };

  const deleteWarehouse = async () => {
    if (!confirmItem) return;
    setDeleting(true);
    setError("");
    try {
      await warehouseApi.remove(confirmItem.id);
      toast.success("Warehouse deleted.");
      setConfirmItem(null);
      await loadWarehouses();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  const cancelEdit = () => {
    setEditing(null);
    reset(emptyForm);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Warehouses</h1>
        <p className="page-subtitle">Manage storage locations.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <form className="panel p-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-950">{editing ? "Edit Warehouse" : "Add Warehouse"}</h2>
            {editing ? (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>
                <X size={16} />
                Cancel
              </button>
            ) : null}
          </div>
          <div className="space-y-4">
            <div>
              <label className="field-label" htmlFor="warehouse-name">Name</label>
              <input
                id="warehouse-name"
                className="field-input"
                {...register("name", {
                  required: "Warehouse name is required.",
                  minLength: { value: 2, message: "Name must be at least 2 characters." },
                  maxLength: { value: 150, message: "Name must be 150 characters or less." },
                })}
              />
              <FormError message={errors.name?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="warehouse-code">Code</label>
              <input
                id="warehouse-code"
                className="field-input uppercase"
                {...register("code", {
                  required: "Warehouse code is required.",
                  minLength: { value: 2, message: "Code must be at least 2 characters." },
                  maxLength: { value: 50, message: "Code must be 50 characters or less." },
                })}
              />
              <FormError message={errors.code?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="warehouse-location">Location</label>
              <input id="warehouse-location" className="field-input" {...register("location", { maxLength: { value: 255, message: "Location must be 255 characters or less." } })} />
              <FormError message={errors.location?.message} />
            </div>
            <SubmitButton loading={isSubmitting} icon={Plus} className="w-full">
              {editing ? "Update" : "Create"}
            </SubmitButton>
          </div>
        </form>

        <div className="space-y-3">
          {error ? <ErrorState message={error} onRetry={loadWarehouses} /> : null}
          {loading ? (
            <LoadingState label="Loading warehouses..." />
          ) : warehouses.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Code</th>
                    <th>Location</th>
                    <th className="w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {warehouses.map((warehouse) => (
                    <tr key={warehouse.id}>
                      <td className="font-medium text-stone-950">{warehouse.name}</td>
                      <td>{warehouse.code}</td>
                      <td>{warehouse.location || "-"}</td>
                      <td>
                        <div className="flex gap-2">
                          <button type="button" className="btn-secondary" onClick={() => startEdit(warehouse)}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="btn-danger" onClick={() => setConfirmItem(warehouse)}>
                            <Trash2 size={15} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <EmptyState title="No warehouses found" message="Create a warehouse before adding products." />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title="Delete warehouse"
        message={confirmItem ? `Delete ${confirmItem.name}? This is blocked if products reference it.` : ""}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setConfirmItem(null)}
        onConfirm={deleteWarehouse}
      />
    </div>
  );
}
