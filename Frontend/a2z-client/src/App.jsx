import { useMemo, useState, useEffect } from "react";
import { BrowserRouter, useNavigate, useLocation } from "react-router-dom";
import axios from "axios";

import "./App.css";

import Home from "./pages/Home";
import Cart from "./pages/Cart";
import Checkout from "./pages/Checkout";
import Login from "./pages/Login";
import Register from "./pages/Register";
import MyOrders from "./pages/MyOrders";
import CustomerDashboard from "./pages/CustomerDashboard";
import ProductDetails from "./pages/ProductDetails";

import AdminLogin from "./pages/AdminLogin";
import AdminDashboard from "./pages/AdminDashboard";
import ProductsManagement from "./pages/ProductsManagement";
import AdminLayout from "./pages/AdminLayout";
import OrdersManagement from "./pages/OrdersManagement";
import CustomersManagement from "./pages/CustomersManagement";
import CategoriesManagement from "./pages/CategoriesManagement";

const API_URL = "http://localhost:5102/api";
const IMAGE_URL = "http://localhost:5102";

const categories = [
  { name: "All", icon: "🛍️" },
  { name: "Cosmetics", icon: "💄" },
  { name: "Bangles", icon: "💍" },
  { name: "Jewellery", icon: "✨" },
  { name: "Skincare", icon: "🧴" },
  { name: "Hair Accessories", icon: "🎀" },
];


function MobileBottomNav({ location, navigate, cartCount }) {
  const items = [
    { label: "Home", icon: "⌂", path: "/" },
    { label: "Products", icon: "▣", path: "/products" },
    { label: "Categories", icon: "▦", path: "/products#categories" },
    { label: "Account", icon: "♙", path: "/dashboard" },
    { label: "Cart", icon: "🛒", path: "/cart" },
  ];

  const isActive = (item) => {
    if (item.label === "Categories") {
      return location.pathname === "/products" &&
        location.hash === "#categories";
    }
    if (item.label === "Products") {
      return location.pathname === "/products" &&
        location.hash !== "#categories";
    }
    return location.pathname === item.path;
  };

  const handleNavigation = (item) => {
    if (item.label === "Categories") {
      navigate("/products#categories");
      window.setTimeout(() => {
        document.getElementById("categories")?.scrollIntoView({
          behavior: "smooth",
          block: "start",
        });
      }, 150);
      return;
    }
    navigate(item.path);
  };

  return (
    <>
      <style>{`
        .a2z-mobile-bottom-nav { display: none; }
        @media (max-width: 768px) {
          .a2z-store { padding-bottom: 100px; }
          .a2z-mobile-bottom-nav {
            position: fixed;
            left: 3%;
            bottom: max(12px, env(safe-area-inset-bottom));
            width: 94%;
            min-height: 72px;
            z-index: 99999;
            display: flex;
            align-items: center;
            justify-content: space-around;
            gap: 2px;
            padding: 6px;
            background: rgba(255,255,255,.97);
            border: 1px solid #e5e5e5;
            border-radius: 42px;
            box-shadow: 0 5px 24px rgba(0,0,0,.14);
            backdrop-filter: blur(12px);
          }
          .a2z-mobile-nav-item {
            position: relative;
            flex: 1;
            min-width: 0;
            min-height: 60px;
            border: 0;
            border-radius: 34px;
            background: transparent;
            color: #333;
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            gap: 3px;
            padding: 5px 1px;
            font-size: 11px;
            line-height: 1.2;
            white-space: nowrap;
          }
          .a2z-mobile-nav-item.active {
            color: #1755df;
            background: #e9edf5;
            font-weight: 700;
          }
          .a2z-mobile-nav-icon {
            position: relative;
            display: block;
            font-size: 25px;
            line-height: 1.1;
          }
          .a2z-mobile-cart-badge {
            position: absolute;
            top: -7px;
            right: -12px;
            min-width: 17px;
            height: 17px;
            padding: 0 4px;
            border-radius: 20px;
            background: #ef4444;
            color: white;
            font-size: 10px;
            display: flex;
            align-items: center;
            justify-content: center;
          }
        }
      `}</style>
      <nav className="a2z-mobile-bottom-nav" aria-label="Mobile navigation">
        {items.map((item) => (
          <button
            type="button"
            key={item.label}
            className={`a2z-mobile-nav-item ${isActive(item) ? "active" : ""}`}
            onClick={() => handleNavigation(item)}
            aria-label={item.label}
          >
            <span className="a2z-mobile-nav-icon">
              {item.icon}
              {item.label === "Cart" && cartCount > 0 && (
                <span className="a2z-mobile-cart-badge">{cartCount}</span>
              )}
            </span>
            <span>{item.label}</span>
          </button>
        ))}
      </nav>
    </>
  );
}

