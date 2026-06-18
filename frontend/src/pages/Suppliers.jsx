import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { supplierApi } from "../api/supplierApi";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FormError from "../components/FormError";
import LoadingState from "../components/LoadingState";
import SubmitButton from "../components/SubmitButton";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const emptyForm = {
  name: "",
  contact_person: "",
  email: "",
  phone: "",
  address: "",
};

export default function Suppliers() {
  const [suppliers, setSuppliers] = useState([]);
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

  const loadSuppliers = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await supplierApi.list();
      setSuppliers(response.data);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSuppliers();
  }, []);

  const normalize = (values) => ({
    ...values,
    email: values.email || null,
    contact_person: values.contact_person || null,
    phone: values.phone || null,
    address: values.address || null,
  });

  const onSubmit = async (values) => {
    setError("");
    try {
      if (editing) {
        await supplierApi.update(editing.id, normalize(values));
        toast.success("Supplier updated.");
      } else {
        await supplierApi.create(normalize(values));
        toast.success("Supplier created.");
      }
      setEditing(null);
      reset(emptyForm);
      await loadSuppliers();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  };

  const startEdit = (supplier) => {
    setEditing(supplier);
    reset({
      name: supplier.name,
      contact_person: supplier.contact_person || "",
      email: supplier.email || "",
      phone: supplier.phone || "",
      address: supplier.address || "",
    });
  };

  const deleteSupplier = async () => {
    if (!confirmItem) return;
    setDeleting(true);
    setError("");
    try {
      await supplierApi.remove(confirmItem.id);
      toast.success("Supplier deleted.");
      setConfirmItem(null);
      await loadSuppliers();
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
        <h1 className="page-title">Suppliers</h1>
        <p className="page-subtitle">Manage inventory vendors.</p>
      </div>

      <div className="grid gap-6 xl:grid-cols-[380px_minmax(0,1fr)]">
        <form className="panel p-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-950">{editing ? "Edit Supplier" : "Add Supplier"}</h2>
            {editing ? (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>
                <X size={16} />
                Cancel
              </button>
            ) : null}
          </div>
          <div className="space-y-4">
            <div>
              <label className="field-label" htmlFor="supplier-name">Name</label>
              <input
                id="supplier-name"
                className="field-input"
                {...register("name", {
                  required: "Supplier name is required.",
                  minLength: { value: 2, message: "Name must be at least 2 characters." },
                  maxLength: { value: 150, message: "Name must be 150 characters or less." },
                })}
              />
              <FormError message={errors.name?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="supplier-contact">Contact Person</label>
              <input id="supplier-contact" className="field-input" {...register("contact_person", { maxLength: { value: 150, message: "Contact person must be 150 characters or less." } })} />
              <FormError message={errors.contact_person?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="supplier-email">Email</label>
              <input
                id="supplier-email"
                type="email"
                className="field-input"
                {...register("email", {
                  pattern: { value: /^[^\s@]+@[^\s@]+\.[^\s@]+$/, message: "Enter a valid email address." },
                })}
              />
              <FormError message={errors.email?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="supplier-phone">Phone</label>
              <input id="supplier-phone" className="field-input" {...register("phone", { maxLength: { value: 50, message: "Phone must be 50 characters or less." } })} />
              <FormError message={errors.phone?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="supplier-address">Address</label>
              <textarea id="supplier-address" rows="3" className="field-input" {...register("address", { maxLength: { value: 500, message: "Address must be 500 characters or less." } })} />
              <FormError message={errors.address?.message} />
            </div>
            <SubmitButton loading={isSubmitting} icon={Plus} className="w-full">
              {editing ? "Update" : "Create"}
            </SubmitButton>
          </div>
        </form>

        <div className="space-y-3">
          {error ? <ErrorState message={error} onRetry={loadSuppliers} /> : null}
          {loading ? (
            <LoadingState label="Loading suppliers..." />
          ) : suppliers.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Contact</th>
                    <th>Email</th>
                    <th>Phone</th>
                    <th className="w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {suppliers.map((supplier) => (
                    <tr key={supplier.id}>
                      <td className="font-medium text-stone-950">{supplier.name}</td>
                      <td>{supplier.contact_person || "-"}</td>
                      <td>{supplier.email || "-"}</td>
                      <td>{supplier.phone || "-"}</td>
                      <td>
                        <div className="flex gap-2">
                          <button type="button" className="btn-secondary" onClick={() => startEdit(supplier)}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="btn-danger" onClick={() => setConfirmItem(supplier)}>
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
            <EmptyState title="No suppliers found" message="Create a supplier before adding products." />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title="Delete supplier"
        message={confirmItem ? `Delete ${confirmItem.name}? This is blocked if products reference it.` : ""}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setConfirmItem(null)}
        onConfirm={deleteSupplier}
      />
    </div>
  );
}
