
import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "./Home.css";

function Home() {
  const navigate = useNavigate();

  const [slide, setSlide] = useState(0);
  const [searchText, setSearchText] = useState("");

  const banners = [
    {
      tag: "WELCOME TO A2Z STORE",
      title: "Beauty in Every Moment",
      description: "Designer bangles, cosmetics, jewellery & more.",
      emoji: "💄",
      button: "Shop Now",
    },
    {
      tag: "SPECIAL COLLECTION",
      title: "Style That Makes You Shine",
      description: "Discover beautiful collections for every occasion.",
      emoji: "💍",
      button: "Explore Collection",
    },
    {
      tag: "LIMITED TIME OFFER",
      title: "Your Beauty, Your Style",
      description: "Find your favourite products at amazing prices.",
      emoji: "🎀",
      button: "Shop Offers",
    },
  ];

  useEffect(() => {
    const timer = setInterval(() => {
      setSlide((current) => (current + 1) % banners.length);
    }, 4500);

    return () => clearInterval(timer);
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    navigate(`/products?search=${encodeURIComponent(searchText.trim())}`);
  };

  const categories = [
    { name: "Cosmetics", icon: "💄" },
    { name: "Bangles", icon: "💍" },
    { name: "Jewellery", icon: "✨" },
    { name: "Skincare", icon: "🧴" },
    { name: "Hair Accessories", icon: "🎀" },
  ];

  const offers = [
    {
      title: "Mega Beauty Sale",
      discount: "UP TO 50% OFF",
      description: "Make your beauty collection special.",
      icon: "💄",
      className: "offer-pink",
    },
    {
      title: "Bangle Special",
      discount: "BUY 2 GET 1",
      description: "Beautiful bangles for every occasion.",
      icon: "💍",
      className: "offer-purple",
    },
    {
      title: "Cosmetics Deals",
      discount: "UP TO 30% OFF",
      description: "Your favourite beauty essentials.",
      icon: "💋",
      className: "offer-peach",
    },
  ];

  return (
    <div className="a2z-home">

      {/* Mobile Top Header */}
      <header className="a2z-mobile-home-header">

        <div className="a2z-mobile-header-top">
          <div
            className="a2z-mobile-brand"
            onClick={() => navigate("/")}
          >
            <h2>A2Z</h2>
            <span>BEAUTY COLLECTION</span>
          </div>

          <div className="a2z-mobile-header-actions">
            <button
              type="button"
              onClick={() => navigate("/wishlist")}
              aria-label="Wishlist"
            >
              ♡
            </button>

            <button
              type="button"
              onClick={() => navigate("/cart")}
              aria-label="Cart"
            >
              🛒
            </button>
          </div>
        </div>

        <form className="a2z-mobile-search" onSubmit={handleSearch}>
          <span>🔍</span>

          <input
            type="search"
            placeholder="Search bangles, lipstick, jewellery..."
            value={searchText}
            onChange={(e) => setSearchText(e.target.value)}
          />

          <button type="submit" aria-label="Search">
            →
          </button>
        </form>

      </header>

      {/* Hero Slider */}
      <section className="a2z-hero">
        <div className="a2z-hero-inner">

          <div className="hero-text">
            <span className="hero-tag">
              {banners[slide].tag}
            </span>

            <h1>
              {banners[slide].title.split(" ").map((word, index) => (
                <span
                  key={index}
                  className={
                    ["Every", "Shine", "Style"].includes(word)
                      ? "hero-highlight"
                      : ""
                  }
                >
                  {word}{" "}
                </span>
              ))}
            </h1>

            <p>{banners[slide].description}</p>

            <button
              className="a2z-primary-btn"
              onClick={() => navigate("/products")}
            >
              {banners[slide].button} →
            </button>
          </div>

          <div className="hero-visual">
            <div className="hero-visual-card">
              <span>{banners[slide].emoji}</span>
              <h2>A2Z</h2>
              <p>BEAUTY COLLECTION</p>
            </div>

            <div className="hero-floating">✨</div>
            <div className="hero-floating second">💗</div>
          </div>

          <button
            className="hero-arrow hero-prev"
            onClick={() =>
              setSlide((slide - 1 + banners.length) % banners.length)
            }
            aria-label="Previous banner"
          >
            ‹
          </button>

          <button
            className="hero-arrow hero-next"
            onClick={() => setSlide((slide + 1) % banners.length)}
            aria-label="Next banner"
          >
            ›
          </button>

          <div className="hero-dots">
            {banners.map((_, index) => (
              <button
                key={index}
                className={slide === index ? "active" : ""}
                onClick={() => setSlide(index)}
                aria-label={`Slide ${index + 1}`}
              />
            ))}
          </div>

        </div>
      </section>

      {/* Service Benefits */}
      <section className="a2z-benefits container">
        <div>🚚 <span>Free Delivery ₹499+</span></div>
        <div>💵 <span>COD Available</span></div>
        <div>✨ <span>100% Quality</span></div>
      </section>

      {/* Categories */}
      <section className="container a2z-section">
        <div className="a2z-section-heading">
          <div>
            <span>EXPLORE OUR COLLECTION</span>
            <h2>Shop By Category</h2>
          </div>

          <button onClick={() => navigate("/products")}>
            View All →
          </button>
        </div>

        <div className="a2z-category-list">
          {categories.map((category) => (
            <button
              className="a2z-category-item"
              key={category.name}
              onClick={() => navigate("/products")}
            >
              <div className="category-icon">{category.icon}</div>
              <span>{category.name}</span>
            </button>
          ))}
        </div>
      </section>

      {/* Special Offers */}
      <section className="container a2z-section">
        <div className="a2z-section-heading">
          <div>
            <span>DON'T MISS OUT</span>
            <h2>Special Offers & Deals</h2>
          </div>

          <button onClick={() => navigate("/products")}>
            Shop All →
          </button>
        </div>

        <div className="a2z-offer-grid">
          {offers.map((offer) => (
            <div
              className={`a2z-offer-card ${offer.className}`}
              key={offer.title}
            >
              <div className="offer-content">
                <span className="offer-label">SPECIAL OFFER</span>
                <h3>{offer.title}</h3>
                <strong>{offer.discount}</strong>
                <p>{offer.description}</p>

                <button onClick={() => navigate("/products")}>
                  Shop Now →
                </button>
              </div>

              <div className="offer-emoji">
                {offer.icon}
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Flash Sale */}
      <section className="container a2z-section">
        <div className="a2z-flash-sale">
          <div>
            <span className="flash-label">
              🔥 LIMITED TIME DEALS
            </span>

            <h2>Flash Sale</h2>

            <p>
              Grab your favourite products before the offers end!
            </p>
          </div>

          <button onClick={() => navigate("/products")}>
            Explore Deals →
          </button>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="container a2z-section">
        <div className="a2z-section-heading">
          <div>
            <span>OUR CUSTOMER FAVOURITES</span>
            <h2>Best Sellers</h2>
          </div>

          <button onClick={() => navigate("/products")}>
            See More →
          </button>
        </div>

        <div className="a2z-best-grid">
          <div className="best-card">
            <div className="best-emoji">💄</div>
            <span>POPULAR</span>
            <h5>Beauty Essentials</h5>
            <button onClick={() => navigate("/products")}>
              Explore
            </button>
          </div>

          <div className="best-card">
            <div className="best-emoji">💍</div>
            <span>FAVOURITE</span>
            <h5>Designer Bangles</h5>
            <button onClick={() => navigate("/products")}>
              Explore
            </button>
          </div>

          <div className="best-card">
            <div className="best-emoji">✨</div>
            <span>TRENDING</span>
            <h5>Beautiful Jewellery</h5>
            <button onClick={() => navigate("/products")}>
              Explore
            </button>
          </div>
        </div>
      </section>

      {/* Why Choose Us */}
      <section className="container a2z-section a2z-why">
        <div className="a2z-section-heading centered">
          <div>
            <span>WHY CHOOSE US</span>
            <h2>Shopping Made Beautiful</h2>
          </div>
        </div>

        <div className="a2z-benefit-grid">
          <div>
            <span>💎</span>
            <h5>Quality Products</h5>
            <p>Beautiful products for every occasion.</p>
          </div>

          <div>
            <span>💰</span>
            <h5>Affordable Prices</h5>
            <p>Great products at reasonable prices.</p>
          </div>

          <div>
            <span>🚚</span>
            <h5>Easy Shopping</h5>
            <p>Simple ordering and convenient delivery.</p>
          </div>
        </div>
      </section>

    </div>
  );
}

export default Home;
