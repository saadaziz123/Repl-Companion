import { useState } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { Search, Eye, Calendar, MapPin, ImageIcon, MessageSquare } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { AdminLayout } from "@/components/admin-layout";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";

interface OrderWithDetails {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: string;
  isPriority: boolean;
  deliveryDate: string;
  deliveryTime: string | null;
  deliveryAddress: string;
  specialInstructions: string | null;
  createdAt: string;
  customer: { name: string; email: string; phone: string } | null;
  items: Array<{
    id: string;
    quantity: number;
    unitPrice: string;
    customMessage: string | null;
    cake: { name: string; imageUrl: string | null } | null;
    flavour: { name: string } | null;
    design: { name: string } | null;
  }>;
  customCakeRequest: {
    imageUrl: string | null;
    description: string;
    size: string | null;
    servings: number | null;
  } | null;
  payment: {
    status: string;
    paymentMethod: { name: string } | null;
  } | null;
}

const statusOptions = [
  { value: "pending", label: "Pending", color: "bg-yellow-500" },
  { value: "confirmed", label: "Confirmed", color: "bg-blue-500" },
  { value: "preparing", label: "Preparing", color: "bg-purple-500" },
  { value: "ready", label: "Ready", color: "bg-green-500" },
  { value: "delivered", label: "Delivered", color: "bg-green-600" },
  { value: "cancelled", label: "Cancelled", color: "bg-red-500" },
];

