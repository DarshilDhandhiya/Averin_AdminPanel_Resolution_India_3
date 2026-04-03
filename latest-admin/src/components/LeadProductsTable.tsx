import { useEffect, useState } from "react";
import { mongoApi } from "@/lib/mongodb";
import { Card } from "@/components/ui/card";
import { Label } from "@/components/ui/label";

interface LeadProduct {
  _id: string;
  productId: string;
  quantityOrdered: number;
  availableStock: number;
  requiredQuantity: number;
  pricePerUnit: number;
  totalValue: number;
}

interface Product {
  _id: string;
  name: string;
  hsnCode: string;
  category: string;
}

interface LeadProductsTableProps {
  leadId: string;
}

export function LeadProductsTable({ leadId }: LeadProductsTableProps) {
  const [leadProducts, setLeadProducts] = useState<LeadProduct[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadLeadProducts();
  }, [leadId]);

  const loadLeadProducts = async () => {
    setLoading(true);
    
    const { data: leadProductsData } = await mongoApi
      .from<any>('lead_products')
      .eq('leadId', leadId)
      .select('*');

    if (leadProductsData && leadProductsData.length > 0) {
      setLeadProducts(leadProductsData);
      
      // Get product details
      const productIds = leadProductsData.map((lp: any) => lp.productId);
      const { data: productsData } = await mongoApi
        .from<any>('products')
        .select('*');
      
      const filteredProducts = (productsData || []).filter((p: any) => productIds.includes(p._id));
      setProducts(filteredProducts);
    }
    
    setLoading(false);
  };

  if (loading) {
    return <div className="text-muted-foreground text-sm">Loading products...</div>;
  }

  if (leadProducts.length === 0) {
    return <div className="text-muted-foreground text-sm">No products found</div>;
  }

  return (
    <div className="border-t border-border pt-4">
      <Label className="text-muted-foreground text-sm mb-2 block">Products</Label>
      <Card className="overflow-hidden border-border">
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-secondary border-b border-border">
              <tr>
                <th className="px-3 py-2 text-left text-xs font-medium text-foreground">Product</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-foreground">HSN Code</th>
                <th className="px-3 py-2 text-left text-xs font-medium text-foreground">Category</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-foreground">Quantity</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-foreground">Stock</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-foreground">Required</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-foreground">Price/Unit</th>
                <th className="px-3 py-2 text-right text-xs font-medium text-foreground">Total</th>
              </tr>
            </thead>
            <tbody>
              {leadProducts.map((lp) => {
                const product = products.find(p => p._id === lp.productId);
                return (
                  <tr key={lp._id} className="border-b border-border last:border-0">
                    <td className="px-3 py-2 text-xs text-foreground">{product?.name || 'Unknown'}</td>
                    <td className="px-3 py-2 text-xs text-foreground font-mono">{product?.hsnCode || '-'}</td>
                    <td className="px-3 py-2 text-xs text-foreground">{product?.category || '-'}</td>
                    <td className="px-3 py-2 text-xs text-foreground text-right">{lp.quantityOrdered}</td>
                    <td className="px-3 py-2 text-xs text-foreground text-right">{lp.availableStock}</td>
                    <td className="px-3 py-2 text-xs text-right">
                      <span className={lp.requiredQuantity > 0 ? "text-red-400 font-medium" : "text-green-400"}>
                        {lp.requiredQuantity}
                      </span>
                    </td>
                    <td className="px-3 py-2 text-xs text-foreground text-right">₹{lp.pricePerUnit.toLocaleString()}</td>
                    <td className="px-3 py-2 text-xs text-foreground font-medium text-right">₹{lp.totalValue.toLocaleString()}</td>
                  </tr>
                );
              })}
            </tbody>
            <tfoot className="bg-secondary border-t border-border">
              <tr>
                <td colSpan={7} className="px-3 py-2 text-xs font-medium text-foreground text-right">Grand Total:</td>
                <td className="px-3 py-2 text-xs font-bold text-foreground text-right">
                  ₹{leadProducts.reduce((sum, lp) => sum + lp.totalValue, 0).toLocaleString()}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </Card>
    </div>
  );
}
