import { useEffect, useState } from "react";
import "./ProductsManagement.css";

const API_URL = "http://localhost:5102/api/Products";
const CATEGORY_URL = "http://localhost:5102/api/Categories";
const IMAGE_URL = "http://localhost:5102";

const initialForm = {
  productName: "",
  description: "",
  price: "",
  oldPrice: "",
  stock: "",
  category: "",
  isActive: true,
  images: [],
};

function ProductsManagement() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [categoriesLoading, setCategoriesLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [message, setMessage] = useState("");
  const [imagePreview, setImagePreview] = useState([]);
  const [existingImageCount, setExistingImageCount] = useState(0);
  const [fileInputKey, setFileInputKey] = useState(0);
  const [form, setForm] = useState(initialForm);

  const token = localStorage.getItem("a2z_admin_token");

  const loadProducts = async () => {
    try {
      setLoading(true);
      const response = await fetch(API_URL);
      if (!response.ok) throw new Error("Products load nahi hue.");

      const data = await response.json();
      setProducts(Array.isArray(data) ? data : []);
    } catch (error) {
      setMessage(error.message);
    } finally {
      setLoading(false);
    }
  };

  const loadCategories = async () => {
    try {
      setCategoriesLoading(true);
      const response = await fetch(CATEGORY_URL);

      if (!response.ok) throw new Error("Categories load nahi hui.");

      const data = await response.json();
      setCategories(
        Array.isArray(data) ? data.filter((category) => category.isActive) : [],
      );
    } catch (error) {
      setMessage(error.message);
    } finally {
      setCategoriesLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    loadCategories();
  }, []);

  const handleChange = (e) => {
    const { name, value, type, checked, files } = e.target;

    if (name === "images") {
      const selectedFiles = Array.from(files || []);
      const availableSlots = 5 - existingImageCount;

      if (selectedFiles.length > availableSlots) {
        setMessage(`Is product ke liye sirf ${availableSlots} aur image(s) select kar sakte hain.`);
        e.target.value = "";
        return;
      }

      const invalidFile = selectedFiles.find(
        (file) =>
          !["image/jpeg", "image/png", "image/webp"].includes(file.type) ||
          file.size > 5 * 1024 * 1024,
      );

      if (invalidFile) {
        setMessage("Har image JPG, PNG ya WEBP honi chahiye aur 5 MB se chhoti honi chahiye.");
        e.target.value = "";
        return;
      }

      setMessage("");
      setForm((prev) => ({ ...prev, images: selectedFiles }));

      const existingPreviews = imagePreview.slice(0, existingImageCount);
      const newPreviews = selectedFiles.map((file) => URL.createObjectURL(file));
      setImagePreview([...existingPreviews, ...newPreviews]);
      return;
    }

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const resetForm = () => {
    setForm({ ...initialForm });
    setEditingId(null);
    setImagePreview([]);
    setExistingImageCount(0);
    setFileInputKey((key) => key + 1);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!form.productName.trim() || !form.price || !form.category) {
      setMessage("Product Name, Price aur Category bharna zaroori hai.");
      return;
    }

    const price = Number(form.price);
    const oldPrice = form.oldPrice === "" ? null : Number(form.oldPrice);

    if (price <= 0 || Number(form.stock || 0) < 0) {
      setMessage("Price aur Stock ki value check karein.");
      return;
    }

    if (oldPrice !== null && (oldPrice <= 0 || oldPrice <= price)) {
      setMessage("Old Price, Selling Price se zyada honi chahiye.");
      return;
    }

    const formData = new FormData();
    formData.append("ProductName", form.productName.trim());
    formData.append("Description", form.description);
    formData.append("Price", String(price));

    if (oldPrice !== null) {
      formData.append("OldPrice", String(oldPrice));
    }

    formData.append("Stock", String(form.stock || 0));
    formData.append("Category", form.category);
    formData.append("IsActive", String(form.isActive));

    form.images.forEach((file) => {
      formData.append("images", file);
    });

    try {
      setSaving(true);

      const response = await fetch(
        editingId ? `${API_URL}/${editingId}` : API_URL,
        {
          method: editingId ? "PUT" : "POST",
          headers: token ? { Authorization: `Bearer ${token}` } : {},
          body: formData,
        },
      );

      if (!response.ok) {
        const errorData = await response.json().catch(() => null);
        throw new Error(
          errorData?.message ||
            `Product save nahi hua. Error ${response.status}`,
        );
      }

      setMessage(
        editingId
          ? "Product updated successfully!"
          : "Product added successfully!",
      );

      resetForm();
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
    } finally {
      setSaving(false);
    }
  };

  const handleEdit = (product) => {
    setEditingId(product.productId);

    setForm({
      productName: product.productName || "",
      description: product.description || "",
      price: product.price ?? "",
      oldPrice: product.oldPrice ?? "",
      stock: product.stock ?? "",
      category: product.category || "",
      isActive: product.isActive ?? true,
      images: [],
    });

    const savedImages = Array.isArray(product.images)
      ? product.images.map((item) => item.imageUrl).filter(Boolean)
      : [];
    const imageUrls = savedImages.length
      ? savedImages
      : product.imageUrl
        ? [product.imageUrl]
        : [];

    setExistingImageCount(imageUrls.length);
    setImagePreview(imageUrls.map((url) => `${IMAGE_URL}${url}`));
    setFileInputKey((key) => key + 1);

    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Kya aap is product ko delete karna chahte hain?")) {
      return;
    }

    try {
      const response = await fetch(`${API_URL}/${id}`, {
        method: "DELETE",
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });

      if (!response.ok) throw new Error("Product delete nahi hua.");

      setMessage("Product deleted successfully!");
      await loadProducts();
    } catch (error) {
      setMessage(error.message);
    }
  };

  const totalStock = products.reduce(
    (total, product) => total + Number(product.stock || 0),
    0,
  );

  const activeProducts = products.filter((product) => product.isActive).length;

  return (
    <div className="products-management">
      <div className="pm-heading">
        <div>
          <span className="pm-eyebrow">STORE MANAGEMENT</span>
          <h2>Product Management</h2>
          <p>Manage your products, prices and inventory.</p>
        </div>

        <button className="pm-refresh-top" onClick={loadProducts}>
          <i className="fas fa-sync-alt"></i> Refresh
        </button>
      </div>

      <div className="pm-stats">
        <div className="pm-stat-card">
          <div className="pm-stat-icon">
            <i className="fas fa-box"></i>
          </div>
          <div>
            <span>Total Products</span>
            <h3>{products.length}</h3>
          </div>
        </div>

        <div className="pm-stat-card">
          <div className="pm-stat-icon">
            <i className="fas fa-cubes"></i>
          </div>
          <div>
            <span>Total Stock</span>
            <h3>{totalStock}</h3>
          </div>
        </div>

        <div className="pm-stat-card">
          <div className="pm-stat-icon">
            <i className="fas fa-check-circle"></i>
          </div>
          <div>
            <span>Active Products</span>
            <h3>{activeProducts}</h3>
          </div>
        </div>
      </div>

      {message && (
        <div className="pm-message">
          <i className="fas fa-info-circle"></i>
          {message}
          <button onClick={() => setMessage("")}>×</button>
        </div>
      )}

      <section className="pm-form-card">
        <div className="pm-section-heading">
          <div>
            <span className="pm-eyebrow">
              {editingId ? "UPDATE DETAILS" : "NEW INVENTORY"}
            </span>
            <h3>{editingId ? "Edit Product" : "Add New Product"}</h3>
          </div>
          <span className="pm-form-icon">
            <i className="fas fa-box-open"></i>
          </span>
        </div>

        <form onSubmit={handleSubmit}>
          <div className="pm-form-grid">
            <div className="pm-field">
              <label>Product Name *</label>
              <input
                name="productName"
                value={form.productName}
                onChange={handleChange}
                placeholder="Enter product name"
                required
              />
            </div>

            <div className="pm-field">
              <label>Category *</label>
              <select
                name="category"
                value={form.category}
                onChange={handleChange}
                required
                disabled={categoriesLoading || categories.length === 0}
              >
                <option value="">
                  {categoriesLoading
                    ? "Loading categories..."
                    : categories.length === 0
                      ? "No active categories available"
                      : "Select Category"}
                </option>

                {categories.map((category) => (
                  <option
                    key={category.categoryId}
                    value={category.categoryName}
                  >
                    {category.categoryName}
                  </option>
                ))}

                {editingId &&
                  form.category &&
                  !categories.some(
                    (category) => category.categoryName === form.category,
                  ) && (
                    <option value={form.category}>
                      {form.category} (Inactive)
                    </option>
                  )}
              </select>

              <small>
                <button
                  type="button"
                  onClick={loadCategories}
                  className="pm-category-refresh"
                >
                  <i className="fas fa-sync-alt"></i> Refresh Categories
                </button>
              </small>
            </div>

            <div className="pm-field">
              <label>Selling Price (₹) *</label>
              <input
                type="number"
                name="price"
                min="0.01"
                step="0.01"
                value={form.price}
                onChange={handleChange}
                placeholder="e.g. 599"
                required
              />
            </div>

            <div className="pm-field">
              <label>Old Price (₹)</label>
              <input
                type="number"
                name="oldPrice"
                min="0.01"
                step="0.01"
                value={form.oldPrice}
                onChange={handleChange}
                placeholder="e.g. 799"
              />
              <small>Old Price selling price se zyada honi chahiye.</small>
            </div>

            <div className="pm-field">
              <label>Available Stock</label>
              <input
                type="number"
                name="stock"
                min="0"
                value={form.stock}
                onChange={handleChange}
                placeholder="Enter stock quantity"
              />
            </div>

            <div className="pm-field pm-field-status">
              <label>Product Status</label>
              <label className="pm-switch">
                <input
                  type="checkbox"
                  name="isActive"
                  checked={form.isActive}
                  onChange={handleChange}
                />
                <span className="pm-switch-slider"></span>
                <span>
                  {form.isActive ? "Active Product" : "Inactive Product"}
                </span>
              </label>
            </div>

            <div className="pm-field pm-full">
              <label>Description</label>
              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
                placeholder="Write product details..."
                rows="3"
              />
            </div>

            <div className="pm-field pm-full">
              <label>Product Images (Maximum 5)</label>
              <input
                key={fileInputKey}
                type="file"
                name="images"
                accept="image/png,image/jpeg,image/webp"
                multiple
                onChange={handleChange}
              />

              <div className="pm-multiple-preview">
                {imagePreview.map((src, index) => (
                  <div className="pm-image-preview-item" key={`${src}-${index}`}>
                    <img
                      src={src}
                      alt={`Product ${index + 1}`}
                      className="pm-preview"
                    />
                    <span>Image {index + 1}</span>
                  </div>
                ))}
              </div>

              <small>
                {editingId
                  ? `Existing images: ${existingImageCount}. You can add ${5 - existingImageCount} more.`
                  : "Ek saath maximum 5 images select karein. Har image 5 MB se chhoti honi chahiye."}
              </small>
            </div>
          </div>

          <div className="pm-form-actions">
            <button
              type="submit"
              disabled={saving || categoriesLoading || categories.length === 0}
            >
              <i
                className={`fas ${
                  saving
                    ? "fa-spinner fa-spin"
                    : editingId
                      ? "fa-save"
                      : "fa-plus"
                }`}
              ></i>

              {saving
                ? "Please wait..."
                : editingId
                  ? "Update Product"
                  : "Add Product"}
            </button>

            {editingId && (
              <button type="button" className="pm-cancel" onClick={resetForm}>
                Cancel Edit
              </button>
            )}
          </div>
        </form>
      </section>

      <section className="pm-list-card">
        <div className="pm-list-heading">
          <div>
            <span className="pm-eyebrow">YOUR INVENTORY</span>
            <h3>All Products</h3>
          </div>
          <span className="pm-count">{products.length} Products</span>
        </div>

        {loading ? (
          <p className="pm-empty">Loading products...</p>
        ) : products.length === 0 ? (
          <p className="pm-empty">No products found.</p>
        ) : (
          <div className="pm-table-wrap">
            <table className="pm-table">
              <thead>
                <tr>
                  <th>Product</th>
                  <th>Category</th>
                  <th>Selling Price</th>
                  <th>Old Price</th>
                  <th>Stock</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>
                {products.map((product) => (
                  <tr key={product.productId}>
                    <td>
                      <div className="pm-product-cell">
                        {(product.imageUrl || product.images?.[0]?.imageUrl) ? (
                          <img
                            src={`${IMAGE_URL}${product.imageUrl || product.images?.[0]?.imageUrl}`}
                            alt={product.productName}
                            className="pm-product-image"
                          />
                        ) : (
                          <div className="pm-no-image">
                            <i className="fas fa-image"></i>
                          </div>
                        )}
                        <strong>{product.productName}</strong>
                      </div>
                    </td>

                    <td>{product.category}</td>

                    <td className="pm-selling-price">
                      ₹{Number(product.price).toFixed(2)}
                    </td>

                    <td className="pm-old-price">
                      {product.oldPrice
                        ? `₹${Number(product.oldPrice).toFixed(2)}`
                        : "-"}
                    </td>

                    <td>
                      <span
                        className={
                          Number(product.stock) > 0
                            ? "pm-stock-in"
                            : "pm-stock-out"
                        }
                      >
                        {Number(product.stock) > 0
                          ? `${product.stock} In Stock`
                          : "Out of Stock"}
                      </span>
                    </td>

                    <td>
                      <span
                        className={
                          product.isActive ? "pm-active" : "pm-inactive"
                        }
                      >
                        {product.isActive ? "Active" : "Inactive"}
                      </span>
                    </td>

                    <td>
                      <div className="pm-actions">
                        <button
                          className="pm-edit"
                          onClick={() => handleEdit(product)}
                          title="Edit product"
                        >
                          <i className="fas fa-pen"></i>
                        </button>

                        <button
                          className="pm-delete"
                          onClick={() => handleDelete(product.productId)}
                          title="Delete product"
                        >
                          <i className="fas fa-trash"></i>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default ProductsManagement;
