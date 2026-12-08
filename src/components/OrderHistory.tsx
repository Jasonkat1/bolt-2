import { Order } from "@/hooks/useCustomerData";
import { Card } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, ChevronRight, ShoppingBag, RotateCcw } from "lucide-react";
import { motion } from "framer-motion";
import { format } from "date-fns";

interface OrderHistoryProps {
  orders: Order[];
  onReorder?: (order: Order) => void;
  onViewDetails?: (order: Order) => void;
}

const statusColors: Record<string, string> = {
  pending: "bg-yellow-500/10 text-yellow-500 border-yellow-500/20",
  processing: "bg-blue-500/10 text-blue-500 border-blue-500/20",
  shipped: "bg-purple-500/10 text-purple-500 border-purple-500/20",
  delivered: "bg-green-500/10 text-green-500 border-green-500/20",
  cancelled: "bg-red-500/10 text-red-500 border-red-500/20",
};

export function OrderHistory({ orders, onReorder, onViewDetails }: OrderHistoryProps) {
  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <ShoppingBag className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
        <h3 className="text-xl font-semibold mb-2">No orders yet</h3>
        <p className="text-muted-foreground">
          Your order history will appear here after your first purchase.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order, index) => (
        <motion.div
          key={order.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="p-4 hover:border-primary/50 transition-colors">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-3">
                  <span className="font-mono font-semibold">{order.order_number}</span>
                  <Badge
                    variant="outline"
                    className={statusColors[order.status] || statusColors.pending}
                  >
                    {order.status.charAt(0).toUpperCase() + order.status.slice(1)}
                  </Badge>
                </div>
                <p className="text-sm text-muted-foreground mt-1">
                  {new Date(order.created_at).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit", hour12: true, timeZone: "America/New_York" })}
                </p>
              </div>
              <span className="text-lg font-semibold">${order.total.toFixed(2)}</span>
            </div>

            {order.items && order.items.length > 0 && (
              <div className="flex items-center gap-2 mb-3 overflow-x-auto pb-2">
                {order.items.slice(0, 4).map((item) => (
                  <div
                    key={item.id}
                    className="flex-shrink-0 w-12 h-12 bg-muted rounded-lg flex items-center justify-center"
                  >
                    {item.product_image ? (
                      <img
                        src={item.product_image}
                        alt={item.product_name}
                        className="w-10 h-10 object-contain brightness-110 contrast-125 saturate-110"
                      />
                    ) : (
                      <Package className="w-6 h-6 text-muted-foreground" />
                    )}
                  </div>
                ))}
                {order.items.length > 4 && (
                  <div className="flex-shrink-0 w-12 h-12 bg-muted rounded-lg flex items-center justify-center text-sm text-muted-foreground">
                    +{order.items.length - 4}
                  </div>
                )}
              </div>
            )}

            <div className="flex items-center gap-2">
              {onReorder && (
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onReorder(order)}
                  className="flex-1"
                >
                  <RotateCcw className="w-4 h-4 mr-2" />
                  Reorder
                </Button>
              )}
              {onViewDetails && (
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => onViewDetails(order)}
                  className="flex-1"
                >
                  View Details
                  <ChevronRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}