export default function AdminOrders() {
  const { toast } = useToast();
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderWithDetails | null>(null);
  const [imageViewerOpen, setImageViewerOpen] = useState(false);
  const [viewingImage, setViewingImage] = useState<string | null>(null);

  const { data: orders, isLoading } = useQuery<OrderWithDetails[]>({
    queryKey: ["/api/admin/orders"],
  });

  const updateStatusMutation = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      return apiRequest("PUT", `/api/admin/orders/${id}/status`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/orders"] });
      toast({ title: "Order status updated" });
    },
    onError: () => {
      toast({ title: "Failed to update status", variant: "destructive" });
    },
  });

  const filteredOrders = (orders || [])
    .filter((order) => {
      if (searchQuery) {
        const search = searchQuery.toLowerCase();
        return (
          order.orderNumber.toLowerCase().includes(search) ||
          order.customer?.name.toLowerCase().includes(search) ||
          order.customer?.email.toLowerCase().includes(search)
        );
      }
      return true;
    })
    .filter((order) => {
      if (statusFilter && statusFilter !== "all") {
        return order.status === statusFilter;
      }
      return true;
    });

  const getStatusColor = (status: string) => {
    return statusOptions.find((s) => s.value === status)?.color || "bg-gray-500";
  };

  const openImageViewer = (imageUrl: string) => {
    setViewingImage(imageUrl);
    setImageViewerOpen(true);
  };

  return (
    <AdminLayout title="Orders">
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row gap-4 justify-between">
          <div className="relative flex-1 max-w-sm">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input
              placeholder="Search by order # or customer..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10"
              data-testid="input-search-orders"
            />
          </div>
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-[180px]" data-testid="select-status-filter">
              <SelectValue placeholder="All Statuses" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Statuses</SelectItem>
              {statusOptions.map((status) => (
                <SelectItem key={status.value} value={status.value}>
                  {status.label}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        {isLoading ? (
          <Skeleton className="h-96 w-full" />
        ) : filteredOrders.length === 0 ? (
          <Card>
            <CardContent className="py-16 text-center">
              <p className="text-muted-foreground">No orders found</p>
            </CardContent>
          </Card>
        ) : (
          <Card>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Order #</TableHead>
                    <TableHead>Customer</TableHead>
                    <TableHead>Delivery</TableHead>
                    <TableHead>Total</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredOrders.map((order) => (
                    <TableRow key={order.id}>
                      <TableCell>
                        <div>
                          <p className="font-medium">#{order.orderNumber}</p>
                          <p className="text-xs text-muted-foreground">
                            {new Date(order.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div>
                          <p className="font-medium">
                            {order.customer?.name || "Guest"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            {order.customer?.email}
                          </p>
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3" />
                          {order.deliveryDate}
                        </div>
                        {order.isPriority && (
                          <Badge variant="outline" className="mt-1 text-xs">
                            Priority
                          </Badge>
                        )}
                      </TableCell>
                      <TableCell>
                        Rs. {Number(order.totalAmount).toLocaleString()}
                      </TableCell>
                      <TableCell>
                        <Select
                          value={order.status}
                          onValueChange={(status) =>
                            updateStatusMutation.mutate({ id: order.id, status })
                          }
                        >
                          <SelectTrigger
                            className="w-[130px]"
                            data-testid={`select-order-status-${order.id}`}
                          >
                            <Badge
                              variant="secondary"
                              className={`${getStatusColor(order.status)} text-white border-0`}
                            >
                              {statusOptions.find((s) => s.value === order.status)
                                ?.label || order.status}
                            </Badge>
                          </SelectTrigger>
                          <SelectContent>
                            {statusOptions.map((status) => (
                              <SelectItem key={status.value} value={status.value}>
                                {status.label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </TableCell>
                      <TableCell className="text-right">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => setSelectedOrder(order)}
                          data-testid={`button-view-order-${order.id}`}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          </Card>
        )}

        <Dialog open={!!selectedOrder} onOpenChange={() => setSelectedOrder(null)}>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>
                Order #{selectedOrder?.orderNumber}
              </DialogTitle>
            </DialogHeader>
            {selectedOrder && (
              <div className="space-y-6">
                <div className="grid grid-cols-2 gap-4">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Customer Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="font-medium">
                        {selectedOrder.customer?.name || "Guest"}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        {selectedOrder.customer?.email}
                      </p>
                      {selectedOrder.customer?.phone && (
                        <p className="text-sm text-muted-foreground">
                          {selectedOrder.customer.phone}
                        </p>
                      )}
                    </CardContent>
                  </Card>
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground">
                        Delivery Details
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center gap-1 mb-1">
                        <Calendar className="h-3 w-3" />
                        <span className="text-sm">
                          {selectedOrder.deliveryDate}
                          {selectedOrder.deliveryTime && ` at ${selectedOrder.deliveryTime}`}
                        </span>
                      </div>
                      <div className="flex items-start gap-1">
                        <MapPin className="h-3 w-3 mt-0.5" />
                        <span className="text-sm text-muted-foreground">
                          {selectedOrder.deliveryAddress}
                        </span>
                      </div>
                    </CardContent>
                  </Card>
                </div>

                {selectedOrder.specialInstructions && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                        <MessageSquare className="h-4 w-4" />
                        Special Instructions
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <p className="text-sm">{selectedOrder.specialInstructions}</p>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardHeader className="pb-2">
                    <CardTitle className="text-sm font-medium">
                      Order Items
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    {selectedOrder.items.map((item) => (
                      <div key={item.id} className="flex gap-3 p-3 bg-muted/50 rounded-lg">
                        <div className="w-16 h-16 rounded-lg bg-muted overflow-hidden flex-shrink-0">
                          {item.cake?.imageUrl ? (
                            <img
                              src={item.cake.imageUrl}
                              alt={item.cake.name}
                              className="w-full h-full object-cover cursor-pointer"
                              onClick={() => openImageViewer(item.cake!.imageUrl!)}
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-muted-foreground text-xs">
                              No img
                            </div>
                          )}
                        </div>
                        <div className="flex-1">
                          <p className="font-medium">{item.cake?.name || "Custom Cake"}</p>
                          <div className="text-sm text-muted-foreground">
                            {item.flavour && <span>Flavour: {item.flavour.name}</span>}
                            {item.flavour && item.design && " | "}
                            {item.design && <span>Design: {item.design.name}</span>}
                          </div>
                          {item.customMessage && (
                            <p className="text-sm mt-1">
                              Message: "{item.customMessage}"
                            </p>
                          )}
                        </div>
                        <div className="text-right">
                          <p className="font-medium">
                            Rs. {(Number(item.unitPrice) * item.quantity).toLocaleString()}
                          </p>
                          <p className="text-sm text-muted-foreground">
                            Qty: {item.quantity}
                          </p>
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {selectedOrder.customCakeRequest && (
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium flex items-center gap-2">
                        <ImageIcon className="h-4 w-4" />
                        Custom Cake Request
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex gap-4">
                        {selectedOrder.customCakeRequest.imageUrl && (
                          <div
                            className="w-32 h-32 rounded-lg bg-muted overflow-hidden flex-shrink-0 cursor-pointer"
                            onClick={() =>
                              openImageViewer(selectedOrder.customCakeRequest!.imageUrl!)
                            }
                          >
                            <img
                              src={selectedOrder.customCakeRequest.imageUrl}
                              alt="Custom design reference"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        )}
                        <div className="flex-1">
                          <p className="font-medium mb-2">Customer Description:</p>
                          <p className="text-sm text-muted-foreground">
                            {selectedOrder.customCakeRequest.description}
                          </p>
                          <div className="flex gap-4 mt-2 text-sm">
                            {selectedOrder.customCakeRequest.size && (
                              <span>Size: {selectedOrder.customCakeRequest.size}</span>
                            )}
                            {selectedOrder.customCakeRequest.servings && (
                              <span>
                                Servings: {selectedOrder.customCakeRequest.servings}
                              </span>
                            )}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                )}

                <Card>
                  <CardContent className="pt-6">
                    <div className="flex justify-between items-center">
                      <div>
                        <p className="text-sm text-muted-foreground">Payment Method</p>
                        <p className="font-medium">
                          {selectedOrder.payment?.paymentMethod?.name || "N/A"}
                        </p>
                      </div>
                      <div className="text-right">
                        <p className="text-sm text-muted-foreground">Total Amount</p>
                        <p className="text-2xl font-bold text-primary">
                          Rs. {Number(selectedOrder.totalAmount).toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}
          </DialogContent>
        </Dialog>

        <Dialog open={imageViewerOpen} onOpenChange={setImageViewerOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>Image</DialogTitle>
            </DialogHeader>
            {viewingImage && (
              <img
                src={viewingImage}
                alt="Full size"
                className="w-full h-auto max-h-[70vh] object-contain rounded-lg"
              />
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
}
