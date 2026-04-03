import { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import API from "@/api/axios";

type SpecRow = {
  values: Record<string, string | number>;
};

type ProductGroupType = {
  id: string;
  seriesName: string;
  description: string;
  specTableColumns: string[];
  specTableRows: SpecRow[];
};

function useQuery() {
  return new URLSearchParams(useLocation().search);
}

const ProductGroupDetails = () => {
  const query = useQuery();
  const id = query.get("id");

  const [group, setGroup] = useState<ProductGroupType | null>(null);
  const [loading, setLoading] = useState(true);

  const [brandFilter, setBrandFilter] = useState("");
  const [priceFilter, setPriceFilter] = useState("");
  const [capacityFilter, setCapacityFilter] = useState("");
  const [currentFilter, setCurrentFilter] = useState("");
  const [weightFilter, setWeightFilter] = useState("");

  const [open, setOpen] = useState({
    brand: true,
    price: true,
    capacity: false,
    current: false,
    weight: false
  });

  const extractNumbers = (v: any) => {
    if (!v) return null;
    const num = parseFloat(String(v).replace(/[^0-9.]/g, ""));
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
      const end = start + step;
      ranges.push(`${start}-${end}`);
      start = end;
    }
    return ranges;
  };

  useEffect(() => {
    const fetchGroup = async () => {
      try {
        const res = await API.get(`/api/product-groups/${id}`);
        const data = res.data?.data;

        const formatted: ProductGroupType = {
          id: data._id,
          seriesName: data.seriesName,
          description: data.description,
          specTableColumns: data.specTableColumns || [],
          specTableRows: data.specTableRows || []
        };

        setGroup(formatted);
      } catch (err) {
        console.error("Error:", err);
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchGroup();
  }, [id]);

  if (loading || !group) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700 text-lg">
        Loading...
      </div>
    );
  }

  const rows = group.specTableRows;

  const brandList = Array.from(
    new Set(rows.map(r => String(r.values["Brand"] || "")))
  ).filter(Boolean);

  const priceList = rows.map(r => extractNumbers(r.values["Price"]));
  const capacityList = rows.map(r => extractNumbers(r.values["Capacity,kW"]));
  const currentList = rows.map(r => extractNumbers(r.values["Сurrent,A"]));
  const weightList = rows.map(r => extractNumbers(r.values["Weight"]));

  const priceRanges = generateRanges(priceList.filter(Boolean) as number[]);
  const capacityRanges = generateRanges(capacityList.filter(Boolean) as number[]);
  const currentRanges = generateRanges(currentList.filter(Boolean) as number[]);
  const weightRanges = generateRanges(weightList.filter(Boolean) as number[]);

  const filterByRange = (value: any, range: string) => {
    const num = extractNumbers(value);
    if (!num) return false;
    const [min, max] = range.split("-").map(Number);
    return num >= min && num <= max;
  };

  const filteredRows = rows.filter(r => {
    const p = r.values;

    if (brandFilter && String(p["Brand"]) !== brandFilter) return false;
    if (priceFilter && !filterByRange(p["Price"], priceFilter)) return false;
    if (capacityFilter && !filterByRange(p["Capacity,kW"], capacityFilter)) return false;
    if (currentFilter && !filterByRange(p["Сurrent,A"], currentFilter)) return false;
    if (weightFilter && !filterByRange(p["Weight"], weightFilter)) return false;

    return true;
  });

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-100 to-gray-200 text-gray-800">

      <section className="pt-24 pb-10 container mx-auto px-4">
        <h1 className="text-4xl font-bold text-gray-900 mb-4">{group.seriesName}</h1>
        <p className="text-gray-700 max-w-3xl">{group.description}</p>
      </section>

      <section className="container mx-auto px-4 pb-20 grid grid-cols-12 gap-6 align-top">

        <div className="col-span-12 md:col-span-3 bg-white rounded-xl shadow-md p-4 border border-gray-200 h-max">

          <div className="">
            <button
              className="w-full text-left font-semibold text-lg py-2"
              onClick={() => setOpen({ ...open, brand: !open.brand })}
            >
              Brand
            </button>
            {open.brand && (
              <div className="pl-2">
                {brandList.map((b, i) => (
                  <label key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      checked={brandFilter === b}
                      onChange={() => setBrandFilter(b)}
                    />
                    <span>{b}</span>
                  </label>
                ))}
                <button className="text-sm text-blue-600 mt-1" onClick={() => setBrandFilter("")}>
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              className="w-full text-left font-semibold text-lg py-2"
              onClick={() => setOpen({ ...open, price: !open.price })}
            >
              Price
            </button>
            {open.price && (
              <div className="pl-2">
                {priceRanges.map((range, i) => (
                  <label key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      checked={priceFilter === range}
                      onChange={() => setPriceFilter(range)}
                    />
                    <span>₹{range}</span>
                  </label>
                ))}
                <button className="text-sm text-blue-600 mt-1" onClick={() => setPriceFilter("")}>
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              className="w-full text-left font-semibold text-lg py-2"
              onClick={() => setOpen({ ...open, capacity: !open.capacity })}
            >
              Capacity (kW)
            </button>
            {open.capacity && (
              <div className="pl-2">
                {capacityRanges.map((range, i) => (
                  <label key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      checked={capacityFilter === range}
                      onChange={() => setCapacityFilter(range)}
                    />
                    <span>{range} kW</span>
                  </label>
                ))}
                <button className="text-sm text-blue-600 mt-1" onClick={() => setCapacityFilter("")}>
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              className="w-full text-left font-semibold text-lg py-2"
              onClick={() => setOpen({ ...open, current: !open.current })}
            >
              Current (A)
            </button>
            {open.current && (
              <div className="pl-2">
                {currentRanges.map((range, i) => (
                  <label key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      checked={currentFilter === range}
                      onChange={() => setCurrentFilter(range)}
                    />
                    <span>{range} A</span>
                  </label>
                ))}
                <button className="text-sm text-blue-600 mt-1" onClick={() => setCurrentFilter("")}>
                  Clear
                </button>
              </div>
            )}
          </div>

          <div className="mt-4">
            <button
              className="w-full text-left font-semibold text-lg py-2"
              onClick={() => setOpen({ ...open, weight: !open.weight })}
            >
              Weight
            </button>
            {open.weight && (
              <div className="pl-2">
                {weightRanges.map((range, i) => (
                  <label key={i} className="flex items-center gap-2 mb-2">
                    <input
                      type="radio"
                      checked={weightFilter === range}
                      onChange={() => setWeightFilter(range)}
                    />
                    <span>{range} kg</span>
                  </label>
                ))}
                <button className="text-sm text-blue-600 mt-1" onClick={() => setWeightFilter("")}>
                  Clear
                </button>
              </div>
            )}
          </div>

        </div>

        <div className="col-span-12 md:col-span-9 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-8">

          {filteredRows.map((item, i) => {
            const product = item.values;
            const placeholder = "https://via.placeholder.com/250x250.png?text=Product+Image";
            const name = product["Product Name"] || "Unknown Product";
            const price = product["Price"] || "NA";
            const brand = product["Brand"] || "NA";
            const stock = product["Stock"] || "NA";
            const category = product["Category"] || "Unknown";

            return (
              <div
                key={i}
                className="bg-white p-4 rounded-xl shadow-md hover:shadow-xl transition border border-gray-200"
              >
                <div className="w-full h-40 flex items-center justify-center overflow-hidden rounded-md mb-4">
                  <img src={placeholder} alt={String(name)} className="object-contain w-full h-full" />
                </div>

                <h3 className="text-lg font-semibold text-gray-800 truncate mb-1">{name}</h3>
                <p className="text-sm text-gray-600">Brand: {brand}</p>
                <p className="text-sm text-gray-600">Category: {category}</p>

                <p className="text-primary font-bold mt-2">₹ {price}</p>
                <p className="text-xs text-gray-500 mt-1">In Stock: {stock}</p>

                <button className="mt-3 w-full bg-primary text-white py-2 rounded-lg text-sm hover:bg-primary/90 transition">
                  View Details
                </button>
              </div>
            );
          })}

          {filteredRows.length === 0 && (
            <p className="text-gray-600 col-span-full text-center text-lg">
              No products match your filters.
            </p>
          )}

        </div>
      </section>

      <Footer />
    </div>
  );
};

export default ProductGroupDetails;
