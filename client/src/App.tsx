import { Switch, Route } from "wouter";
import { queryClient } from "./lib/queryClient";
import { QueryClientProvider } from "@tanstack/react-query";
import { Toaster } from "@/components/ui/toaster";
import { TooltipProvider } from "@/components/ui/tooltip";
import { AuthProvider } from "@/lib/auth";
import { ThemeProvider } from "@/lib/theme";
import NotFound from "@/pages/not-found";
import HomePage from "@/pages/home";
import CakesPage from "@/pages/cakes";
import CakeDetailPage from "@/pages/cake-detail";
import CustomCakePage from "@/pages/custom-cake";
import CheckoutPage from "@/pages/checkout";
import OrdersPage from "@/pages/orders";
import OrderDetailPage from "@/pages/order-detail";
import LoginPage from "@/pages/login";
import RegisterPage from "@/pages/register";
import AdminDashboard from "@/pages/admin/dashboard";
import AdminCategories from "@/pages/admin/categories";
import AdminCakes from "@/pages/admin/cakes";
import AdminFlavours from "@/pages/admin/flavours";
import AdminDesigns from "@/pages/admin/designs";
import AdminPaymentMethods from "@/pages/admin/payment-methods";
import AdminOrders from "@/pages/admin/orders";
import AdminSettings from "@/pages/admin/settings";

function Router() {
  return (
    <Switch>
      <Route path="/" component={HomePage} />
      <Route path="/cakes" component={CakesPage} />
      <Route path="/cakes/:id" component={CakeDetailPage} />
      <Route path="/custom-cake" component={CustomCakePage} />
      <Route path="/checkout" component={CheckoutPage} />
      <Route path="/orders" component={OrdersPage} />
      <Route path="/orders/:id" component={OrderDetailPage} />
      <Route path="/login" component={LoginPage} />
      <Route path="/register" component={RegisterPage} />
      <Route path="/admin" component={AdminDashboard} />
      <Route path="/admin/categories" component={AdminCategories} />
      <Route path="/admin/cakes" component={AdminCakes} />
      <Route path="/admin/flavours" component={AdminFlavours} />
      <Route path="/admin/designs" component={AdminDesigns} />
      <Route path="/admin/payment-methods" component={AdminPaymentMethods} />
      <Route path="/admin/orders" component={AdminOrders} />
      <Route path="/admin/settings" component={AdminSettings} />
      <Route component={NotFound} />
    </Switch>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <ThemeProvider>
        <AuthProvider>
          <TooltipProvider>
            <Toaster />
            <Router />
          </TooltipProvider>
        </AuthProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}

export default App;
