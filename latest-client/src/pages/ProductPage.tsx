import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import API from "@/api/axios";
import { Minus, Plus, X } from "lucide-react";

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

const ProductPage = () => {
  const { id } = useParams<{ id: string }>();
  const [product, setProduct] = useState<ProductType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState(0);
  const [quantity, setQuantity] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");

  const formatPrice = (price: number): string => {
    return `₹${price.toLocaleString("en-IN", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`;
  };

  const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
  const imgSrc = (imagePath: string) => {
  if (!imagePath) {
    return "https://placehold.co/600x400?text=Image+Not+Availible"
  }

  if (
    imagePath.startsWith("blob:") ||
    imagePath.startsWith("http://") ||
    imagePath.startsWith("https://")
  ) {
    return imagePath
  }

  return `${API_BASE_URL}${imagePath}`
  }


  useEffect(() => {
    const fetchProduct = async () => {
      if (!id) {
        setError("Product ID is missing.");
        setLoading(false);
        return;
      }
      setLoading(true);
      setError(null);
      try {
        const res = await API.get(`/api/collections/products/${id}`);
        let fetchedProduct: ProductType;
        if (res.data) {
          fetchedProduct = {
            ...res.data,
            _id: res.data._id?.$oid || res.data._id || id,
          };
        } else {
          throw new Error("Invalid response");
        }
        console.log("Fetched Product:", fetchedProduct);
        setProduct(fetchedProduct);
        
        setSelectedImage(0);
      } catch (err) {
        console.error("Error fetching product:", err);
        setError("Failed to load product details. Please try again.");
      } finally {
        setLoading(false);
      }
    };
    fetchProduct();
  }, [id]);

  const increaseQty = () => setQuantity(quantity + 1);
  const decreaseQty = () => quantity > 1 && setQuantity(quantity - 1);

  const handleSubmit = () => {
    if (!name.trim() || !surname.trim()) {
      alert("Please fill in required fields (Name and Surname)");
      return;
    }

    const total = product!.price * quantity;
    const message = `🛒 *New Order Request*\n\n👤 Name: ${name} ${surname}\n📧 Email: ${
      email || "Not provided"
    }\n\n📦 Product: ${product!.name}\n💰 Price: ${formatPrice(product!.price)}\n🔢 Quantity: ${quantity} ${product!.unit || "units"}\n💵 Total: ${formatPrice(total)}`;

    const whatsappURL = `https://wa.me/919824444496?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappURL, "_blank");
    setIsModalOpen(false);
    setName("");
    setSurname("");
    setEmail("");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center text-gray-700 text-lg">
        Loading product details...
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="min-h-screen flex items-center justify-center text-red-600 text-lg">
        {error || "Product not found."}
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-100 to-gray-200 text-gray-800">
      <Navbar />
      <section className="pt-24 pb-20 container mx-auto px-4">
        {/* Breadcrumb */}
        <div className="text-sm breadcrumbs mb-6">
          <ul>
            <li>
              <Link to="/" className="text-gray-600 hover:text-primary">
                Home
              </Link>
            </li>
            <li>
              <Link to={`/category/${product.category.toLowerCase().replace(/\s+/g, '-')}`} className="text-gray-600 hover:text-primary">
                {product.category}
              </Link>
            </li>
            <li className="text-gray-900">{product.name}</li>
          </ul>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Image Gallery */}
          <div className="space-y-4">
            <div className="w-full h-96 lg:h-full flex items-center justify-center overflow-hidden rounded-xl bg-white shadow-md">
              <img
                src={imgSrc(product?.images?.[selectedImage])}
                alt={product.name}
                className="object-contain max-h-full"
              />
            </div>
            {product?.images?.length > 1 && (
              <div className="grid grid-cols-4 gap-4">
                {product.images.map((img, index) => (
                  <button
                    key={index}
                    onClick={() => setSelectedImage(index)}
                    className={`overflow-hidden rounded-lg border-2 ${
                      selectedImage === index ? "border-primary" : "border-gray-300"
                    }`}
                  >
                    <img
                      src={imgSrc(img)}
                      alt={`${product.name} thumbnail ${index + 1}`}
                      className="object-cover w-full h-24"
                    />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Product Details */}
          <div className="space-y-6">
            <h1 className="text-4xl font-bold text-gray-900">{product.name}</h1>

            <div className="flex items-center gap-4">
              <p className="text-3xl font-bold text-primary">{formatPrice(product.price)}</p>
              {product.onSale && product.saleDiscount && (
                <span className="bg-green-100 text-green-800 px-3 py-1 rounded-full text-sm font-medium">
                  {product.saleDiscount}% off
                </span>
              )}
            </div>

            {product.shortDescription && (
              <p className="text-lg text-gray-700">{product.shortDescription}</p>
            )}

            <div className="space-y-2">
              <p className="text-sm text-gray-600">
                <span className="font-medium">Group:</span> {product.productGroup || "N/A"}
              </p>
              <p className="text-sm text-gray-600">
                <span className="font-medium">Stock:</span> {product.stock} {product.unit || "units"}
              </p>
              {product.availability && (
                <p className="text-sm text-gray-600 capitalize">
                  <span className="font-medium">Availability:</span> {product.availability}
                </p>
              )}
            </div>

            {/* Quantity Selector and Add to Cart */}
            <div className="flex items-center gap-4">
              <div className="flex items-center border rounded-lg overflow-hidden">
                <button
                  onClick={decreaseQty}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200"
                >
                  <Minus size={16} />
                </button>
                <span className="px-4">{quantity}</span>
                <button
                  onClick={increaseQty}
                  className="px-3 py-2 bg-gray-100 hover:bg-gray-200"
                >
                  <Plus size={16} />
                </button>
              </div>
              <button
                onClick={() => setIsModalOpen(true)}
                className="bg-primary hover:bg-primary/90 text-white font-medium px-6 py-2.5 rounded-lg shadow transition"
              >
                Add to Cart
              </button>
            </div>

            {/* Features */}
            {/* <div className="grid grid-cols-2 gap-3 text-sm text-gray-700">
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <span className="w-4 h-4 bg-green-600 rounded text-white flex items-center justify-center text-xs">✓</span> 100% Original
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <span className="w-4 h-4 bg-blue-600 rounded text-white flex items-center justify-center text-xs">↻</span> 30 Days Return
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <span className="w-4 h-4 bg-orange-600 rounded text-white flex items-center justify-center text-xs">🚚</span> Free Shipping
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <span className="w-4 h-4 bg-yellow-500 rounded text-white flex items-center justify-center text-xs">★</span> Buyer Protection
              </div>
            </div> */}

            {/* Filter Values (Specifications) */}
            {Object.entries(product.filterValues).length > 0 && (
              <div className="border-t pt-6">
                <h3 className="text-xl font-semibold mb-4">Specifications</h3>
                <dl className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {Object.entries(product.filterValues).map(([key, value]) => (
                    <div key={key}>
                      <dt className="font-medium text-gray-700">{key}</dt>
                      <dd className="text-gray-900">{value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}

            {product.technicalSpecification && (
              <div className="border-t pt-6">
                <h3 className="text-xl font-semibold mb-4">Technical Specification</h3>
                <p className="whitespace-pre-wrap text-gray-700">{product.technicalSpecification}</p>
              </div>
            )}
          </div>
        </div>
      </section>

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 bg-black/50 flex justify-center items-center z-50">
          <div className="bg-white rounded-2xl p-6 w-96 relative shadow-lg">
            <button
              onClick={() => setIsModalOpen(false)}
              className="absolute top-3 right-3 text-gray-500 hover:text-gray-800"
            >
              <X size={20} />
            </button>

            <h2 className="text-xl font-semibold text-gray-800 mb-4">
              Enter Your Details
            </h2>

            <div className="space-y-3">
              <div>
                <label className="text-sm text-gray-600">Name *</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Enter your name"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Surname *</label>
                <input
                  type="text"
                  className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Enter your surname"
                  value={surname}
                  onChange={(e) => setSurname(e.target.value)}
                  required
                />
              </div>

              <div>
                <label className="text-sm text-gray-600">Email (Optional)</label>
                <input
                  type="email"
                  className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-primary outline-none"
                  placeholder="Enter your email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setIsModalOpen(false)}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300"
              >
                Close
              </button>
              <button
                onClick={handleSubmit}
                className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 transition"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
};

export default ProductPage;