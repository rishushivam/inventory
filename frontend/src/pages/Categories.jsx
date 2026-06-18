import { Pencil, Plus, Trash2, X } from "lucide-react";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

import { categoryApi } from "../api/categoryApi";
import ConfirmDialog from "../components/ConfirmDialog";
import EmptyState from "../components/EmptyState";
import ErrorState from "../components/ErrorState";
import FormError from "../components/FormError";
import LoadingState from "../components/LoadingState";
import SubmitButton from "../components/SubmitButton";
import { useToast } from "../context/ToastContext";
import { getErrorMessage } from "../utils/getErrorMessage";

const emptyForm = { name: "", description: "" };

export default function Categories() {
  const [categories, setCategories] = useState([]);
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

  const loadCategories = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await categoryApi.list();
      setCategories(response.data);
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const onSubmit = async (values) => {
    setError("");
    try {
      if (editing) {
        await categoryApi.update(editing.id, values);
        toast.success("Category updated.");
      } else {
        await categoryApi.create(values);
        toast.success("Category created.");
      }
      setEditing(null);
      reset(emptyForm);
      await loadCategories();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    }
  };

  const startEdit = (category) => {
    setEditing(category);
    reset({ name: category.name, description: category.description || "" });
  };

  const cancelEdit = () => {
    setEditing(null);
    reset(emptyForm);
  };

  const deleteCategory = async () => {
    if (!confirmItem) return;
    setDeleting(true);
    setError("");
    try {
      await categoryApi.remove(confirmItem.id);
      toast.success("Category deleted.");
      setConfirmItem(null);
      await loadCategories();
    } catch (err) {
      const message = getErrorMessage(err);
      setError(message);
      toast.error(message);
    } finally {
      setDeleting(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="page-title">Categories</h1>
        <p className="page-subtitle">Manage product groupings.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
        <form className="panel p-5" onSubmit={handleSubmit(onSubmit)}>
          <div className="mb-4 flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-stone-950">{editing ? "Edit Category" : "Add Category"}</h2>
            {editing ? (
              <button type="button" className="btn-secondary" onClick={cancelEdit}>
                <X size={16} />
                Cancel
              </button>
            ) : null}
          </div>
          <div className="space-y-4">
            <div>
              <label className="field-label" htmlFor="category-name">Name</label>
              <input
                id="category-name"
                className="field-input"
                {...register("name", {
                  required: "Category name is required.",
                  minLength: { value: 2, message: "Name must be at least 2 characters." },
                  maxLength: { value: 100, message: "Name must be 100 characters or less." },
                })}
              />
              <FormError message={errors.name?.message} />
            </div>
            <div>
              <label className="field-label" htmlFor="category-description">Description</label>
              <textarea
                id="category-description"
                rows="4"
                className="field-input"
                {...register("description", {
                  maxLength: { value: 500, message: "Description must be 500 characters or less." },
                })}
              />
              <FormError message={errors.description?.message} />
            </div>
            <SubmitButton loading={isSubmitting} icon={Plus} className="w-full">
              {editing ? "Update" : "Create"}
            </SubmitButton>
          </div>
        </form>

        <div className="space-y-3">
          {error ? <ErrorState message={error} onRetry={loadCategories} /> : null}
          {loading ? (
            <LoadingState label="Loading categories..." />
          ) : categories.length ? (
            <div className="table-wrap">
              <table className="data-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Description</th>
                    <th className="w-36">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-stone-100">
                  {categories.map((category) => (
                    <tr key={category.id}>
                      <td className="font-medium text-stone-950">{category.name}</td>
                      <td>{category.description || "-"}</td>
                      <td>
                        <div className="flex gap-2">
                          <button type="button" className="btn-secondary" onClick={() => startEdit(category)}>
                            <Pencil size={15} />
                          </button>
                          <button type="button" className="btn-danger" onClick={() => setConfirmItem(category)}>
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
            <EmptyState title="No categories found" message="Create a category to start organizing products." />
          )}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(confirmItem)}
        title="Delete category"
        message={confirmItem ? `Delete ${confirmItem.name}? This is blocked if products reference it.` : ""}
        confirmLabel="Delete"
        loading={deleting}
        onCancel={() => setConfirmItem(null)}
        onConfirm={deleteCategory}
      />
    </div>
  );
}
