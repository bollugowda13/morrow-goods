import { memo, useCallback, useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";
import { ShoppingBag, ArrowRight, Plus, Search } from "lucide-react";
import useApi from "../hooks/useApi";
import { addToCart } from "../store";
import { imageUrl, formatPrice } from "../api";

const ProductCard = memo(function ProductCard({ product, onAdd, isAdmin }) {
  return (
    <article className="product-card">
      <div className="product-image">
        {product.image ? (
          <img src={imageUrl(product.image)} alt={product.name} />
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

  if (minPrice !== "") params.set("minPrice", minPrice);
  if (maxPrice !== "") params.set("maxPrice", maxPrice);

  const { data, loading, error } = useApi(
    `/products?${params.toString()}`
  );

  const { data: categoryData } = useApi("/products/categories");

  const handleAdd = useCallback(product => {
  dispatch(addToCart(product));

  setNotice({
    message: `${product.name} added to your bag`
  });
}, [dispatch]);

useEffect(() => {
  if (!notice) return;

  const timer = setTimeout(() => {
    setNotice(null);
  }, 4000);

  return () => clearTimeout(timer);
}, [notice]);

  return (
    <main>
      <section className="hero">
        <div className="hero-content">
          <span className="eyebrow">MORROW GOODS</span>

          <h1>Little things.<br />Better days.</h1>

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

        <div className="category-list">
          <button onClick={() => {
            setCategory("");
            setPage(1);
          }}>
            All products
          </button>

          {categoryData?.categories.map(item => (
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

        <div className="filters">
          <form onSubmit={event => {
            event.preventDefault();
            setSearch(searchInput);
            setPage(1);
          }}>
            <input
              value={searchInput}
              onChange={e => setSearchInput(e.target.value)}
              placeholder="Search products..."
            />
            <button aria-label="Search">
              <Search size={18} />
            </button>
          </form>

          <input
            type="number"
            min="0"
            placeholder="Min price"
            value={minPrice}
            onChange={e => {
              setMinPrice(e.target.value);
              setPage(1);
            }}
          />

          <input
            type="number"
            min="0"
            placeholder="Max price"
            value={maxPrice}
            onChange={e => {
              setMaxPrice(e.target.value);
              setPage(1);
            }}
          />

          <select value={sort} onChange={e => {
            setSort(e.target.value);
            setPage(1);
          }}>
            <option value="newest">Newest</option>
            <option value="price_asc">Price: Low to High</option>
            <option value="price_desc">Price: High to Low</option>
            <option value="name">Name: A–Z</option>
          </select>
        </div>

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
        {loading && <p>Loading products...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <>
            <p>{data?.total ?? 0} products</p>

            <div className="product-grid">
              {data?.products.map(product => (
                <ProductCard
                  key={product._id}
                  product={product}
                  onAdd={handleAdd}
                  isAdmin={user?.role === "admin"}
                />
              ))}
            </div>

            <div className="pagination">
              <button
                disabled={page === 1}
                onClick={() => setPage(p => p - 1)}
              >
                Previous
              </button>

              <span>Page {page} of {Math.max(1, data?.totalPages || 0)}</span>

              <button
                disabled={page >= (data?.totalPages || 1)}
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