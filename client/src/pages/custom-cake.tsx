import { useState, useCallback } from "react";
import { useLocation } from "wouter";
import { Upload, X, ArrowRight, ImageIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerHeader } from "@/components/customer-header";
import { CustomerFooter } from "@/components/customer-footer";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";

const sizeOptions = [
  { value: "small", label: "Small (6 inch) - 8-10 servings" },
  { value: "medium", label: "Medium (8 inch) - 12-16 servings" },
  { value: "large", label: "Large (10 inch) - 20-24 servings" },
  { value: "xl", label: "Extra Large (12 inch) - 30-35 servings" },
  { value: "tiered", label: "Tiered (Multiple tiers) - 50+ servings" },
];

export default function CustomCakePage() {
  const [, navigate] = useLocation();
  const { isAuthenticated } = useAuth();
  const { toast } = useToast();

  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [description, setDescription] = useState("");
  const [size, setSize] = useState("");
  const [servings, setServings] = useState("");
  const [specialInstructions, setSpecialInstructions] = useState("");
  const [isDragging, setIsDragging] = useState(false);

  const handleImageChange = (file: File) => {
    if (file && file.type.startsWith("image/")) {
      setImageFile(file);
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreview(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files[0];
    if (file) handleImageChange(file);
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const removeImage = () => {
    setImagePreview(null);
    setImageFile(null);
  };

  const handleSubmit = () => {
    if (!isAuthenticated) {
      toast({
        title: "Please sign in",
        description: "You need to sign in to place a custom order",
        variant: "destructive",
      });
      navigate("/login");
      return;
    }

    if (!description.trim()) {
      toast({
        title: "Description required",
        description: "Please describe your custom cake design",
        variant: "destructive",
      });
      return;
    }

    const customRequest = {
      type: "custom",
      imagePreview,
      description,
      size,
      servings: servings ? parseInt(servings) : null,
      specialInstructions,
    };

    localStorage.setItem("customCakeRequest", JSON.stringify(customRequest));
    navigate("/checkout");
  };

  const steps = [
    { number: 1, label: "Upload Image", active: true },
    { number: 2, label: "Describe Design", active: !!description },
    { number: 3, label: "Checkout", active: false },
  ];

  return (
    <div className="min-h-screen flex flex-col">
      <CustomerHeader />
      <main className="flex-1 bg-card">
        <div className="max-w-2xl mx-auto px-4 py-8">
          <div className="text-center mb-8">
            <h1 className="font-serif text-3xl md:text-4xl font-bold mb-2">
              Custom Cake Order
            </h1>
            <p className="text-muted-foreground">
              Share your vision and we'll bring it to life
            </p>
          </div>

          <div className="flex items-center justify-center gap-4 mb-8">
            {steps.map((step, index) => (
              <div key={step.number} className="flex items-center">
                <div
                  className={`flex items-center justify-center w-8 h-8 rounded-full text-sm font-medium ${
                    step.active
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {step.number}
                </div>
                <span
                  className={`ml-2 text-sm hidden sm:inline ${
                    step.active ? "text-foreground" : "text-muted-foreground"
                  }`}
                >
                  {step.label}
                </span>
                {index < steps.length - 1 && (
                  <div className="w-8 sm:w-16 h-px bg-border mx-2 sm:mx-4" />
                )}
              </div>
            ))}
          </div>

          <div className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <ImageIcon className="h-5 w-5" />
                  Reference Image (Optional)
                </CardTitle>
              </CardHeader>
              <CardContent>
                {imagePreview ? (
                  <div className="relative">
                    <img
                      src={imagePreview}
                      alt="Preview"
                      className="w-full max-h-64 object-contain rounded-lg bg-muted"
                      data-testid="img-preview"
                    />
                    <Button
                      variant="destructive"
                      size="icon"
                      className="absolute top-2 right-2"
                      onClick={removeImage}
                      data-testid="button-remove-image"
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                ) : (
                  <div
                    className={`min-h-48 border-2 border-dashed rounded-lg flex flex-col items-center justify-center gap-4 p-8 transition-colors ${
                      isDragging
                        ? "border-primary bg-primary/5"
                        : "border-muted-foreground/25"
                    }`}
                    onDrop={handleDrop}
                    onDragOver={handleDragOver}
                    onDragLeave={handleDragLeave}
                  >
                    <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                      <Upload className="h-8 w-8 text-muted-foreground" />
                    </div>
                    <div className="text-center">
                      <p className="font-medium">Drop your image here</p>
                      <p className="text-sm text-muted-foreground">
                        or click to browse
                      </p>
                    </div>
                    <input
                      type="file"
                      accept="image/*"
                      className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (file) handleImageChange(file);
                      }}
                      data-testid="input-image-upload"
                    />
                  </div>
                )}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Describe Your Cake</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="description">
                    Design Description <span className="text-destructive">*</span>
                  </Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your dream cake in detail... (colors, theme, decorations, text, etc.)"
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    className="min-h-32 resize-none"
                    data-testid="input-description"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="size">Cake Size</Label>
                    <Select value={size} onValueChange={setSize}>
                      <SelectTrigger id="size" data-testid="select-size">
                        <SelectValue placeholder="Select size" />
                      </SelectTrigger>
                      <SelectContent>
                        {sizeOptions.map((option) => (
                          <SelectItem key={option.value} value={option.value}>
                            {option.label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="servings">Number of Servings</Label>
                    <Input
                      id="servings"
                      type="number"
                      placeholder="e.g., 20"
                      value={servings}
                      onChange={(e) => setServings(e.target.value)}
                      data-testid="input-servings"
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="instructions">Special Instructions</Label>
                  <Textarea
                    id="instructions"
                    placeholder="Any allergies, dietary requirements, or special requests..."
                    value={specialInstructions}
                    onChange={(e) => setSpecialInstructions(e.target.value)}
                    className="resize-none"
                    data-testid="input-instructions"
                  />
                </div>
              </CardContent>
            </Card>

            <div className="bg-muted/50 rounded-lg p-4">
              <p className="text-sm text-muted-foreground">
                <strong>Note:</strong> Custom cakes require a minimum of 48 hours
                notice. Our team will review your request and provide a quote
                before confirmation.
              </p>
            </div>

            <Button
              size="lg"
              className="w-full gap-2"
              onClick={handleSubmit}
              disabled={!description.trim()}
              data-testid="button-continue-checkout"
            >
              Continue to Checkout
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </main>
      <CustomerFooter />
    </div>
  );
}