function StoreApp() {
  const navigate = useNavigate();
  const location = useLocation();
  const isMobileCategoryView = location.pathname === "/products" && location.hash === "#categories";

  const [selectedCategory, setSelectedCategory] = useState("All");
  const [search, setSearch] = useState("");

  const [products, setProducts] = useState([]);
  const [productsLoading, setProductsLoading] = useState(true);
  const [productsError, setProductsError] = useState("");

  const [cart, setCart] = useState(() => {
    try {
      const savedCart = localStorage.getItem("a2z_cart");
      return savedCart ? JSON.parse(savedCart) : [];
    } catch {
      return [];
    }
  });

  // Save cart in localStorage
  useEffect(() => {
    localStorage.setItem("a2z_cart", JSON.stringify(cart));
  }, [cart]);

  // Load real products from backend
  const loadProducts = async () => {
    try {
      setProductsLoading(true);
      setProductsError("");

      const response = await axios.get(`${API_URL}/Products`);

      const formattedProducts = response.data.map((p) => ({
        id: Number(p.productId),
        productId: Number(p.productId),
        name: p.productName,
        price: Number(p.price),
        oldPrice:
          p.oldPrice !== null && p.oldPrice !== undefined
            ? Number(p.oldPrice)
            : null,
        image: p.imageUrl
          ? (p.imageUrl.startsWith("http")
              ? p.imageUrl
              : `${IMAGE_URL}${p.imageUrl}`)
          : "",
        // Preserve all product gallery images returned by the API
        images: Array.isArray(p.images)
          ? p.images
              .map((img) => {
                const url = typeof img === "string" ? img : img?.imageUrl;
                if (!url) return null;
                return url.startsWith("http") ? url : `${IMAGE_URL}${url}`;
              })
              .filter(Boolean)
          : [],
        category:
          typeof p.category === "string"
            ? p.category
            : p.category?.categoryName || "Other",
        categoryId: p.categoryId,
        description: p.description || "",
        stock: Number(p.stock || 0),
        isActive: p.isActive,
        icon: "🛍️",
      }));

      setProducts(formattedProducts);

      // Remove invalid/demo products from old cart
      setCart((oldCart) =>
        oldCart
          .filter((item) =>
            formattedProducts.some(
              (product) => product.id === Number(item.productId ?? item.id),
            ),
          )
          .map((item) => ({
            ...item,
            id: Number(item.productId ?? item.id),
            productId: Number(item.productId ?? item.id),
          })),
      );
    } catch (error) {
      console.error("Products loading error:", error);
      setProductsError(
        "Products load nahi ho paaye. Backend server check karein.",
      );
    } finally {
      setProductsLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  // Filter products
  const filteredProducts = useMemo(() => {
    return products.filter((product) => {
      const categoryMatch =
        selectedCategory === "All" || product.category === selectedCategory;

      const searchMatch = product.name
        .toLowerCase()
        .includes(search.toLowerCase());

      return categoryMatch && searchMatch;
    });
  }, [products, selectedCategory, search]);

  // Cart count
  const cartCount = cart.reduce((total, item) => total + item.quantity, 0);

  // Add product to cart using database ID
  const addToCart = (product) => {
    if (product.stock <= 0) {
      alert("This product is currently out of stock.");
      return;
    }

    setCart((previousCart) => {
      const existing = previousCart.find(
        (item) => Number(item.productId ?? item.id) === product.id,
      );

      if (existing) {
        if (existing.quantity >= product.stock) {
          alert("Available stock limit reached.");
          return previousCart;
        }

        return previousCart.map((item) =>
          Number(item.productId ?? item.id) === product.id
            ? { ...item, quantity: item.quantity + 1 }
            : item,
        );
      }

      return [
        ...previousCart,
        {
          ...product,
          id: product.id,
          productId: product.id,
          quantity: 1,
        },
      ];
    });
  };

  // Update quantity
  const updateQuantity = (id, change) => {
    setCart((previousCart) =>
      previousCart
        .map((item) =>
          Number(item.productId ?? item.id) === Number(id)
            ? { ...item, quantity: item.quantity + change }
            : item,
        )
        .filter((item) => item.quantity > 0),
    );
  };

  // Remove cart item
  const removeFromCart = (id) => {
    setCart((previousCart) =>
      previousCart.filter(
        (item) => Number(item.productId ?? item.id) !== Number(id),
      ),
    );
  };

  // Clear cart after successful order
  const handleOrderSuccess = () => {
    setCart([]);
    localStorage.removeItem("a2z_cart");
    navigate("/my-orders");
  };

  // Category navigation
  const handleCategory = (category) => {
    setSelectedCategory(category);
    setSearch("");
    navigate("/products#categories");
  };

  // Admin login
  if (location.pathname === "/admin/login") {
    return <AdminLogin />;
  }

  // Admin dashboard
  if (location.pathname === "/admin/dashboard") {
    return <AdminDashboard />;
  }

  if (location.pathname === "/admin/products") {
    return (
      <AdminLayout>
        <ProductsManagement />
      </AdminLayout>
    );
  }

  if (location.pathname === "/admin/orders") {
    return (
      <AdminLayout>
        <OrdersManagement />
      </AdminLayout>
    );
  }

  if (location.pathname === "/admin/customers") {
    return (
      <AdminLayout>
        <CustomersManagement />
      </AdminLayout>
    );
  }

  if (location.pathname === "/admin/categories") {
    return (
      <AdminLayout>
        <CategoriesManagement />
      </AdminLayout>
    );
  }
  if (location.pathname.startsWith("/product/")) {
    return (
      <div className="a2z-store">
        {productsLoading ? (
          <div className="text-center py-5">
            <div className="spinner-border text-danger"></div>
            <p className="mt-3">Loading product details...</p>
          </div>
        ) : productsError ? (
          <div className="text-center py-5">
            <h5>{productsError}</h5>
            <button className="btn btn-dark" onClick={loadProducts}>
              Try Again
            </button>
          </div>
        ) : (
          <ProductDetails
            products={products}
            addToCart={addToCart}
            productId={location.pathname.split("/")[2]}
          />
        )}
        <MobileBottomNav
          location={location}
          navigate={navigate}
          cartCount={cartCount}
        />
      </div>
    );
  }

  return (
    <div className={`a2z-store ${isMobileCategoryView ? "a2z-mobile-category-mode" : ""}`}>
      {/* TOP BAR */}
      <div className="top-bar">
        <span>Welcome to A2Z Cosmetic & Bangle Store</span>
        <span>Call: 8651567040</span>
      </div>

      {/* NAVBAR */}
      <nav className="navbar navbar-expand-lg navbar-light bg-white sticky-top shadow-sm">
        <div className="container">
          <button
            className="navbar-brand a2z-logo border-0 bg-transparent"
            onClick={() => navigate("/")}
          >
            A2Z
            <small>COSMETIC & BANGLE STORE</small>
          </button>

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#a2zNavbar"
            aria-controls="a2zNavbar"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>

          <div className="collapse navbar-collapse" id="a2zNavbar">
            <ul className="navbar-nav mx-auto">
              <li className="nav-item">
                <button
                  className={`nav-link ${
                    location.pathname === "/" ? "active" : ""
                  }`}
                  onClick={() => navigate("/")}
                >
                  Home
                </button>
              </li>

              <li className="nav-item">
                <button
                  className="nav-link"
                  onClick={() => handleCategory("All")}
                >
                  Categories
                </button>
              </li>

              <li className="nav-item">
                <button
                  className={`nav-link ${
                    location.pathname === "/products" ? "active" : ""
                  }`}
                  onClick={() => navigate("/products")}
                >
                  Products
                </button>
              </li>

              <li className="nav-item">
                <button
                  className={`nav-link ${
                    location.pathname === "/dashboard" ? "active" : ""
                  }`}
                  onClick={() => navigate("/dashboard")}
                >
                  My Account
                </button>
              </li>

              <li className="nav-item">
                <button
                  className="nav-link"
                  onClick={() => {
                    navigate("/");
                    setTimeout(() => {
                      document.getElementById("contact")?.scrollIntoView({
                        behavior: "smooth",
                      });
                    }, 100);
                  }}
                >
                  Contact
                </button>
              </li>
            </ul>

            <div className="nav-actions">
              <button
                className="nav-icon"
                onClick={() => navigate("/cart")}
                aria-label="Shopping Cart"
              >
                🛒
                <span className="cart-badge">{cartCount}</span>
              </button>

              <button className="login-btn" onClick={() => navigate("/login")}>
                Login
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* HOME PAGE */}
      {location.pathname === "/" && <Home />}

      {/* PRODUCTS PAGE */}
      {location.pathname === "/products" && (
        <>
          <section className="container-fluid section-space a2z-category-page" id="categories">
            {/* Mobile category toolbar: title, live search and cart */}
            <div className="a2z-mobile-category-toolbar">
              <button
                type="button"
                className="a2z-mobile-category-title"
                onClick={() => { setSelectedCategory("All"); setSearch(""); }}
              >
                <span className="a2z-mobile-category-title-icon">▦</span>
                <span>Categories</span>
              </button>

              <label className="a2z-mobile-category-search">
                <span aria-hidden="true">⌕</span>
                <input
                  type="search"
                  placeholder="Search products..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  aria-label="Search products"
                />
              </label>

              <button
                type="button"
                className="a2z-mobile-category-cart"
                onClick={() => navigate("/cart")}
                aria-label={`Open cart, ${cartCount} items`}
              >
                🛒
                {cartCount > 0 && <b>{cartCount}</b>}
              </button>
            </div>

            {/* Mobile category-only screen: products appear only from Products tab */}
            <div className="a2z-mobile-category-grid">
              {categories.filter((category) =>
                (category.name === "All" ? "For You" : category.name)
                  .toLowerCase().includes(search.toLowerCase())
              ).map((category) => {
                const categoryProduct = products.find((product) =>
                  category.name === "All" || product.category === category.name
                );
                return (
                  <button
                    type="button"
                    key={category.name}
                    className={`a2z-mobile-category-card ${selectedCategory === category.name ? "active" : ""}`}
                    onClick={() => setSelectedCategory(category.name)}
                  >
                    <span className="a2z-mobile-category-card-image">
                      {categoryProduct?.image ? (
                        <img src={categoryProduct.image} alt="" loading="lazy" />
                      ) : (
                        <span>{category.icon}</span>
                      )}
                    </span>
                    <span>{category.name === "All" ? "For You" : category.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="a2z-category-heading">
              <div>
                <span>EXPLORE OUR COLLECTION</span>
                <h2>All Categories</h2>
              </div>
              <button className="a2z-category-cart" onClick={() => navigate("/cart")} aria-label="Open cart">
                🛒 <b>{cartCount}</b>
              </button>
            </div>

            <div className="a2z-category-layout">
              <aside className="a2z-category-sidebar" aria-label="Product categories">
                {categories.map((category) => {
                  const categoryProduct = products.find((product) =>
                    category.name === "All" || product.category === category.name
                  );
                  const categoryImage = categoryProduct?.image;
                  return (
                    <button
                      type="button"
                      key={category.name}
                      className={`a2z-category-option ${selectedCategory === category.name ? "active" : ""}`}
                      onClick={() => setSelectedCategory(category.name)}
                    >
                      <span className="a2z-category-picture">
                        {categoryImage ? (
                          <img src={categoryImage} alt="" loading="lazy" />
                        ) : (
                          <span>{category.icon}</span>
                        )}
                      </span>
                      <span>{category.name === "All" ? "For You" : category.name}</span>
                    </button>
                  );
                })}
              </aside>

              <div className="a2z-category-content">
                <div className="a2z-category-banner">
                  <div>
                    <span>DISCOVER A2Z</span>
                    <h3>{selectedCategory === "All" ? "Shop Your Favorites" : selectedCategory}</h3>
                    <p>Beautiful finds, everyday essentials.</p>
                  </div>
                  <span className="a2z-banner-emoji">{categories.find((c) => c.name === selectedCategory)?.icon || "🛍️"}</span>
                </div>

                <div className="a2z-category-products-heading">
                  <h3>{selectedCategory === "All" ? "Popular Products" : `${selectedCategory} Products`}</h3>
                  <button type="button" onClick={() => navigate("/products")}>View all →</button>
                </div>

                <div className="row g-3 a2z-category-product-grid">
                  {productsLoading ? (
                    <div className="col-12 text-center py-4"><div className="spinner-border text-danger" /></div>
                  ) : products.filter((p) =>
                    (selectedCategory === "All" || p.category === selectedCategory) &&
                    p.name.toLowerCase().includes(search.toLowerCase())
                  ).length ? (
                    products
                      .filter((p) =>
                        (selectedCategory === "All" || p.category === selectedCategory) &&
                        p.name.toLowerCase().includes(search.toLowerCase())
                      )
                      .slice(0, 9)
                      .map((product) => (
                        <div className="col-6 col-lg-4" key={product.id}>
                          <button type="button" className="a2z-category-product" onClick={() => navigate(`/product/${product.id}`)}>
                            <span className="a2z-category-product-image">
                              {product.image ? <img src={product.image} alt={product.name} loading="lazy" /> : <span>🛍️</span>}
                            </span>
                            <span className="a2z-category-product-name">{product.name}</span>
                            <strong>₹{product.price.toLocaleString("en-IN")}</strong>
                          </button>
                        </div>
                      ))
                  ) : (
                    <div className="col-12 py-4 text-center"><p>No products in this category yet.</p></div>
                  )}
                </div>
              </div>
            </div>
          </section>

          <section className="container section-space" id="products">
            <div className="section-heading">
              <span>OUR BEST COLLECTION</span>
              <h2>All Products</h2>
            </div>

            <div className="product-search">
              <input
                type="search"
                placeholder="Search your favourite products..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
              <span>🔍</span>
            </div>

            <div className="row g-4">
              {productsLoading ? (
                <div className="col-12 text-center py-5">
                  <div className="spinner-border text-danger"></div>
                  <p className="mt-3">Loading products...</p>
                </div>
              ) : productsError ? (
                <div className="col-12 text-center py-5">
                  <h5>{productsError}</h5>
                  <button className="shop-btn mt-3" onClick={loadProducts}>
                    Try Again
                  </button>
                </div>
              ) : filteredProducts.length > 0 ? (
                filteredProducts.map((product) => {
                  const hasDiscount =
                    product.oldPrice !== null &&
                    product.oldPrice > product.price;

                  const discount = hasDiscount
                    ? Math.round(
                        ((product.oldPrice - product.price) /
                          product.oldPrice) *
                          100,
                      )
                    : 0;

                  return (
                    <div className="col-6 col-md-4 col-lg-3" key={product.id}>
                      <div
                        className="product-card"
                        onClick={() => navigate(`/product/${product.id}`)}
                        style={{ cursor: "pointer" }}
                      >
                        {/* PRODUCT IMAGE */}
                        <div className="product-image">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              loading="lazy"
                              style={{
                                width: "100%",
                                height: "100%",
                                objectFit: "cover",
                              }}
                            />
                          ) : (
                            <span>{product.icon}</span>
                          )}

                          <span className="product-category">
                            {product.category}
                          </span>

                          {hasDiscount && (
                            <span className="product-sale-badge">
                              {discount}% OFF
                            </span>
                          )}
                        </div>

                        {/* PRODUCT DETAILS */}
                        <div className="product-info">
                          <h6>{product.name}</h6>

                          {/* PRICE */}
                          <div className="product-price-row">
                            <h5>₹{product.price.toLocaleString("en-IN")}</h5>

                            {hasDiscount && (
                              <del>
                                ₹{product.oldPrice.toLocaleString("en-IN")}
                              </del>
                            )}
                          </div>

                          {/* STOCK */}
                          <div className="product-stock">
                            {product.stock > 0 ? (
                              <>
                                <span className="stock-dot"></span>
                                <span>In Stock: {product.stock}</span>
                              </>
                            ) : (
                              <span className="stock-out-text">
                                Out of Stock
                              </span>
                            )}
                          </div>

                          {/* ADD TO CART */}
                          <button
                            className="add-cart-btn"
                            onClick={(e) => {
                              e.stopPropagation();
                              addToCart(product);
                            }}
                            disabled={product.stock <= 0}
                          >
                            {product.stock <= 0
                              ? "Out of Stock"
                              : "+ Add to Cart"}
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="col-12 text-center py-5">
                  <h4>No Products Found</h4>
                  <p>Try another product or category.</p>
                </div>
              )}
            </div>
          </section>
        </>
      )}

      {/* CART PAGE */}
      {location.pathname === "/cart" && (
        <Cart
          cart={cart}
          updateQuantity={updateQuantity}
          removeFromCart={removeFromCart}
        />
      )}

      {/* CHECKOUT PAGE */}
      {location.pathname === "/checkout" && (
        <Checkout cart={cart} onOrderSuccess={handleOrderSuccess} />
      )}

      {/* LOGIN PAGE */}
      {location.pathname === "/login" && <Login />}

      {/* REGISTER PAGE */}
      {location.pathname === "/register" && <Register />}

      {/* MY ORDERS PAGE */}
      {location.pathname === "/my-orders" && <MyOrders />}

      {/* CUSTOMER DASHBOARD */}
      {location.pathname === "/dashboard" && <CustomerDashboard />}

      {/* FOOTER */}
      <footer id="contact">
        <div className="container text-center">
          <h2>A2Z</h2>
          <h5>Cosmetic & Bangle Store</h5>
          <p>Beauty in Every Moment</p>
          <p>Jankinagar Bazar, Sikandar Market, Siwan, Bihar</p>
          <p>Contact: 8651567040 | 8002006337</p>
          <hr />
          <small>
            © 2026 A2Z Cosmetic & Bangle Store. All Rights Reserved.
          </small>
        </div>
      </footer>

      <MobileBottomNav
        location={location}
        navigate={navigate}
        cartCount={cartCount}
      />
    </div>
  );
}

function App() {
  return (
    <BrowserRouter>
      <StoreApp />
    </BrowserRouter>
  );
}

export default App;
