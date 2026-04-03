import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useState } from "react";

export default function ProductDetailsV2() {
  // ✅ Product List Dropdown
  const productList = [
    "HMI Electrical Panel",
    "PLC Panel",
    "MCC Panel",
    "Distribution Board",
    "MCB",
    "Wires",
    "Switchgears",
    "Industrial Panel",
    "Control Panel",
    "Solution Services",
  ];

  const [productName, setProductName] = useState("Solution Services");

  const [formData, setFormData] = useState({
    name: "",
    surname: "",
    email: "",
    phone: "",
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = () => {
    const phone = "919824844496"; // ✅ WhatsApp Number

    const message = `
🧠 Product Enquiry
Product: ${productName}
Name: ${formData.name}
Surname: ${formData.surname}
Phone: ${formData.phone}
Email: ${formData.email || "Not Provided"}
`;

    const whatsappURL = `https://wa.me/${phone}?text=${encodeURIComponent(
      message
    )}`;
    window.open(whatsappURL, "_blank");
  };

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <Navbar />

      <main className="flex flex-col md:flex-row justify-center items-center flex-grow px-6 md:px-20 py-12 gap-14 mt-16 md:mt-24">
        
        {/* Product Preview */}
        <div className="bg-white shadow-lg rounded-2xl p-6 w-full max-w-sm text-center border border-gray-200 hover:shadow-xl transition-all">
          <img
            src="/src/assets/categories/13.jpeg"
            alt={productName}
            className="w-64 h-64 object-contain mx-auto mb-4 rounded-xl"
          />
          <h2 className="text-2xl font-semibold text-gray-800">{productName}</h2>
        </div>

        {/* Enquiry Form */}
        <div className="bg-white shadow-lg rounded-2xl p-8 w-full max-w-md border border-gray-200">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-6">
            Enquiry Form
          </h2>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            className="space-y-4"
          >

            {/* ✅ Product Name Dropdown */}
            <select
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none"
              value={productName}
              onChange={(e) => setProductName(e.target.value)}
            >
              {productList.map((item, index) => (
                <option key={index} value={item}>
                  {item}
                </option>
              ))}
            </select>

            <input
              type="text"
              name="name"
              placeholder="Enter Your Name"
              value={formData.name}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none"
              required
            />

            <input
              type="text"
              name="surname"
              placeholder="Enter Your Surname"
              value={formData.surname}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none"
              required
            />

            <input
              type="tel"
              name="phone"
              placeholder="Enter Your Phone Number"
              value={formData.phone}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none"
              required
              pattern="[0-9]{10}"
              maxLength={10}
            />

            <input
              type="email"
              name="email"
              placeholder="Enter Your Gmail (optional)"
              value={formData.email}
              onChange={handleChange}
              className="w-full border border-gray-300 rounded-lg p-3 focus:ring-2 focus:ring-green-500 outline-none"
            />

            <div className="flex justify-center pt-3">
              <button
                type="submit"
                className="bg-green-600 hover:bg-green-700 text-white py-2 px-6 rounded-lg font-semibold transition-all"
              >
                Submit
              </button>
            </div>
          </form>
        </div>
      </main>

      <Footer />
    </div>
  );
}
