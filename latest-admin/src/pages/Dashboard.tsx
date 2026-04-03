import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Link } from "react-router-dom";
import { 
  Users, 
  Package, 
  ShoppingCart, 
  FileText, 
  UserCheck, 
  Lightbulb, 
  DollarSign,
  Clock,
  Activity
} from "lucide-react";
import { mongoApi } from "@/lib/mongodb";
import { useAuth } from "@/contexts/AuthContext";
import { PageLoading } from "@/components/ui/loading-spinner";

const Dashboard = () => {
  const { user } = useAuth();
  const [stats, setStats] = useState({
    customers: 0,
    products: 0,
    orders: 0,
    quotations: 0,
    leads: 0,
    suppliers: 0,
    totalRevenue: 0,
    pendingLeads: 0,
    completedOrders: 0,
    activeQuotations: 0,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (user) {
      loadStats();
    }
  }, [user]);

  const loadStats = async () => {
    try {
      setLoading(true);
      
      // Fetch all data in parallel - use userId filter for user-owned data
      const [
        customersResult,
        productsResult,
        ordersResult,
        quotationsResult,
        leadsResult,
        suppliersResult,
        categoriesResult
      ] = await Promise.all([
        mongoApi.from('customers').eq('userId', user!._id).select('*'),
        mongoApi.from('products').eq('userId', user!._id).select('*'),
        mongoApi.from('orders').eq('userId', user!._id).select('*'),
        mongoApi.from('quotations').eq('userId', user!._id).select('*'),
        mongoApi.from('leads').select('*'),
        mongoApi.from('suppliers').eq('userId', user!._id).select('*'),
        mongoApi.from('categories').select('*')
      ]);

      const customers = customersResult.data || [];
      const products = productsResult.data || [];
      const orders = ordersResult.data || [];
      const quotations = quotationsResult.data || [];
      const leads = leadsResult.data || [];
      const suppliers = suppliersResult.data || [];
      const categories = categoriesResult.data || [];

      // Filter leads for this user
      const userLeads = leads.filter((l: any) => l.userId === user!._id || l.assignedTo === user!._id);

      // Calculate derived stats
      const totalRevenue = orders
        .filter((o: any) => o.paymentStatus === 'Paid')
        .reduce((sum: number, order: any) => sum + Number(order.total || 0), 0);

      const pendingLeads = userLeads.filter((l: any) => l.status === 'Pending').length;
      const completedOrders = orders.filter((o: any) => o.orderStatus === 'Delivered').length;
      const activeQuotations = quotations.filter((q: any) => q.status === 'Sent' || q.status === 'Draft').length;

      setStats({
        customers: customers.length,
        products: products.length,
        orders: orders.length,
        quotations: quotations.length,
        leads: userLeads.length,
        suppliers: suppliers.length,
        totalRevenue,
        pendingLeads,
        completedOrders,
        activeQuotations,
      });
    } catch (error) {
      console.error('Error loading dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return <PageLoading text="Loading dashboard..." />
  }

  return (
    <div className="min-h-screen bg-background p-4 sm:p-6 lg:p-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <div className="border-b border-border pb-4">
          <h1 className="text-2xl md:text-3xl font-semibold text-foreground">
            Dashboard
          </h1>
          <p className="text-muted-foreground text-sm mt-1">
            Welcome back! Here's an overview of your business
          </p>
        </div>

        {/* Key Metrics */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {[
            { title: "Total Revenue", value: `₹${stats.totalRevenue.toLocaleString()}`, icon: DollarSign, link: "/orders" },
            { title: "Active Quotations", value: stats.activeQuotations, icon: FileText, link: "/quotations" },
            { title: "Pending Leads", value: stats.pendingLeads, icon: Clock, link: "/leads" },
            { title: "Completed Orders", value: stats.completedOrders, icon: Activity, link: "/orders" },
          ].map((stat, index) => (
            <Link key={index} to={stat.link}>
              <Card className="bg-card border-border hover:border-primary/50 transition-all duration-200 cursor-pointer">
                <div className="p-5">
                  <div className="flex items-center justify-between mb-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <stat.icon className="w-5 h-5 text-primary" />
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground mb-1">{stat.title}</p>
                  <p className="text-2xl font-semibold text-foreground">{stat.value}</p>
                </div>
              </Card>
            </Link>
          ))}
        </div>

        {/* Statistics Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          {/* Main Stats */}
          <div className="lg:col-span-2">
            <Card className="bg-card border-border">
              <div className="p-5 border-b border-border">
                <h2 className="text-base font-semibold text-foreground">Business Overview</h2>
              </div>
              <div className="p-5">
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {[
                    { title: "Total Customers", value: stats.customers, icon: Users, link: "/customers" },
                    { title: "Total Products", value: stats.products, icon: Package, link: "/products" },
                    { title: "Total Orders", value: stats.orders, icon: ShoppingCart, link: "/orders" },
                    { title: "Total Quotations", value: stats.quotations, icon: FileText, link: "/quotations" },
                    { title: "Total Leads", value: stats.leads, icon: Lightbulb, link: "/leads" },
                    { title: "Total Suppliers", value: stats.suppliers, icon: UserCheck, link: "/suppliers" },
                  ].map((stat, index) => (
                    <Link key={index} to={stat.link}>
                      <div className="p-4 rounded-lg border border-border hover:border-primary/50 transition-colors cursor-pointer">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-8 h-8 rounded bg-secondary flex items-center justify-center">
                            <stat.icon className="w-4 h-4 text-primary" />
                          </div>
                        </div>
                        <p className="text-xs text-muted-foreground mb-1">{stat.title}</p>
                        <p className="text-xl font-semibold text-foreground">{stat.value}</p>
                      </div>
                    </Link>
                  ))}
                </div>
              </div>
            </Card>
          </div>

          {/* System Info */}
          <div className="lg:col-span-1">
            <Card className="bg-card border-border h-full">
              <div className="p-5 border-b border-border">
                <h2 className="text-base font-semibold text-foreground flex items-center gap-2">
                  <Activity className="w-4 h-4 text-primary" />
                  System Info
                </h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Company</p>
                  <p className="text-sm font-medium text-foreground">Resolution India</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Version</p>
                  <p className="text-sm font-medium text-foreground">1.0.0</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Storage</p>
                  <p className="text-sm font-medium text-foreground">Server</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground mb-1">Status</p>
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 bg-green-500 rounded-full" />
                    <p className="text-sm font-medium text-foreground">Active</p>
                  </div>
                </div>
              </div>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
