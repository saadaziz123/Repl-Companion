import { Link } from "wouter";
import { Cake, Mail, Phone, MapPin } from "lucide-react";

export function CustomerFooter() {
  return (
    <footer className="border-t bg-card">
      <div className="max-w-7xl mx-auto px-4 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          <div className="space-y-4">
            <div className="flex items-center gap-2">
              <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary">
                <Cake className="h-6 w-6 text-primary-foreground" />
              </div>
              <span className="font-serif text-xl font-bold">Sweet Delights</span>
            </div>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Creating beautiful, delicious cakes for your special moments since 2010.
            </p>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Quick Links</h3>
            <nav className="flex flex-col gap-2">
              <Link href="/" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Home
              </Link>
              <Link href="/cakes" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Our Cakes
              </Link>
              <Link href="/custom-cake" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Custom Order
              </Link>
              <Link href="/orders" className="text-sm text-muted-foreground hover:text-foreground transition-colors">
                Track Order
              </Link>
            </nav>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Contact Us</h3>
            <div className="flex flex-col gap-3">
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Phone className="h-4 w-4" />
                <span>+92 300 1234567</span>
              </div>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <Mail className="h-4 w-4" />
                <span>hello@sweetdelights.pk</span>
              </div>
              <div className="flex items-start gap-2 text-sm text-muted-foreground">
                <MapPin className="h-4 w-4 mt-0.5" />
                <span>123 Bakery Street, Lahore, Pakistan</span>
              </div>
            </div>
          </div>

          <div className="space-y-4">
            <h3 className="font-semibold">Hours</h3>
            <div className="flex flex-col gap-1 text-sm text-muted-foreground">
              <p>Monday - Saturday</p>
              <p className="font-medium text-foreground">9:00 AM - 9:00 PM</p>
              <p className="mt-2">Sunday</p>
              <p className="font-medium text-foreground">10:00 AM - 6:00 PM</p>
            </div>
          </div>
        </div>

        <div className="border-t mt-8 pt-8 text-center text-sm text-muted-foreground">
          <p>2024 Sweet Delights. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
