
import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import "./ProductDetails.css";

const IMAGE_URL = "http://localhost:5102";

function ProductDetails({ products, addToCart, productId }) {
  const navigate = useNavigate();

  const product = products.find(
    (item) => Number(item.id) === Number(productId)
  );

  const [quantity, setQuantity] = useState(1);
  const [selectedImage, setSelectedImage] = useState(0);
  const [zoomOpen, setZoomOpen] = useState(false);

  const images = useMemo(() => {
    if (!product) return [];

    const multipleImages = (product.images || [])
      .map((img) => {
        const url = typeof img === "string" ? img : img.imageUrl;
        if (!url) return null;
        return url.startsWith("http") ? url : `${IMAGE_URL}${url}`;
      })
      .filter(Boolean);

    const mainImage = product.image || product.imageUrl;

    if (mainImage) {
      const mainUrl = mainImage.startsWith("http")
        ? mainImage
        : `${IMAGE_URL}${mainImage}`;

      return [...new Set([mainUrl, ...multipleImages])].slice(0, 5);
    }

    return [...new Set(multipleImages)].slice(0, 5);
  }, [product]);

  if (!product) {
    return (
      <div className="container text-center py-5">
        <h3>Product Not Found</h3>
        <button
          className="btn btn-dark mt-3"
          onClick={() => navigate("/products")}
        >
          Back to Products
        </button>
      </div>
    );
  }

  const hasDiscount =
    product.oldPrice && product.oldPrice > product.price;

  const handleAddToCart = () => {
    for (let i = 0; i < quantity; i++) {
      addToCart(product);
    }
    navigate("/cart");
  };

  return (
    <section className="container product-detail-section">
      <button
        className="detail-back-btn"
        onClick={() => navigate("/products")}
      >
        ← Continue Shopping
      </button>

      <div className="row g-5 align-items-start">
        {/* PRODUCT IMAGES */}
        <div className="col-md-6">
          <div
            className="detail-main-image"
            onClick={() => images.length > 0 && setZoomOpen(true)}
          >
            {images.length > 0 ? (
              <img
                src={images[selectedImage] || images[0]}
                alt={product.name}
              />
            ) : (
              <span>🛍️</span>
            )}

            {images.length > 0 && (
              <span className="detail-zoom-hint">Click to zoom</span>
            )}
          </div>

          {/* THUMBNAILS */}
          {images.length > 1 && (
            <div className="detail-thumbnails">
              {images.map((img, index) => (
                <button
                  type="button"
                  key={`${img}-${index}`}
                  className={
                    selectedImage === index
                      ? "detail-thumb active"
                      : "detail-thumb"
                  }
                  onClick={() => setSelectedImage(index)}
                >
                  <img src={img} alt={`${product.name} ${index + 1}`} />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* PRODUCT INFORMATION */}
        <div className="col-md-6">
          <span className="detail-category">{product.category}</span>

          <h1 className="detail-title">{product.name}</h1>

          <div className="detail-price">
            ₹{Number(product.price).toLocaleString("en-IN")}
            {hasDiscount && (
              <del>
                ₹{Number(product.oldPrice).toLocaleString("en-IN")}
              </del>
            )}
          </div>

          {hasDiscount && (
            <span className="detail-discount">
              {Math.round(
                ((product.oldPrice - product.price) / product.oldPrice) * 100
              )}
              % OFF
            </span>
          )}

          <div className="detail-stock">
            {product.stock > 0
              ? `● In Stock (${product.stock} available)`
              : "Out of Stock"}
          </div>

          <hr />

          <h5>Product Description</h5>

          <p className="detail-description">
            {product.description ||
              "No description available for this product."}
          </p>

          {product.stock > 0 && (
            <>
              <div className="detail-quantity">
                <span>Quantity:</span>

                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  disabled={quantity <= 1}
                >
                  −
                </button>

                <strong>{quantity}</strong>

                <button
                  onClick={() =>
                    setQuantity((q) => Math.min(product.stock, q + 1))
                  }
                  disabled={quantity >= product.stock}
                >
                  +
                </button>
              </div>

              <button className="detail-add-btn" onClick={handleAddToCart}>
                🛒 Add to Cart
              </button>

              <button className="detail-buy-btn" onClick={handleAddToCart}>
                Buy Now
              </button>
            </>
          )}
        </div>
      </div>

      {/* IMAGE ZOOM */}
      {zoomOpen && images.length > 0 && (
        <div
          className="detail-image-modal"
          onClick={() => setZoomOpen(false)}
        >
          <button
            className="detail-modal-close"
            onClick={() => setZoomOpen(false)}
          >
            ×
          </button>

          <img
            src={images[selectedImage]}
            alt={product.name}
            onClick={(e) => e.stopPropagation()}
          />
        </div>
      )}
    </section>
  );
}

export default ProductDetails;
