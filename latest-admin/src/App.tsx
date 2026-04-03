import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { ThemeProvider } from "./components/ThemeProvider";
import { AuthProvider } from "./contexts/AuthContext";
import { ErrorBoundary } from "./components/ErrorBoundary";
import Auth from "./pages/Auth";
import Dashboard from "./pages/Dashboard";
import Customers from "./pages/Customers";
import Products from "./pages/Products";
import Categories from "./pages/Categories";
import ProductsGroup from "./pages/ProductsGroup";
import Quotations from "./pages/Quotations";
import Orders from "./pages/Orders";
import QuotationFiles from "./pages/QuotationFiles";
import PriceList from "./pages/PriceList";
import Layout from "./components/Layout";
import Leads from "./pages/Leads";
import Suppliers from "./pages/Suppliers";
import AdminSettings from "./pages/AdminSettings";
import NotFound from "./pages/NotFound";

const queryClient = new QueryClient();

const App = () => (
  <ErrorBoundary>
    <QueryClientProvider client={queryClient}>
      <ThemeProvider defaultTheme="dark">
        <TooltipProvider>
          <Toaster />
          <Sonner />
          <BrowserRouter>
            <AuthProvider>
              <Routes>
                <Route path="/" element={<Navigate to="/auth" replace />} />
                <Route path="/auth" element={<Auth />} />
                
                <Route element={<Layout />}>
                  <Route path="/dashboard" element={<Dashboard />} />
                  <Route path="/customers" element={<Customers />} />
                  <Route path="/products" element={<Products />} />
                  <Route path="/categories" element={<Categories />} />
                  <Route path="/products-group" element={<ProductsGroup />} />
                  <Route path="/quotations" element={<Quotations />} />
                  <Route path="/orders" element={<Orders />} />
                  <Route path="/quotation-files" element={<QuotationFiles />} />
                  <Route path="/price-list" element={<PriceList />} />
                  <Route path="/leads" element={<Leads />} />
                  <Route path="/suppliers" element={<Suppliers />} />
                  <Route path="/admin-settings" element={<AdminSettings />} />
                  
                </Route>
                
                <Route path="*" element={<NotFound />} />
              </Routes>
            </AuthProvider>
          </BrowserRouter>
        </TooltipProvider>
      </ThemeProvider>
    </QueryClientProvider>
  </ErrorBoundary>
);

export default App;
