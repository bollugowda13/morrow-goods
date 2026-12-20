import { useRef, useState } from "react";
import { Pencil, Trash2, ShoppingBag } from "lucide-react";
import useApi from "../hooks/useApi";
import { apiRequest, imageUrl, formatPrice } from "../api";

const emptyForm = {
  name: "",
  description: "",
  category: "",
  price: "",
  stock: "",
  image: ""
};

export default function AdminProducts() {
  const [page, setPage] = useState(1);

  const { data, loading, error, reload } = useApi(
    `/products?page=${page}&limit=8`
  );

  const [form, setForm] = useState({ ...emptyForm });
  const [editingId, setEditingId] = useState(null);
  const [file, setFile] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [formError, setFormError] = useState("");

  const fileInput = useRef(null);

  function handleChange(event) {
    setForm({
      ...form,
      [event.target.name]: event.target.value
    });
  }

  function resetForm() {
    setForm({ ...emptyForm });
    setEditingId(null);
    setFile(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }
  }

  function editProduct(product) {
    setEditingId(product._id);

    setForm({
      name: product.name,
      description: product.description,
      category: product.category,
      price: product.price,
      stock: product.stock,
      image: product.image
    });

    setFile(null);

    if (fileInput.current) {
      fileInput.current.value = "";
    }

    setFormError("");
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setFormError("");

    try {
      let image = form.image;

      if (file) {
        if (file.size > 1024 * 1024) {
          throw new Error("Image must be smaller than 1 MB");
        }

        const imageData = new FormData();
        imageData.append("image", file);

        const uploaded = await apiRequest("/images", {
          method: "POST",
          body: imageData
        });

        image = uploaded.image;
      }

      await apiRequest(
        editingId ? `/products/${editingId}` : "/products",
        {
          method: editingId ? "PUT" : "POST",
          body: JSON.stringify({
            ...form,
            price: Number(form.price),
            stock: Number(form.stock),
            image
          })
        }
      );

      setMessage(
        editingId ? "Product updated successfully" : "Product added successfully"
      );

      resetForm();
      reload();

    } catch (err) {
      setFormError(err.message);
    } finally {
      setSaving(false);
    }
  }

  async function deleteProduct(id) {
    if (!window.confirm("Delete this product?")) return;

    setFormError("");

    try {
      await apiRequest(`/products/${id}`, {
        method: "DELETE"
      });

      setMessage("Product deleted successfully");

      if (editingId === id) resetForm();

      if (page > 1 && data?.products.length === 1) {
        setPage(p => p - 1);
      } else {
        reload();
      }

    } catch (err) {
      setFormError(err.message);
    }
  }

  return (
    <>
      <h2>Manage products</h2>

      <form className="checkout-form" onSubmit={handleSubmit}>
        <h3>{editingId ? "Edit product" : "Add new product"}</h3>

        {message && <p className="notice">{message}</p>}
        {formError && <p className="error">{formError}</p>}

        <label>
          Product name
          <input
            name="name"
            value={form.name}
            onChange={handleChange}
            maxLength={120}
            required
          />
        </label>

        <label>
          Description
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={1500}
            required
          />
        </label>

        <label>
          Category
          <input
            name="category"
            value={form.category}
            onChange={handleChange}
            required
          />
        </label>

        <div className="form-columns">
          <label>
            Price (INR)
            <input
              type="number"
              name="price"
              min="0.01"
              step="0.01"
              value={form.price}
              onChange={handleChange}
              required
            />
          </label>

          <label>
            Stock quantity
            <input
              type="number"
              name="stock"
              min="0"
              step="1"
              value={form.stock}
              onChange={handleChange}
              required
            />
          </label>
        </div>

        <label>
          Product image (max. 1 MB)
          <input
            ref={fileInput}
            type="file"
            accept="image/png,image/jpeg,image/webp"
            onChange={e => setFile(e.target.files[0] || null)}
          />
        </label>

        {form.image && (
          <img
            className="form-preview"
            src={imageUrl(form.image)}
            alt="Current product"
          />
        )}

        <button className="primary-button" disabled={saving}>
          {saving ? "Saving..." : editingId ? "Update product" : "Add product"}
        </button>

        {editingId && (
          <button
            type="button"
            className="secondary-button"
            onClick={resetForm}
          >
            Cancel editing
          </button>
        )}
      </form>

      <div className="admin-panel">
        <h3>Product inventory</h3>

        {loading && <p>Loading products...</p>}
        {error && <p className="error">{error}</p>}

        {data?.products.map(product => (
          <div className="inventory-row" key={product._id}>
            <div className="inventory-image">
              {product.image ? (
                <img
                  src={imageUrl(product.image)}
                  alt={product.name}
                />
              ) : (
                <ShoppingBag size={25} />
              )}
            </div>

            <div className="inventory-info">
              <strong>{product.name}</strong>
              <p>{product.category} · {formatPrice(product.price)}</p>
              <small>Stock: {product.stock}</small>
            </div>

            <button
              className="secondary-button"
              onClick={() => editProduct(product)}
              disabled={saving}
            >
              <Pencil size={16} /> Edit
            </button>

            <button
              className="delete-button"
              onClick={() => deleteProduct(product._id)}
              disabled={saving}
            >
              <Trash2 size={16} /> Delete
            </button>
          </div>
        ))}

        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </button>

          <span>Page {page}</span>

          <button
            disabled={page >= (data?.totalPages || 1)}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </>
  );
}