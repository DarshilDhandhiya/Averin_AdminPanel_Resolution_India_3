import { Link } from "react-router-dom";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import API from "@/api/axios";

type CategoriesType = {
  name: string;
  slug: string;
  image: string;
  color: string;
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
 
 


const Categories = () => {
  const [categories, setCategories] = useState<CategoriesType[]>([]);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const res = await API.get(`/api/collections/categories-client`);

        // Ensure backend data is an array
        const rawData: unknown[] = Array.isArray(res.data) ? res.data : [];
  
        // Map backend data to frontend type
        const mapped: CategoriesType[] = rawData.map((item: any) => ({
          name: item.name,
          slug: item.slug, // Ensure lowercase for consistency
          image: `${API_BASE_URL}${item.image}`, // Use template literal for clarity
          color: "#a7a7a7", // Consider making this dynamic if backend provides it
        }));

        setCategories(mapped);
      } catch (err) {
        console.error("Error fetching categories:", err);
      }
    };

    fetchCategories();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-100 to-gray-200 text-gray-800">
 
      {/* ✨ Header Section */}
      <section className="text-center pt-28 pb-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 opacity-10 blur-3xl" />
        <h1 className="text-5xl font-extrabold text-gray-900 mb-3 tracking-tight">
          Categories
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Explore our wide range of industrial automation and electrical
          solutions from trusted global brands — all in one place.
        </p>
      </section>

      {/* 🧱 Categories Grid */}
      <section className="container mx-auto px-4 pb-24 pt-8">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {categories.map((cat, index) => (
            <Link
              key={index}
              to={`/category/${cat.slug}`}
              className={`group relative bg-gradient-to-br ${cat.color} rounded-2xl shadow-lg hover:shadow-2xl border border-transparent hover:border-primary/20 transition-all duration-500 overflow-hidden inline-block text-decoration-none`}
            >
              <div className="flex flex-col items-center p-6 text-center">
                <div className="w-28 h-28 mb-4 rounded-xl overflow-hidden bg-white flex items-center justify-center shadow-md">
                  <img
                    src={imgSrc(cat.image)}
                    alt={cat.name}
                    className="object-cover w-full h-full transition-transform duration-300 group-hover:scale-105"
                  />
                </div>
                <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary transition">
                  {cat.name}
                </h3>
              </div>

              {/* Hover glow */}
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-white/30 blur-2xl" />
            </Link>
          ))}
        </div>
      </section>

      {/* 🌐 Footer */}
      <Footer />
    </div>
  );
};

export default Categories;