import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useMutation } from "@tanstack/react-query";
import { useState, useRef, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Card, CardContent } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import { Upload, X, CheckCircle2, Sparkles, Clock, MessageSquare } from "lucide-react";
import SEO from "@/components/SEO";
import { useAuth } from "@/hooks/useAuth";

const customOrderFormSchema = z.object({
  customerName: z.string().min(1, "Name is required").max(100),
  customerEmail: z.string().email("Please enter a valid email"),
  customerPhone: z.string().max(20).optional().or(z.literal("")),
  description: z.string().min(10, "Please provide a description of at least 10 characters").max(5000),
  metalPreference: z.string().max(100).optional().or(z.literal("")),
  gemstonePreference: z.string().max(100).optional().or(z.literal("")),
  budgetRange: z.string().max(100).optional().or(z.literal("")),
  timeline: z.string().max(200).optional().or(z.literal("")),
});

type CustomOrderFormData = z.infer<typeof customOrderFormSchema>;

export default function CustomOrder() {
  const { toast } = useToast();
  const [, setLocation] = useLocation();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  const [uploadedImages, setUploadedImages] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Login Required",
        description: "Please log in to request a custom order.",
        variant: "destructive",
      });
      setLocation("/login");
    }
  }, [authLoading, isAuthenticated, setLocation, toast]);

  const form = useForm<CustomOrderFormData>({
    resolver: zodResolver(customOrderFormSchema),
    defaultValues: {
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      description: "",
      metalPreference: "",
      gemstonePreference: "",
      budgetRange: "",
      timeline: "",
    },
  });

  const uploadImageMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      return apiRequest("POST", "/api/custom-orders/upload-image", formData);
    },
    onSuccess: (data: { url: string }) => {
      setUploadedImages(prev => [...prev, data.url]);
      toast({
        title: "Image uploaded",
        description: "Your reference image has been uploaded successfully.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image. Please try again.",
        variant: "destructive",
      });
    },
  });

  const submitOrderMutation = useMutation({
    mutationFn: async (data: CustomOrderFormData & { referenceImages: string[] }) => {
      return apiRequest("POST", "/api/custom-orders", data);
    },
    onSuccess: () => {
      setIsSubmitted(true);
      toast({
        title: "Request submitted!",
        description: "We'll review your custom order request and get back to you soon.",
      });
    },
    onError: (error: any) => {
      toast({
        title: "Submission failed",
        description: error.message || "Failed to submit your request. Please try again.",
        variant: "destructive",
      });
    },
  });

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    if (uploadedImages.length + files.length > 10) {
      toast({
        title: "Too many images",
        description: "You can upload a maximum of 10 reference images.",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    for (const file of Array.from(files)) {
      await uploadImageMutation.mutateAsync(file);
    }
    setIsUploading(false);
    
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const removeImage = (index: number) => {
    setUploadedImages(prev => prev.filter((_, i) => i !== index));
  };

  const onSubmit = async (data: CustomOrderFormData) => {
    await submitOrderMutation.mutateAsync({
      ...data,
      referenceImages: uploadedImages,
    });
  };

  // Show loading state while checking authentication
  if (authLoading || !isAuthenticated) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  if (isSubmitted) {
    return (
      <div className="min-h-screen">
        <SEO 
          title="Request Submitted"
          description="Your custom order request has been submitted successfully."
        />
        <section className="py-24 px-6">
          <div className="max-w-[600px] mx-auto text-center">
            <div className="w-20 h-20 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center mx-auto mb-6">
              <CheckCircle2 className="h-10 w-10 text-green-600 dark:text-green-400" />
            </div>
            <h1 className="font-serif text-3xl md:text-4xl font-medium mb-4">
              Thank You!
            </h1>
            <p className="text-muted-foreground text-lg mb-8">
              Your custom order request has been submitted successfully. We'll review your request and get back to you within 1-2 business days to discuss your vision.
            </p>
            <Button onClick={() => window.location.href = "/"} size="lg" data-testid="button-back-home">
              Back to Home
            </Button>
          </div>
        </section>
      </div>
    );
  }

  return (
    <div className="min-h-screen">
      <SEO 
        title="Custom Order Request"
        description="Request a custom stained glass jewelry piece. Share your vision and we'll create something unique just for you."
      />
      
      {/* Hero Section */}
      <section className="py-16 md:py-24 px-6 bg-muted/30">
        <div className="max-w-[960px] mx-auto text-center">
          <h1 className="font-serif text-4xl md:text-5xl font-medium mb-4">
            Custom Order Request
          </h1>
          <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
            Have a unique vision? Let us bring it to life. Describe your dream piece and we'll work with you to create something special.
          </p>
        </div>
      </section>

      {/* How It Works */}
      <section className="py-12 px-6 border-b">
        <div className="max-w-[960px] mx-auto">
          <h2 className="font-serif text-2xl font-medium text-center mb-8">How It Works</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <MessageSquare className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">1. Share Your Vision</h3>
              <p className="text-sm text-muted-foreground">
                Tell us about your dream piece. Upload reference images if you have them.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Sparkles className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">2. Get a Quote</h3>
              <p className="text-sm text-muted-foreground">
                We'll review your request and provide a personalized quote and timeline.
              </p>
            </div>
            <div className="text-center">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">
                <Clock className="h-5 w-5 text-primary" />
              </div>
              <h3 className="font-semibold mb-2">3. Creation Begins</h3>
              <p className="text-sm text-muted-foreground">
                Once approved, we'll handcraft your unique piece with care and precision.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Form Section */}
      <section className="py-16 md:py-24 px-6">
        <div className="max-w-[800px] mx-auto">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-8">
              {/* Contact Information */}
              <div>
                <h2 className="font-serif text-2xl font-medium mb-6">Contact Information</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="customerName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Name *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Your full name"
                            {...field}
                            data-testid="input-custom-order-name"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerEmail"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl>
                          <Input
                            type="email"
                            placeholder="your.email@example.com"
                            {...field}
                            data-testid="input-custom-order-email"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="customerPhone"
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Phone (optional)</FormLabel>
                        <FormControl>
                          <Input
                            type="tel"
                            placeholder="(555) 123-4567"
                            {...field}
                            data-testid="input-custom-order-phone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Description */}
              <div>
                <h2 className="font-serif text-2xl font-medium mb-6">Describe Your Vision</h2>
                <FormField
                  control={form.control}
                  name="description"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Description *</FormLabel>
                      <FormControl>
                        <Textarea
                          placeholder="Tell us about your dream piece. What style are you envisioning? What occasion is it for? Any specific colors, shapes, or design elements you'd like?"
                          className="min-h-[200px] resize-y"
                          {...field}
                          data-testid="input-custom-order-description"
                        />
                      </FormControl>
                      <FormDescription>
                        Be as detailed as possible. The more we know, the better we can bring your vision to life.
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>

              {/* Reference Images */}
              <div>
                <h2 className="font-serif text-2xl font-medium mb-6">Reference Images (Optional)</h2>
                <p className="text-sm text-muted-foreground mb-4">
                  Upload up to 10 images to help us understand your vision. These can be photos of jewelry you like, color palettes, or any visual inspiration.
                </p>
                
                <div className="border-2 border-dashed rounded-lg p-6 text-center">
                  <input
                    ref={fileInputRef}
                    type="file"
                    accept="image/jpeg,image/png,image/gif,image/webp"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                    data-testid="input-custom-order-images"
                  />
                  <label
                    htmlFor="image-upload"
                    className="cursor-pointer flex flex-col items-center"
                  >
                    <Upload className="h-10 w-10 text-muted-foreground mb-2" />
                    <span className="text-sm font-medium">
                      {isUploading ? "Uploading..." : "Click to upload images"}
                    </span>
                    <span className="text-xs text-muted-foreground mt-1">
                      JPEG, PNG, GIF, or WebP (max 10MB each)
                    </span>
                  </label>
                </div>

                {uploadedImages.length > 0 && (
                  <div className="mt-4 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {uploadedImages.map((url, index) => (
                      <div key={index} className="relative group">
                        <img
                          src={url}
                          alt={`Reference ${index + 1}`}
                          className="w-full h-24 object-cover rounded-lg"
                        />
                        <button
                          type="button"
                          onClick={() => removeImage(index)}
                          className="absolute top-1 right-1 bg-black/50 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                          data-testid={`button-remove-image-${index}`}
                        >
                          <X className="h-4 w-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* Preferences */}
              <div>
                <h2 className="font-serif text-2xl font-medium mb-6">Preferences (Optional)</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="metalPreference"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Metal Preference</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-custom-order-metal">
                              <SelectValue placeholder="Select metal type" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="gold">Gold</SelectItem>
                            <SelectItem value="silver">Silver</SelectItem>
                            <SelectItem value="rose-gold">Rose Gold</SelectItem>
                            <SelectItem value="white-gold">White Gold</SelectItem>
                            <SelectItem value="copper">Copper</SelectItem>
                            <SelectItem value="mixed">Mixed Metals</SelectItem>
                            <SelectItem value="no-preference">No Preference</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="gemstonePreference"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gemstone/Glass Preference</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="e.g., Blue glass, Amethyst, etc."
                            {...field}
                            data-testid="input-custom-order-gemstone"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="budgetRange"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Budget Range</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-custom-order-budget">
                              <SelectValue placeholder="Select budget range" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="under-100">Under $100</SelectItem>
                            <SelectItem value="100-250">$100 - $250</SelectItem>
                            <SelectItem value="250-500">$250 - $500</SelectItem>
                            <SelectItem value="500-1000">$500 - $1,000</SelectItem>
                            <SelectItem value="over-1000">Over $1,000</SelectItem>
                            <SelectItem value="flexible">Flexible</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    control={form.control}
                    name="timeline"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Timeline</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value}>
                          <FormControl>
                            <SelectTrigger data-testid="select-custom-order-timeline">
                              <SelectValue placeholder="When do you need it?" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            <SelectItem value="no-rush">No Rush</SelectItem>
                            <SelectItem value="1-2-weeks">1-2 Weeks</SelectItem>
                            <SelectItem value="3-4-weeks">3-4 Weeks</SelectItem>
                            <SelectItem value="1-2-months">1-2 Months</SelectItem>
                            <SelectItem value="specific-date">Specific Date (mention in description)</SelectItem>
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>

              {/* Submit Button */}
              <Card className="bg-muted/50">
                <CardContent className="pt-6">
                  <p className="text-sm text-muted-foreground mb-4">
                    By submitting this form, you're not committing to a purchase. We'll review your request and get back to you with a quote and timeline. There's no obligation until you approve the final design and pricing.
                  </p>
                  <Button
                    type="submit"
                    size="lg"
                    className="w-full"
                    disabled={submitOrderMutation.isPending || isUploading}
                    data-testid="button-submit-custom-order"
                  >
                    {submitOrderMutation.isPending ? "Submitting..." : "Submit Request"}
                  </Button>
                </CardContent>
              </Card>
            </form>
          </Form>
        </div>
      </section>
    </div>
  );
}
