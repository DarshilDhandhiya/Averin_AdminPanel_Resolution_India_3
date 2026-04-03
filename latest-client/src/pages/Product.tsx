import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";

const categories = [
  {
    name: "Wires and Cables",
    image: "/src/assets/categories/1.jpg",
    color: "from-yellow-100 to-yellow-200",
  },
  {
    name: "Switchgears",
    image: "/src/assets/categories/2.jpg",
    color: "from-rose-100 to-rose-200",
  },
  {
    name: "Industrial Motors",
    image: "/src/assets/categories/3.jpg",
    color: "from-green-100 to-green-200",
  },
  {
    name: "Gearboxes",
    image: "/src/assets/categories/4.jpg",
    color: "from-cyan-100 to-cyan-200",
  },
  {
    name: "Gear Head",
    image: "/src/assets/categories/5.jpg",
    color: "from-indigo-100 to-indigo-200",
  },
  {
    name: "Lubricants & Oils",
    image: "/src/assets/categories/6.jpg",
    color: "from-emerald-100 to-emerald-200",
  },
  {
    name: "LED Lighting",
    image: "/src/assets/categories/7.jpg",
    color: "from-sky-100 to-sky-200",
  },
  {
    name: "Solar",
    image: "/src/assets/categories/8.jpg",
    color: "from-amber-100 to-amber-200",
  },
  {
    name: "Bearings",
    image: "/src/assets/categories/9.jpg",
    color: "from-gray-100 to-gray-200",
  },
  {
    name: "Pneumatics",
    image: "/src/assets/categories/10.jpg",
    color: "from-violet-100 to-violet-200",
  },
  {
    name: "Fans",
    image: "/src/assets/categories/11.jpg",
    color: "from-orange-100 to-orange-200",
  },
  {
    name: "Lugs & Glands",
    image: "/src/assets/categories/12.jpg",
    color: "from-red-100 to-red-200",
  },
];

const Categories = () => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-100 to-gray-200 text-gray-800">

      {/* ✨ Header Section */}
      <section className="text-center pt-28 pb-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 opacity-10 blur-3xl"></div>
        <h1 className="text-5xl font-extrabold text-gray-900 mb-3 tracking-tight">
          Categories
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Explore our wide range of industrial products from trusted global
          brands — all in one place.
        </p>
      </section>

      {/* 🧱 Categories Grid */}
      <section className="container mx-auto px-4 pb-24 pt-8">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {categories.map((cat, index) => (
            <div
              key={index}
              className={`group relative bg-gradient-to-br ${cat.color} rounded-2xl shadow-lg hover:shadow-2xl border border-transparent hover:border-primary/20 transition-all duration-500 overflow-hidden`}
            >
              <div className="flex flex-col items-center p-6 text-center">
                <div className="w-28 h-28 mb-4 rounded-xl overflow-hidden bg-white flex items-center justify-center shadow-md">
                  <img
                    src={cat.image}
                    alt={cat.name}
                    className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary transition">
                  {cat.name}
                </h3>
              </div>

              {/* subtle hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-white/30 blur-2xl"></div>
            </div>
          ))}
        </div>
      </section>

      {/* 🌐 Footer */}
      <Footer />
    </div>
  );
};

export default Categories;
