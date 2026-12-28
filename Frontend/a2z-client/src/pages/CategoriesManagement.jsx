
import React, { useEffect, useMemo, useState } from "react";
import axios from "axios";
import "./CategoriesManagement.css";

const API_URL = "http://localhost:5102/api/Categories";

const emptyForm = {
  categoryName: "",
  description: "",
  isActive: true,
};

function CategoriesManagement() {
  const [categories, setCategories] = useState([]);
  const [form, setForm] = useState(emptyForm);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("All");
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const token = localStorage.getItem("a2z_admin_token");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  const loadCategories = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await axios.get(API_URL);
      setCategories(response.data);
    } catch (err) {
      setError("Categories load nahi ho payi. Backend check karein.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadCategories();
  }, []);

  const activeCount = categories.filter(x => x.isActive).length;
  const inactiveCount = categories.length - activeCount;

  const filteredCategories = useMemo(() => {
    return categories.filter(category => {
      const name = category.categoryName || "";
      const description = category.description || "";

      const matchesSearch =
        name.toLowerCase().includes(search.toLowerCase()) ||
        description.toLowerCase().includes(search.toLowerCase()) ||
        String(category.categoryId).includes(search);

      const matchesFilter =
        filter === "All" ||
        (filter === "Active" && category.isActive) ||
        (filter === "Inactive" && !category.isActive);

      return matchesSearch && matchesFilter;
    });
  }, [categories, search, filter]);

  const openAddForm = () => {
    setEditingId(null);
    setForm(emptyForm);
    setShowForm(true);
    setError("");
  };

  const openEditForm = category => {
    setEditingId(category.categoryId);

    setForm({
      categoryName: category.categoryName || "",
      description: category.description || "",
      isActive: category.isActive,
    });

    setShowForm(true);
    setError("");
  };

  const closeForm = () => {
    setShowForm(false);
    setEditingId(null);
    setForm(emptyForm);
  };

  const handleSubmit = async event => {
    event.preventDefault();

    if (!form.categoryName.trim()) {
      setError("Category name required hai.");
      return;
    }

    try {
      setSaving(true);
      setError("");

      const payload = {
        categoryName: form.categoryName.trim(),
        description: form.description.trim(),
        isActive: form.isActive,
      };

      if (editingId) {
        await axios.put(
          `${API_URL}/${editingId}`,
          payload,
          authConfig
        );
      } else {
        await axios.post(API_URL, payload, authConfig);
      }

      closeForm();
      await loadCategories();
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Category save nahi hui. Admin login check karein."
      );
    } finally {
      setSaving(false);
    }
  };

  // Activate / Deactivate category
  const handleToggleStatus = async category => {
    const newStatus = !category.isActive;

    const action = newStatus ? "activate" : "deactivate";

    const confirmed = window.confirm(
      `Kya aap "${category.categoryName}" ko ${action} karna chahte hain?`
    );

    if (!confirmed) return;

    try {
      setError("");

      await axios.put(
        `${API_URL}/${category.categoryId}`,
        {
          categoryName: category.categoryName,
          description: category.description || "",
          isActive: newStatus,
        },
        authConfig
      );

      await loadCategories();
    } catch (err) {
      alert(
        err.response?.data?.message ||
        "Category status update nahi hua. Admin login check karein."
      );
    }
  };

  return (
    <div className="categories-management">

      <div className="categories-page-header">
        <div>
          <span className="categories-eyebrow">A2Z STORE ADMIN</span>
          <h1>Categories Management</h1>
          <p>Manage your store product categories.</p>
        </div>

        <div className="categories-header-actions">
          <button
            className="categories-refresh-btn"
            onClick={loadCategories}
            disabled={loading}
          >
            <i className="fas fa-sync-alt"></i> Refresh
          </button>

          <button
            className="categories-add-btn"
            onClick={openAddForm}
          >
            <i className="fas fa-plus"></i> Add Category
          </button>
        </div>
      </div>

      {error && !showForm && (
        <div className="categories-error">{error}</div>
      )}

      <div className="categories-stats-grid">

        <div className="categories-stat-card">
          <div className="categories-stat-icon purple">
            <i className="fas fa-layer-group"></i>
          </div>
          <div>
            <span>Total Categories</span>
            <h2>{categories.length}</h2>
          </div>
        </div>

        <div className="categories-stat-card">
          <div className="categories-stat-icon green">
            <i className="fas fa-check-circle"></i>
          </div>
          <div>
            <span>Active Categories</span>
            <h2>{activeCount}</h2>
          </div>
        </div>

        <div className="categories-stat-card">
          <div className="categories-stat-icon red">
            <i className="fas fa-ban"></i>
          </div>
          <div>
            <span>Inactive Categories</span>
            <h2>{inactiveCount}</h2>
          </div>
        </div>

      </div>

      <div className="categories-filter-panel">

        <div className="categories-search-box">
          <i className="fas fa-search"></i>
          <input
            type="text"
            placeholder="Search category name, description or ID..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>

        <select
          value={filter}
          onChange={e => setFilter(e.target.value)}
        >
          <option value="All">All Categories</option>
          <option value="Active">Active</option>
          <option value="Inactive">Inactive</option>
        </select>

      </div>

      <div className="categories-table-panel">

        <div className="categories-table-heading">
          <div>
            <h3>All Categories</h3>
            <p>Manage your category information</p>
          </div>

          <span>{filteredCategories.length} Categories</span>
        </div>

        {loading ? (
          <div className="categories-empty">
            Loading categories...
          </div>
        ) : (
          <div className="categories-table-scroll">

            <table className="categories-data-table">

              <thead>
                <tr>
                  <th>ID</th>
                  <th>Category Name</th>
                  <th>Description</th>
                  <th>Created Date</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>

              <tbody>

                {filteredCategories.length > 0 ? (
                  filteredCategories.map(category => (

                    <tr key={category.categoryId}>

                      <td>#{category.categoryId}</td>

                      <td>
                        <div className="category-name-cell">
                          <div className="category-avatar">
                            <i className="fas fa-folder"></i>
                          </div>
                          <strong>{category.categoryName}</strong>
                        </div>
                      </td>

                      <td>{category.description || "—"}</td>

                      <td>
                        {category.createdAt
                          ? new Date(category.createdAt).toLocaleDateString("en-IN")
                          : "—"}
                      </td>

                      <td>
                        <span
                          className={`category-status ${
                            category.isActive ? "active" : "inactive"
                          }`}
                        >
                          {category.isActive ? "Active" : "Inactive"}
                        </span>
                      </td>

                      <td>
                        <div className="category-action-buttons">

                          <button
                            className="category-edit-btn"
                            title="Edit Category"
                            onClick={() => openEditForm(category)}
                          >
                            <i className="fas fa-edit"></i>
                          </button>

                          <button
                            className={
                              category.isActive
                                ? "category-delete-btn"
                                : "category-activate-btn"
                            }
                            title={
                              category.isActive
                                ? "Deactivate Category"
                                : "Activate Category"
                            }
                            onClick={() => handleToggleStatus(category)}
                          >
                            <i
                              className={
                                category.isActive
                                  ? "fas fa-ban"
                                  : "fas fa-check"
                              }
                            ></i>
                          </button>

                        </div>
                      </td>

                    </tr>

                  ))
                ) : (
                  <tr>
                    <td colSpan="6">
                      <div className="categories-empty">
                        <i className="fas fa-folder-open"></i>
                        <h3>No Categories Found</h3>
                        <p>Add your first product category.</p>
                      </div>
                    </td>
                  </tr>
                )}

              </tbody>

            </table>

          </div>
        )}

      </div>

      {showForm && (
        <div className="category-modal-overlay">

          <div className="category-modal">

            <div className="category-modal-header">
              <div>
                <h2>
                  {editingId ? "Edit Category" : "Add New Category"}
                </h2>
                <p>Enter category details below.</p>
              </div>

              <button
                onClick={closeForm}
                className="category-modal-close"
              >
                &times;
              </button>
            </div>

            <form onSubmit={handleSubmit}>

              <label>Category Name *</label>
              <input
                type="text"
                placeholder="e.g. Cosmetics"
                value={form.categoryName}
                onChange={e =>
                  setForm({ ...form, categoryName: e.target.value })
                }
                required
                maxLength={100}
              />

              <label>Description</label>
              <textarea
                placeholder="Enter category description..."
                rows="4"
                value={form.description}
                onChange={e =>
                  setForm({ ...form, description: e.target.value })
                }
              />

              {editingId && (
                <label className="category-active-check">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={e =>
                      setForm({ ...form, isActive: e.target.checked })
                    }
                  />
                  Active Category
                </label>
              )}

              {error && (
                <div className="categories-error">{error}</div>
              )}

              <div className="category-modal-actions">

                <button
                  type="button"
                  className="category-cancel-btn"
                  onClick={closeForm}
                >
                  Cancel
                </button>

                <button
                  type="submit"
                  className="categories-add-btn"
                  disabled={saving}
                >
                  {saving
                    ? "Saving..."
                    : editingId
                    ? "Update Category"
                    : "Save Category"}
                </button>

              </div>

            </form>

          </div>

        </div>
      )}

    </div>
  );
}

export default CategoriesManagement;
