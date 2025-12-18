import { useQuery } from "@tanstack/react-query";
import {
  ShoppingCart,
  DollarSign,
  Clock,
  CheckCircle,
  Users,
  Cake,
  TrendingUp,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { AdminLayout } from "@/components/admin-layout";
import type { Order } from "@shared/schema";

interface DashboardStats {
  totalOrders: number;
  pendingOrders: number;
  completedOrders: number;
  totalRevenue: number;
  todayOrders: number;
  totalCakes: number;
  totalCustomers: number;
}

function StatCard({
  title,
  value,
  icon: Icon,
  description,
  loading,
}: {
  title: string;
  value: string | number;
  icon: typeof ShoppingCart;
  description?: string;
  loading?: boolean;
}) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 pb-2">
        <CardTitle className="text-sm font-medium text-muted-foreground">
          {title}
        </CardTitle>
        <Icon className="h-4 w-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        {loading ? (
          <Skeleton className="h-8 w-24" />
        ) : (
          <>
            <div className="text-2xl font-bold">{value}</div>
            {description && (
              <p className="text-xs text-muted-foreground mt-1">{description}</p>
            )}
          </>
        )}
      </CardContent>
    </Card>
  );
}

function RecentOrders() {
  const { data: orders, isLoading } = useQuery<Order[]>({
    queryKey: ["/api/admin/orders"],
  });

  const recentOrders = orders?.slice(0, 5) || [];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent Orders</CardTitle>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <div className="space-y-4">
            {[1, 2, 3, 4, 5].map((i) => (
              <div key={i} className="flex items-center justify-between">
                <div className="space-y-1">
                  <Skeleton className="h-4 w-24" />
                  <Skeleton className="h-3 w-32" />
                </div>
                <Skeleton className="h-5 w-16" />
              </div>
            ))}
          </div>
        ) : recentOrders.length === 0 ? (
          <p className="text-muted-foreground text-sm py-8 text-center">
            No orders yet
          </p>
        ) : (
          <div className="space-y-4">
            {recentOrders.map((order) => (
              <div
                key={order.id}
                className="flex items-center justify-between py-2 border-b last:border-0"
              >
                <div>
                  <p className="font-medium">#{order.orderNumber}</p>
                  <p className="text-sm text-muted-foreground">
                    {order.deliveryDate}
                  </p>
                </div>
                <div className="text-right">
                  <p className="font-semibold">
                    Rs. {Number(order.totalAmount).toLocaleString()}
                  </p>
                  <span
                    className={`text-xs px-2 py-0.5 rounded-full ${
                      order.status === "pending"
                        ? "bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200"
                        : order.status === "delivered"
                        ? "bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200"
                        : "bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200"
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default function AdminDashboard() {
  const { data: stats, isLoading } = useQuery<DashboardStats>({
    queryKey: ["/api/admin/stats"],
  });

  return (
    <AdminLayout title="Dashboard">
      <div className="space-y-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <StatCard
            title="Total Orders"
            value={stats?.totalOrders || 0}
            icon={ShoppingCart}
            description="All time orders"
            loading={isLoading}
          />
          <StatCard
            title="Pending Orders"
            value={stats?.pendingOrders || 0}
            icon={Clock}
            description="Awaiting processing"
            loading={isLoading}
          />
          <StatCard
            title="Total Revenue"
            value={`Rs. ${(stats?.totalRevenue || 0).toLocaleString()}`}
            icon={DollarSign}
            description="All time revenue"
            loading={isLoading}
          />
          <StatCard
            title="Today's Orders"
            value={stats?.todayOrders || 0}
            icon={TrendingUp}
            description="Orders placed today"
            loading={isLoading}
          />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <StatCard
            title="Total Cakes"
            value={stats?.totalCakes || 0}
            icon={Cake}
            description="Products in catalog"
            loading={isLoading}
          />
          <StatCard
            title="Total Customers"
            value={stats?.totalCustomers || 0}
            icon={Users}
            description="Registered users"
            loading={isLoading}
          />
          <StatCard
            title="Completed Orders"
            value={stats?.completedOrders || 0}
            icon={CheckCircle}
            description="Successfully delivered"
            loading={isLoading}
          />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <RecentOrders />
          <Card>
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              <a
                href="/admin/orders"
                className="block p-3 rounded-lg bg-background hover-elevate"
              >
                <div className="flex items-center gap-3">
                  <ShoppingCart className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Manage Orders</p>
                    <p className="text-sm text-muted-foreground">
                      View and update order statuses
                    </p>
                  </div>
                </div>
              </a>
              <a
                href="/admin/cakes"
                className="block p-3 rounded-lg bg-background hover-elevate"
              >
                <div className="flex items-center gap-3">
                  <Cake className="h-5 w-5 text-primary" />
                  <div>
                    <p className="font-medium">Add New Cake</p>
                    <p className="text-sm text-muted-foreground">
                      Create a new product listing
                    </p>
                  </div>
                </div>
              </a>
            </CardContent>
          </Card>
        </div>
      </div>
    </AdminLayout>
  );
}
