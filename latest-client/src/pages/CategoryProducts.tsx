import { useEffect, useState, useMemo } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import API from "@/api/axios";

type CategoryType = {
  _id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  filters: string[];
};

type ProductType = {
  _id: string;
  name: string;
  price: number;
  productGroup: string;
  category: string;
  filterValues: Record<string, string>;
  images: string[];
  stock: number;
  availability?: string;
  shortDescription?: string;
  unit?: string;
  onSale?: boolean;
  saleDiscount?: number;
  hsnCode?: string;
  certifications?: string[];
  technicalSpecification?: string;
  quantityPricing?: any[];
};

const CategoryProducts = () => {
  const { category: slug } = useParams<{ category: string }>();
  const [categories, setCategories] = useState<CategoryType[]>([]);
  const [products, setProducts] = useState<ProductType[]>([]);
  const [currentCategory, setCurrentCategory] = useState<CategoryType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeFilters, setActiveFilters] = useState<Record<string, string>>({});
  const [openSections, setOpenSections] = useState<Record<string, boolean>>({});

  // ✅ Search input
  const [searchTerm, setSearchTerm] = useState("");
  // ✅ Debounced value used for API calls
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const extractNumbers = (v: any) => {
    if (!v) return null;
    let str = String(v).replace(/,/g, ".");
    str = str.replace(/[^0-9.]/g, "");
    const num = parseFloat(str);
    return isNaN(num) ? null : num;
  };

  const generateRanges = (values: number[]) => {
    if (values.length === 0) return [];
    const min = Math.min(...values);
    const max = Math.max(...values);
    const step = Math.max(5, Math.ceil((max - min) / 5));
    const ranges = [];
    let start = Math.floor(min);
    while (start < max) {
      const end = Math.min(start + step, max);
      ranges.push(`${start}-${end}`);
      start = end;
    }
    return ranges;
  };

  const getFilterKey = (filter: string): string => {
    const map: Record<string, string> = {
      brand: "Brand",
      power: "Capacity,kW",
      phase: "Phase",
      voltage: "Voltage",
      current: "Сurrent,A",
      weight: "Weight",
    };
    return map[filter] || filter.charAt(0).toUpperCase() + filter.slice(1);
  };

  const unitMap: Record<string, string> = {
    price: "₹",
    "Capacity,kW": "kW",
    "Сurrent,A": "A",
    Weight: "kg",
  };

  const getUnit = (filter: string): string => {
    if (filter === "price") return "₹";
    const key = getFilterKey(filter);
    return unitMap[key] || "";
  };

  const formatINR = (value: number): string => {
    return new Intl.NumberFormat("en-IN", {
      style: "currency",
      currency: "INR",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const displayRange = (range: string, filter: string): string => {
    const unit = getUnit(filter);
    if (unit === "₹") {
      const [min, max] = range.split("-").map(Number);
      return `${formatINR(min)}-${formatINR(max)}`;
    }
    const prefix = unit ? `${unit} ` : "";
    return `${prefix}${range}`;
  };

  const filterByRange = (value: any, range: string): boolean => {
    const num = extractNumbers(value);
    if (num === null) return false;
    const [minStr, maxStr] = range.split("-");
    const min = Number(minStr);
    const max = Number(maxStr);
    return num >= min && num <= max;
  };

  // ✅ Debounce searchTerm -> debouncedSearch
  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedSearch(searchTerm.trim());
    }, 400);

    return () => clearTimeout(handler);
  }, [searchTerm]);

  useEffect(() => {
    const fetchData = async () => {
      if (!slug) {
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        // Fetch categories
        const catRes = await API.get("/api/collections/categories-client");
        let allCategories: CategoryType[] = [];
        if (Array.isArray(catRes.data)) {
          allCategories = catRes.data.map((item: any) => ({
            ...item,
            _id: typeof item._id === "string" ? item._id : item._id?.$oid || "",
          }));
        } else if (Array.isArray(catRes.data?.data)) {
          allCategories = catRes.data.data.map((item: any) => ({
            ...item,
            _id: typeof item._id === "string" ? item._id : item._id?.$oid || "",
          }));
        }
        setCategories(allCategories);

        const current = allCategories.find((c) => c.slug === slug);
        if (!current) {
          setError(`Category with slug '${slug}' not found.`);
          setLoading(false);
          return;
        }
        setCurrentCategory(current);

        // ✅ Fetch products for the category + search (debounced)
        const prodRes = await API.get(
          `/api/collections/products?category=${encodeURIComponent(current.name)}&search=${encodeURIComponent(
            debouncedSearch
          )}`
        );

        let allProducts: ProductType[] = [];
        if (Array.isArray(prodRes.data)) {
          allProducts = prodRes.data.map((item: any) => ({
            ...item,
            _id: typeof item._id === "string" ? item._id : item._id?.$oid || "",
          }));
        } else if (Array.isArray(prodRes.data?.data)) {
          allProducts = prodRes.data.data.map((item: any) => ({
            ...item,
            _id: typeof item._id === "string" ? item._id : item._id?.$oid || "",
          }));
        }

        // Ensure only products belonging to the current category are kept
        const filteredByCategory = allProducts.filter((p) => 
          p.category.toLowerCase() === current.name.toLowerCase()
        || p.category.toLowerCase() === current.slug.toLowerCase()
      );

        console.log(`Fetched ${filteredByCategory.length} products for category '${current.name}'`);
        setProducts(filteredByCategory);

        // Initialize open sections
        const newOpen: Record<string, boolean> = { categories: true, productGroup: true };
        current.filters.forEach((f) => {
          newOpen[f] = true;
        });
        setOpenSections(newOpen);
      } catch (err) {
        console.error("Error fetching data:", err);
        setError("Failed to load category or products. Please try again.");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [slug, debouncedSearch]);

  // Reset filters when category changes
  useEffect(() => {
    setActiveFilters({});
    setSearchTerm("");
    setDebouncedSearch("");
  }, [slug]);

  const filterTypes = useMemo(() => {
    const types: Record<string, "numeric" | "categorical"> = {};
    if (currentCategory) {
      currentCategory.filters.forEach((f) => {
        if (f === "price") {
          types[f] = "numeric";
          return;
        }
        const key = getFilterKey(f);
        const vals = products.map((p) => p.filterValues?.[key]).filter(Boolean);
        if (vals.length === 0) {
          types[f] = "categorical";
          return;
        }
        const samples = vals.slice(0, 5);
        const allNum = samples.every((v) => extractNumbers(v) !== null);
        types[f] = allNum ? "numeric" : "categorical";
      });
    }
    return types;
  }, [products, currentCategory]);

  const filterOptions = useMemo(() => {
    const opts: Record<string, { type: "numeric" | "categorical"; options: string[] }> = {};
    if (currentCategory) {
      currentCategory.filters.forEach((f) => {
        const type = filterTypes[f] || "categorical";
        if (type === "categorical") {
          const values = products
            .map((p) => {
              if (f === "price") return String(p.price);
              const key = getFilterKey(f);
              return String(p.filterValues?.[key] || "");
            })
            .filter(Boolean);
          opts[f] = {
            type: "categorical",
            options: Array.from(new Set(values)).sort(),
          };
        } else {
          const nums = products
            .map((p) => {
              if (f === "price") return p.price;
              const key = getFilterKey(f);
              return extractNumbers(p.filterValues?.[key]);
            })
            .filter((n): n is number => n !== null);
          const ranges = generateRanges(nums);
          opts[f] = { type: "numeric", options: ranges };
        }
      });
    }
    return opts;
  }, [products, currentCategory, filterTypes]);

  const productGroups = useMemo(
    () => Array.from(new Set(products.map((p) => p.productGroup).filter(Boolean))).sort(),
    [products]
  );

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      if (activeFilters.productGroup && p.productGroup !== activeFilters.productGroup) return false;

      for (const [filter, selected] of Object.entries(activeFilters)) {
        if (!selected || filter === "productGroup") continue;
        if (!currentCategory?.filters.includes(filter)) continue;

        const isNum = filterTypes[filter] === "numeric";
        let value: any;

        if (filter === "price") value = p.price;
        else {
          const key = getFilterKey(filter);
          value = p.filterValues?.[key];
        }

        if (isNum) {
          if (!filterByRange(value, selected)) return false;
        } else {
          if (String(value || "").trim().toLowerCase() !== selected.toLowerCase()) return false;
        }
      }
      return true;
    });
  }, [products, activeFilters, currentCategory, filterTypes]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700 text-lg">
        Loading...
      </div>
    );
  }

  if (error || !currentCategory) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600 text-lg">
        {error || "Category not found."}
      </div>
    );
  }

  const clearFilter = (filterName: string) => {
    setActiveFilters((prev) => ({ ...prev, [filterName]: "" }));
  };

  const toggleSection = (section: string) => {
    setOpenSections((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  const imgSrc = (images: string[]) => {
    if (images && images.length > 0 && images[0]) {
      return `${API_BASE_URL}${images[0]}`;
    }
    return "https://via.placeholder.com/250x250.png?text=Product+Image";
  };

  const formatPrice = (price: number) => {
    return formatINR(price);
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-100 to-gray-200 text-gray-800">
      <Navbar />
      <section className="pt-24 pb-10 container mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{currentCategory.name}</h1>
        <p className="text-gray-700 max-w-3xl">{currentCategory.description}</p>
      </section>

      <section className="container mx-auto px-4 pb-20 grid grid-cols-12 gap-6 align-top">
        <div className="col-span-12 md:col-span-3 bg-white rounded-xl shadow-md p-4 border border-gray-200 h-max">
          {/* ✅ Search Bar (debounced API) */}
          <div className="mb-4">
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search products..."
              className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary"
            />
            {searchTerm.trim() && (
              <button className="text-sm text-blue-600 mt-1" onClick={() => setSearchTerm("")}>
                Clear Search
              </button>
            )}
          </div>

          {/* Selectable Categories Section */}
          <div className="">
            <button
              className="w-full text-left font-semibold text-lg py-2"
              onClick={() => toggleSection("categories")}
            >
              All Categories
            </button>
            {openSections.categories && (
              <div className="pl-2">
                {categories.map((c) => (
                  <label key={c._id || c.slug} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      name="categorySelect"
                      checked={slug === c.slug}
                      onChange={() => {}}
                    />
                    <Link
                      to={`/category/${c.slug}`}
                      className={`block flex-1 py-1 ${
                        slug === c.slug
                          ? "text-primary font-medium"
                          : "text-gray-600 hover:text-gray-900"
                      }`}
                    >
                      {c.name}
                    </Link>
                  </label>
                ))}
              </div>
            )}
          </div>

          {/* Product Groups Section */}
          {productGroups.length > 0 && (
            <div className="mt-4">
              <button
                className="w-full text-left font-semibold text-lg py-2"
                onClick={() => toggleSection("productGroup")}
              >
                Product Groups ({productGroups.length})
              </button>
              {openSections.productGroup && (
                <div className="pl-2">
                  {productGroups.map((pg, i) => (
                    <label key={i} className="flex items-center gap-2 mb-2">
                      <input
                        type="radio"
                        name="productGroup"
                        checked={activeFilters.productGroup === pg}
                        onChange={() => setActiveFilters((prev) => ({ ...prev, productGroup: pg }))}
                      />
                      <span>{pg}</span>
                    </label>
                  ))}
                  {activeFilters.productGroup && (
                    <button
                      className="text-sm text-blue-600 mt-1 block"
                      onClick={() => clearFilter("productGroup")}
                    >
                      Clear
                    </button>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Dynamic Filters */}
          {currentCategory.filters.map((filter) => {
            const opt = filterOptions[filter];
            if (!opt || opt.options.length === 0) return null;
            const sectionKey = filter;
            const label = filter.charAt(0).toUpperCase() + filter.slice(1);
            const unit = getUnit(filter);
            const displayLabel = unit ? `${label} (${unit})` : label;

            return (
              <div key={filter} className="mt-4">
                <button
                  className="w-full text-left font-semibold text-lg py-2"
                  onClick={() => toggleSection(sectionKey)}
                >
                  {displayLabel} ({opt.options.length})
                </button>
                {openSections[sectionKey] && (
                  <div className="pl-2 max-h-48 overflow-y-auto">
                    {opt.type === "categorical"
                      ? opt.options.map((u, i) => (
                          <label key={i} className="flex items-center gap-2 mb-2 block">
                            <input
                              type="radio"
                              name={filter}
                              checked={activeFilters[filter] === u}
                              onChange={() =>
                                setActiveFilters((prev) => ({ ...prev, [filter]: u }))
                              }
                            />
                            <span>{u}</span>
                          </label>
                        ))
                      : opt.options.map((r, i) => (
                          <label key={i} className="flex items-center gap-2 mb-2 block">
                            <input
                              type="radio"
                              name={filter}
                              checked={activeFilters[filter] === r}
                              onChange={() =>
                                setActiveFilters((prev) => ({ ...prev, [filter]: r }))
                              }
                            />
                            <span>{displayRange(r, filter)}</span>
                          </label>
                        ))}
                    {activeFilters[filter] && (
                      <button
                        className="text-sm text-blue-600 mt-1 block"
                        onClick={() => clearFilter(filter)}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>

        <div className="col-span-12 md:col-span-9">
          <div className="mb-4 text-sm text-gray-600">Showing {filteredProducts.length}</div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">
            {filteredProducts.map((product) => (
              <div
                key={product._id}
                className="bg-white p-4 rounded-xl shadow-md hover:shadow-xl transition border border-gray-200"
              >
                <div className="w-full h-40 flex items-center justify-center overflow-hidden rounded-md mb-4">
                  <img
                    src={imgSrc(product.images)}
                    alt={product.name}
                    className="object-contain w-full h-full"
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 truncate mb-1">
                  {product.name}
                </h3>
                <p className="text-sm text-gray-600">Group: {product.productGroup || "N/A"}</p>
                <p className="text-sm text-gray-600">
                  Brand: {product.filterValues?.Brand || "N/A"}
                </p>
                <p className="text-primary font-bold mt-2">{formatPrice(product.price)}</p>
                {product.onSale && product.saleDiscount > 0 && (
                  <p className="text-xs text-green-600 mt-1">Sale: {product.saleDiscount}% off</p>
                )}
                <p className="text-xs text-gray-500 mt-1">
                  Stock: {product.stock} {product.unit || "units"}
                </p>
                {product.availability && (
                  <p className="text-xs text-gray-500 mt-1 capitalize">{product.availability}</p>
                )}
                <Link
                  to={slug == "service-&-support" ? "/enquiry-form" : `/product/${product._id}`}
                  className="mt-3 w-full bg-primary text-white py-2 rounded-lg text-sm hover:bg-primary/90 transition block text-center"
                >
                  View Details
                </Link>
              </div>
            ))}

            {filteredProducts.length === 0 && (
              <div className="col-span-full text-center py-12">
                <p className="text-gray-600 text-lg">No products match your filters.</p>
                <button
                  onClick={() => setActiveFilters({})}
                  className="mt-4 bg-primary text-white px-4 py-2 rounded-lg hover:bg-primary/90 transition"
                >
                  Clear All Filters
                </button>
              </div>
            )}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
};

export default CategoryProducts;
