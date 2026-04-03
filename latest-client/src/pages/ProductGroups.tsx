import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { useEffect, useState } from "react";
import { useNavigate, useParams, Link } from "react-router-dom";
import API from "@/api/axios";

type ProductGroupType = {
  id: string;
  name: string;
  description: string;
  image: string;
  slug: string;
  color: string;
};
const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const ProductGroups = () => {
  const [groups, setGroups] = useState<ProductGroupType[]>([]);
  const navigate = useNavigate();
  const { category } = useParams();


  useEffect(() => {
    const fetchGroups = async () => {
      try {
        const res = await API.get(`/api/product-groups?groupCategory=${category}`);
        const raw = Array.isArray(res.data?.data) ? res.data.data : [];
        const mapped: ProductGroupType[] = raw.map((g: any) => ({
          id: g._id,
          name: g.seriesName,
          description: g.description,
          slug: g.seriesName.split(" ").join("-"),
          image: g.image ? API_BASE_URL + g.image : "/placeholder.jpg",
          color: "from-slate-100 to-slate-200"
        }));
        setGroups(mapped);
      } catch (err) {
        console.error("Error:", err);
      }
    };
    fetchGroups();
  }, []);

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-slate-100 to-gray-200 text-gray-800">
      <Navbar />
      <section className="text-center pt-28 pb-10 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-r from-blue-600 via-purple-600 to-pink-500 opacity-10 blur-3xl"></div>
        <h1 className="text-5xl font-extrabold text-gray-900 mb-3 tracking-tight">
          Product Groups
        </h1>
        <p className="text-gray-600 text-lg max-w-2xl mx-auto">
          Explore grouped industrial products with detailed specifications and structured data.
        </p>
      </section>
      <section className="container mx-auto px-4 pb-24 pt-8">
        <div className="grid sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-8">
          {groups.map((group, i) => (
            <Link
              key={i}
              to={`/category/${category}/${group.slug}?id=${group.id}`}
              className="block"
            >
              <div
                className={`group relative bg-gradient-to-br ${group.color} rounded-2xl shadow-lg hover:shadow-2xl border border-transparent hover:border-primary/20 transition-all duration-500 overflow-hidden cursor-pointer`}
              >
                <div className="flex flex-col items-center p-6 text-center">
                  <div className="w-28 h-28 mb-4 rounded-xl overflow-hidden bg-white flex items-center justify-center shadow-md">
                    <img
                      src={group.image}
                      alt={group.name}
                      className="object-contain w-full h-full transition-transform duration-300 group-hover:scale-105"
                    />
                  </div>
                  <h3 className="text-lg font-semibold text-gray-800 group-hover:text-primary transition">
                    {group.name}
                  </h3>
                  <p className="text-sm text-gray-600 mt-2 line-clamp-2">
                    {group.description}
                  </p>
                </div>
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition duration-500 bg-white/30 blur-2xl"></div>
              </div>
            </Link>
          ))}
        </div>
      </section>
      <Footer />
    </div>
  );
};

export default ProductGroups;