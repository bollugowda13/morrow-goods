import { memo, useCallback, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, ArrowRight, Plus, Search } from "lucide-react";
import useApi from "../hooks/useApi";
import { addToCart } from "../store";
import { imageUrl, formatPrice } from "../api";

const ProductCard = memo(function ProductCard({
  product,
  onAdd,
  isAdmin
}) {
  return (
    <article className="product-card">
      <div className="product-image">
        {product.image ? (
          <img
            src={imageUrl(product.image)}
            alt={product.name}
          />
        ) : (
          <ShoppingBag size={40} />
        )}
      </div>

      <div className="product-info">
        <small>{product.category}</small>
        <h3>{product.name}</h3>
        <p>{product.description}</p>

        <div className="product-bottom">
          <strong>{formatPrice(product.price)}</strong>

          <button
            onClick={() => onAdd(product)}
            disabled={product.stock === 0 || isAdmin}
          >
            <Plus size={18} />
            {product.stock === 0 ? "Sold out" : "Add to bag"}
          </button>
        </div>

        <small>{product.stock} available</small>
      </div>
    </article>
  );
});

export default function Shop() {
  const dispatch = useDispatch();
  const user = useSelector(state => state.auth.user);

  const [searchInput, setSearchInput] = useState("");
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("");

  const [minPrice, setMinPrice] = useState("");
  const [maxPrice, setMaxPrice] = useState("");

  const [minPriceInput, setMinPriceInput] = useState("");
  const [maxPriceInput, setMaxPriceInput] = useState("");

  const [filterError, setFilterError] = useState("");
  const [sort, setSort] = useState("newest");
  const [page, setPage] = useState(1);
  const [notice, setNotice] = useState(null);

  const params = new URLSearchParams({
    search,
    category,
    sort,
    page,
    limit: 8
  });

  if (minPrice !== "") {
    params.set("minPrice", minPrice);
  }

  if (maxPrice !== "") {
    params.set("maxPrice", maxPrice);
  }

  const { data, loading, error } = useApi(
    `/products?${params.toString()}`
  );

  const { data: categoryData } = useApi(
    "/products/categories"
  );

  // Add product to shopping bag
  const handleAdd = useCallback(product => {
    dispatch(addToCart(product));

    setNotice({
      message: `${product.name} added to your bag`
    });
  }, [dispatch]);

  // Automatically close cart notification
  useEffect(() => {
    if (!notice) return;

    const timer = setTimeout(() => {
      setNotice(null);
    }, 4000);

    return () => clearTimeout(timer);
  }, [notice]);

  // Apply price filters only when submitted
  function applyPriceFilters(event) {
    event.preventDefault();
    setFilterError("");

    if (
      minPriceInput !== "" &&
      maxPriceInput !== "" &&
      Number(minPriceInput) > Number(maxPriceInput)
    ) {
      setFilterError(
        "Minimum price cannot exceed maximum price."
      );
      return;
    }

    setMinPrice(minPriceInput);
    setMaxPrice(maxPriceInput);
    setPage(1);
  }

  // Reset price filters
  function clearPriceFilters() {
    setMinPriceInput("");
    setMaxPriceInput("");
    setMinPrice("");
    setMaxPrice("");
    setFilterError("");
    setPage(1);
  }

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">MORROW GOODS</span>

          <h1>
            Little things.<br />
            Better days.
          </h1>

          <p>
            Thoughtfully selected essentials for your everyday life.
            Discover products made for the way you live.
          </p>

          <a href="#products" className="hero-button">
            Shop the collection <ArrowRight size={18} />
          </a>
        </div>

        <div className="hero-art">
          <img
            src="/morrow-hero.png"
            alt="Morrow Goods everyday lifestyle essentials"
          />
        </div>
      </section>

      <section className="shop-section" id="products">
        <span className="eyebrow">THE COLLECTION</span>
        <h2>Find your everyday.</h2>

        {/* Product categories */}
        <div className="category-list">
          <button
            onClick={() => {
              setCategory("");
              setPage(1);
            }}
          >
            All products
          </button>

          {categoryData?.categories?.map(item => (
            <button
              key={item}
              onClick={() => {
                setCategory(item);
                setPage(1);
              }}
            >
              {item}
            </button>
          ))}
        </div>

        {/* Search and filters */}
        <div className="filters">
          <form
            onSubmit={event => {
              event.preventDefault();
              setSearch(searchInput);
              setPage(1);
            }}
          >
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search products..."
              aria-label="Search products"
            />

            <button type="submit" aria-label="Search">
              <Search size={18} />
            </button>
          </form>

          {/* Price filter */}
          <form
            className="price-filter"
            onSubmit={applyPriceFilters}
          >
            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Min ₹"
              aria-label="Minimum price"
              value={minPriceInput}
              onChange={e => {
                setMinPriceInput(e.target.value);
                setFilterError("");
              }}
            />

            <input
              type="number"
              min="0"
              step="0.01"
              placeholder="Max ₹"
              aria-label="Maximum price"
              value={maxPriceInput}
              onChange={e => {
                setMaxPriceInput(e.target.value);
                setFilterError("");
              }}
            />

            <button type="submit" disabled={loading}>
              Apply filters
            </button>

            <button
              type="button"
              className="clear-filter-button"
              onClick={clearPriceFilters}
            >
              Clear
            </button>
          </form>

          {/* Sorting */}
          <select
            value={sort}
            aria-label="Sort products"
            onChange={e => {
              setSort(e.target.value);
              setPage(1);
            }}
          >
            <option value="newest">Newest</option>
            <option value="price_asc">
              Price: Low to High
            </option>
            <option value="price_desc">
              Price: High to Low
            </option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>

        {/* Filter validation */}
        {filterError && (
          <p className="error" role="alert">
            {filterError}
          </p>
        )}

        {/* Shopping bag notification */}
        {notice && (
          <div className="cart-toast" role="status">
            <div>
              <strong>✓ Added to your bag</strong>
              <p>{notice.message}</p>
              <Link to="/cart">View Bag →</Link>
            </div>

            <button
              onClick={() => setNotice(null)}
              aria-label="Close notification"
            >
              ×
            </button>
          </div>
        )}

        {/* Initial loading */}
        {loading && !data && (
          <p>Loading products...</p>
        )}

        {/* API errors */}
        {error && (
          <p className="error" role="alert">{error}</p>
        )}

        {/* Keep existing products visible during updates */}
        {data && (
          <>
            <p className="catalog-status" aria-live="polite">
              {data.total ?? 0}{" "}
              {data.total === 1 ? "product" : "products"}

              {loading && (
                <span className="updating-text">
                  {" "} · Updating...
                </span>
              )}
            </p>

            <div
              className="product-grid"
              aria-busy={loading}
            >
              {data.products?.map(product => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAdd={handleAdd}
                  isAdmin={user?.role === "admin"}
                />
              ))}
            </div>

            {!loading && !error && data.products?.length === 0 && (
              <div className="empty-products">
                <ShoppingBag size={40} />
                <h3>No products found</h3>
                <p>Try adjusting your search or price filters.</p>
              </div>
            )}

            {/* Pagination */}
            <div className="pagination">
              <button
                disabled={loading || page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>

              <span>
                Page {data.page ?? page} of{" "}
                {Math.max(1, data.totalPages || 0)}
              </span>

              <button
                disabled={
                  loading ||
                  page >= (data.totalPages || 1)
                }
                onClick={() => setPage(p => p + 1)}
              >
                Next
              </button>
            </div>
          </>
        )}
      </section>
    </main>
  );
}