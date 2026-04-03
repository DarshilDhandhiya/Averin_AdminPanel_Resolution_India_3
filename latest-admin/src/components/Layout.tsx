import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { Home, Users, FileText, ShoppingCart, Package, Building2, LogOut, Layers, FolderOpen, Moon, Sun, Menu, X, Files, Settings } from "lucide-react";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { useTheme } from "@/components/ThemeProvider";
import { useAuth } from "@/contexts/AuthContext";
import { useUserRole } from "@/hooks/useUserRole";
import { useState, useEffect } from "react";
import NotificationBell from "@/components/NotificationBell";

const Layout = () => {
  const navigate = useNavigate();
  const { theme, setTheme } = useTheme();
  const { user, loading, signOut } = useAuth();
  const { isAdmin, loading: roleLoading } = useUserRole();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      navigate("/auth");
    }
  }, [user, loading, navigate]);

  const handleLogout = async () => {
    await signOut();
    toast.success("Logged out successfully");
  };

  if (loading || roleLoading) {
    return <div className="flex min-h-screen items-center justify-center">Loading...</div>;
  }

  if (!user) {
    return null;
  }

  const navItems = [
    { path: "/dashboard", icon: Home, label: "Dashboard" },
    { path: "/customers", icon: Users, label: "Customers" },
    { path: "/categories", icon: FolderOpen, label: "Categories" },
    { path: "/products-group", icon: Layers, label: "Products Group" },
    { path: "/products", icon: Package, label: "Products" },
    { path: "/suppliers", icon: Building2, label: "Suppliers" },
    { path: "/leads", icon: Layers, label: "Leads" },
    { path: "/quotations", icon: FileText, label: "Quotations" },
    { path: "/orders", icon: ShoppingCart, label: "Orders" },
    { path: "/quotation-files", icon: Files, label: "Quotation Files" },
    { path: "/price-list", icon: FileText, label: "Price List" },
    ...(isAdmin ? [
      { path: "/admin-settings", icon: Settings, label: "Admin Settings" },
    ] : []),
  ];

  return (
    <div className="flex min-h-screen w-full bg-background">
      {/* Top Bar - Mobile */}
      <div className="fixed top-0 left-0 right-0 z-50 lg:hidden h-14 bg-card border-b border-border flex items-center justify-between px-3">
        <Button
          variant="outline"
          size="icon"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="h-9 w-9"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </Button>
        <div className="flex items-center gap-1">
          <NotificationBell />
          <Button
            onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
            variant="ghost"
            size="icon"
            className="h-9 w-9"
          >
            {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </Button>
        </div>
      </div>

      {/* Sidebar - Static on desktop, toggle on mobile */}
      <aside className={`fixed lg:static inset-y-0 left-0 z-40 w-56 h-screen border-r border-border bg-card flex flex-col transform transition-transform duration-300 lg:translate-x-0 ${
        mobileMenuOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
      }`}>
        <div className="p-4 border-b border-border">
          <div className="flex items-center gap-2">
            <div className="w-7 h-7 bg-gradient-primary rounded-lg flex items-center justify-center">
              <Package className="w-4 h-4 text-primary-foreground" />
            </div>
            <h1 className="text-base font-bold text-foreground">Resolution India</h1>
          </div>
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setMobileMenuOpen(false)}
              className={({ isActive }) =>
                `flex items-center gap-2.5 px-3 py-2 rounded-lg text-sm transition-all ${
                  isActive
                    ? "bg-primary text-primary-foreground shadow-glow"
                    : "text-muted-foreground hover:bg-secondary hover:text-foreground"
                }`
              }
            >
              <item.icon className="w-4 h-4" />
              <span className="font-medium">{item.label}</span>
            </NavLink>
          ))}
        </nav>

        <div className="p-3 border-t border-border space-y-2">
          <div className="hidden lg:flex items-center gap-1 px-2">
            <NotificationBell />
            <Button
              onClick={() => setTheme(theme === "dark" ? "light" : "dark")}
              variant="ghost"
              size="icon"
              className="h-8 w-8"
            >
              {theme === "dark" ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </Button>
          </div>
          <Button
            onClick={handleLogout}
            variant="ghost"
            size="sm"
            className="w-full justify-start gap-2.5 text-sm text-muted-foreground hover:text-foreground h-9"
          >
            <LogOut className="w-4 h-4" />
            <span>Logout</span>
          </Button>
        </div>
      </aside>

      {/* Mobile Overlay - Only visible on mobile */}
      {mobileMenuOpen && (
        <div
          className="fixed inset-0 bg-background/50 z-30 lg:hidden"
          onClick={() => setMobileMenuOpen(false)}
        />
      )}

      {/* Main content */}
      <main className="flex-1 h-screen overflow-y-auto w-full pt-14 lg:pt-0">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;