import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Index from "./pages/Index";
import NotFound from "./pages/NotFound";
import PriceList from "./pages/PriceList";
import Categories from "./pages/Categories";
import CategoryProducts from "./pages/CategoryProducts";
 
import ProductPage from "./pages/ProductPage";
import ProductGroupDetails from "./pages/ProductGroupDetails";
import Navbar from "@/components/Navbar";
import ProductDetailsV2 from "./pages/ProductDetailsV2";

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Navbar />
        <Routes>
          <Route path="/" element={<Index />} />
          <Route path="/pricing" element={<PriceList />} />
          <Route path="/categories" element={<Categories />} />
          {/* <Route path="/product-groups" element={<ProductGroups />} />
          <Route path="/product-group/:id" element={<ProductGroupDetails />} /> */}
          <Route path="/category/:category" element={<CategoryProducts />} />
          <Route path="/category/:category/:product_group" element={<ProductGroupDetails />} /> {/* ✅ lowercase path */}
          <Route path="/product/:id" element={<ProductPage />} /> {/* ✅ FIXED */}
          <Route path="/enquiry-form" element={<ProductDetailsV2 />} /> {/* ✅ FIXED */}
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
