import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useState } from "react";
import {
  Star,
  Minus,
  Plus,
  Download,
  Truck,
  ShieldCheck,
  RotateCcw,
  X,
} from "lucide-react";
import { useLocation, useParams, useNavigate } from "react-router-dom";

const ProductDetails = () => {
  const [quantity, setQuantity] = useState(1);
  const { id } = useParams();
  const location = useLocation();
  const navigate = useNavigate();

  // ✅ Modal form states
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [name, setName] = useState("");
  const [surname, setSurname] = useState("");
  const [email, setEmail] = useState("");

  // ✅ Get product data
  const product = location.state?.product;

  if (!product) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center text-gray-700">
        <h1 className="text-3xl font-bold mb-2">404 - Product Not Found</h1>
        <p className="mb-4">No product found for ID: {id}</p>
        <button
          onClick={() => navigate("/category/wires")}
          className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700"
        >
          Go Back
        </button>
      </div>
    );
  }

  const increaseQty = () => setQuantity(quantity + 1);
  const decreaseQty = () => quantity > 1 && setQuantity(quantity - 1);

  // ✅ Handle form submit (WhatsApp)
  const handleSubmit = () => {
    if (!name.trim() || !surname.trim()) {
      alert("Please fill in required fields (Name and Surname)");
      return;
    }

    const message = `🛒 *New Order Request*\n\n👤 Name: ${name} ${surname}\n📧 Email: ${
      email || "Not provided"
    }\n\n📦 Product: ${product.name}\n💰 Price: ${product.price}\n🔢 Quantity: ${quantity}\n💵 Total: ${
      parseFloat(product.price.replace(/[₹,]/g, "")) * quantity
    } ₹`;

    const whatsappURL = `https://wa.me/919824444496?text=${encodeURIComponent(
      message
    )}`;

    window.open(whatsappURL, "_blank");
    setIsModalOpen(false);
  };

  return (
    <div className="min-h-screen bg-gray-50 text-gray-800">
      <div className="container mx-auto pt-28 pb-16 px-4 md:px-8">
        <p className="text-sm text-gray-500 mb-4">
          Home / Wires & Cables / <span className="text-gray-800">{product.name}</span>
        </p>

        <div className="grid md:grid-cols-2 gap-8 bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
          {/* Left Side */}
          <div className="flex flex-col items-center">
            <img
              src={product.image}
              alt={product.name}
              className="w-64 h-64 object-contain"
            />
            <p className="text-xs text-gray-500 mt-2">Image for reference</p>
          </div>

          {/* Right Side */}
          <div>
            <h1 className="text-2xl font-semibold text-gray-900 mb-1">
              {product.name}
            </h1>
            <div className="flex items-center mb-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <Star
                  key={i}
                  size={16}
                  className={`${
                    i < Math.round(product.rating)
                      ? "text-yellow-400"
                      : "text-gray-300"
                  }`}
                  fill={i < Math.round(product.rating) ? "currentColor" : "none"}
                />
              ))}
              <span className="ml-2 text-sm text-gray-500">
                {product.rating} ★
              </span>
            </div>

            <p className="text-2xl font-bold text-green-600 mb-2">
              {product.price}
            </p>

            <div className="flex items-center space-x-4 mb-5">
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
                className="bg-green-600 hover:bg-green-700 text-white font-medium px-6 py-2.5 rounded-lg shadow"
              >
                Add to Cart
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm text-gray-700">
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <ShieldCheck size={18} className="text-green-600" /> 100% Original
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <RotateCcw size={18} className="text-blue-600" /> 30 Days Return
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <Truck size={18} className="text-orange-600" /> Free Shipping
              </div>
              <div className="flex items-center gap-2 bg-gray-50 p-2 rounded-md border border-gray-100">
                <Star size={18} className="text-yellow-500" /> Buyer Protection
              </div>
            </div>
          </div>
        </div>

        {/* Datasheet */}
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 mt-10 p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-semibold text-gray-800">Technical Datasheet</h2>
            <button className="flex items-center gap-2 text-blue-600 text-sm hover:underline">
              <Download size={16} /> Download Datasheet
            </button>
          </div>

          <table className="w-full border text-sm">
            <tbody>
              <tr className="border-t">
                <td className="p-2 font-medium text-gray-700 w-1/3 bg-gray-50">
                  Brand
                </td>
                <td className="p-2 text-gray-600">Finolex</td>
              </tr>
              <tr className="border-t">
                <td className="p-2 font-medium text-gray-700 bg-gray-50">
                  Category
                </td>
                <td className="p-2 text-gray-600">Wires & Cables</td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* ✅ MODAL START */}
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
                  className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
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
                  className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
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
                  className="w-full border rounded-lg px-3 py-2 mt-1 focus:ring-2 focus:ring-blue-500 outline-none"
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
                className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700"
              >
                Submit
              </button>
            </div>
          </div>
        </div>
      )}
      {/* ✅ MODAL END */}

      <Footer />
    </div>
  );
};

export default ProductDetails;
