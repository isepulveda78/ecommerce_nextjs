import { useEffect, useState, useCallback } from "react";
import { useQuery, useMutation } from "@tanstack/react-query";
import { useAuth } from "@/hooks/useAuth";
import { useToast } from "@/hooks/use-toast";
import { apiRequest, queryClient } from "@/lib/queryClient";
import { isUnauthorizedError } from "@/lib/authUtils";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Slider } from "@/components/ui/slider";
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
  DialogTrigger,
} from "@/components/ui/dialog";
import { Pencil, Trash2, Plus, Search, X, ChevronLeft, ChevronRight, Copy, ZoomIn, ZoomOut, Mail, Phone } from "lucide-react";
import ReactQuill from "react-quill";
import "react-quill/dist/quill.snow.css";
import Cropper from "react-easy-crop";
import type { Area } from "react-easy-crop";
import type { Product, InsertProduct, Category, InsertCategory, ColorVariant, InsertColorVariant, SiteSettings, InsertSiteSettings, CustomOrder, UpdateCustomOrderStatus, ContactMessage, User } from "@shared/schema";
import { Switch } from "@/components/ui/switch";
import { Badge } from "@/components/ui/badge";

export default function Admin() {
  const { toast } = useToast();
  const { isAuthenticated, isLoading: authLoading } = useAuth();
  
  // Product state
  const [isProductDialogOpen, setIsProductDialogOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [productFormData, setProductFormData] = useState<InsertProduct>({
    name: "",
    slug: "",
    description: "",
    price: "",
    category: "",
    colors: [],
    imageUrl: "",
    images: [],
    stock: 10,
  });
  const [productSlugManuallyEdited, setProductSlugManuallyEdited] = useState(false);

  // Product filter state
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [selectedColor, setSelectedColor] = useState("all");
  const [currentPage, setCurrentPage] = useState(1);
  
  // Image upload state
  const [isUploading, setIsUploading] = useState(false);

  // Category state
  const [isCategoryDialogOpen, setIsCategoryDialogOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState<Category | null>(null);
  const [categoryFormData, setCategoryFormData] = useState<InsertCategory>({
    name: "",
    slug: "",
    description: "",
  });
  const [slugManuallyEdited, setSlugManuallyEdited] = useState(false);

  // Color variant state
  const [isColorVariantDialogOpen, setIsColorVariantDialogOpen] = useState(false);
  const [editingColorVariant, setEditingColorVariant] = useState<ColorVariant | null>(null);
  const [colorVariantFormData, setColorVariantFormData] = useState<InsertColorVariant>({
    name: "",
    slug: "",
    hexValue: "",
  });
  const [colorSlugManuallyEdited, setColorSlugManuallyEdited] = useState(false);

  // Settings state
  const [settingsFormData, setSettingsFormData] = useState({
    heroImageUrl: "",
    heroTitle: "",
    heroSubtitle: "",
    logoUrl: "",
    faviconUrl: "",
    siteTitle: "",
    siteDescription: "",
    aboutHeroTitle: "",
    aboutHeroSubtitle: "",
    aboutStoryContent: "",
    aboutStoryImageUrl: "",
    aboutCraftsmanshipContent: "",
    aboutCraftsmanshipImageUrl: "",
    aboutEthicalContent: "",
    privacyStatement: "",
  });
  const [isUploadingHeroImage, setIsUploadingHeroImage] = useState(false);
  const [isUploadingLogo, setIsUploadingLogo] = useState(false);
  const [isUploadingFavicon, setIsUploadingFavicon] = useState(false);
  const [isUploadingStoryImage, setIsUploadingStoryImage] = useState(false);
  const [isUploadingCraftsmanshipImage, setIsUploadingCraftsmanshipImage] = useState(false);
  
  // Logo editor state
  const [isLogoEditorOpen, setIsLogoEditorOpen] = useState(false);
  const [logoImageSrc, setLogoImageSrc] = useState<string | null>(null);
  const [logoCrop, setLogoCrop] = useState({ x: 0, y: 0 });
  const [logoZoom, setLogoZoom] = useState(1);
  const [logoCroppedAreaPixels, setLogoCroppedAreaPixels] = useState<Area | null>(null);
  const [isSavingLogo, setIsSavingLogo] = useState(false);

  // Custom orders state
  const [customOrderStatusFilter, setCustomOrderStatusFilter] = useState("all");
  const [selectedCustomOrder, setSelectedCustomOrder] = useState<CustomOrder | null>(null);
  const [isCustomOrderDialogOpen, setIsCustomOrderDialogOpen] = useState(false);
  const [customOrderNotes, setCustomOrderNotes] = useState("");
  const [customOrderNewStatus, setCustomOrderNewStatus] = useState("");
  
  // Contact messages state
  const [selectedContactMessage, setSelectedContactMessage] = useState<ContactMessage | null>(null);
  const [isContactMessageDialogOpen, setIsContactMessageDialogOpen] = useState(false);

  // User management state
  const [userSearchQuery, setUserSearchQuery] = useState("");
  const [userSearchDebounced, setUserSearchDebounced] = useState("");
  const [userAdminFilter, setUserAdminFilter] = useState<'all' | '0' | '1'>('all');
  const [userCurrentPage, setUserCurrentPage] = useState(1);
  const usersPerPage = 10;

  // Debounce user search
  useEffect(() => {
    const timer = setTimeout(() => {
      setUserSearchDebounced(userSearchQuery);
    }, 300);
    return () => clearTimeout(timer);
  }, [userSearchQuery]);

  // Reset user page when filters change
  useEffect(() => {
    setUserCurrentPage(1);
  }, [userSearchDebounced, userAdminFilter]);

  // Redirect to login if not authenticated
  useEffect(() => {
    if (!authLoading && !isAuthenticated) {
      toast({
        title: "Unauthorized",
        description: "You need to log in to access the admin panel",
        variant: "destructive",
      });
      setTimeout(() => {
        window.location.href = "/api/login";
      }, 500);
    }
  }, [isAuthenticated, authLoading, toast]);

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [selectedCategory, selectedColor, searchQuery]);

  // Fetch products and categories
  const { data: productsResult, isLoading: productsLoading } = useQuery({
    queryKey: ["/api/products", selectedCategory, selectedColor, searchQuery, currentPage],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (selectedCategory !== "all") params.append("category", selectedCategory);
      if (selectedColor !== "all") params.append("color", selectedColor);
      if (searchQuery) params.append("search", searchQuery);
      params.append("page", currentPage.toString());
      params.append("limit", "12");

      const response = await fetch(`/api/products?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch products");
      return response.json();
    },
  });

  const products = productsResult?.products || [];
  const totalProducts = productsResult?.total || 0;
  const totalPages = productsResult?.totalPages || 1;

  // Clamp current page to valid range when total pages changes
  useEffect(() => {
    if (totalPages > 0 && currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [totalPages, currentPage]);

  const { data: categories, isLoading: categoriesLoading } = useQuery<Category[]>({
    queryKey: ["/api/admin/categories"],
  });

  const { data: colorVariants, isLoading: colorVariantsLoading } = useQuery<ColorVariant[]>({
    queryKey: ["/api/admin/color-variants"],
  });

  const { data: settings, isLoading: settingsLoading } = useQuery<SiteSettings | null>({
    queryKey: ["/api/settings"],
  });

  // Fetch custom orders
  const { data: customOrders, isLoading: customOrdersLoading } = useQuery<CustomOrder[]>({
    queryKey: ["/api/admin/custom-orders", customOrderStatusFilter],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (customOrderStatusFilter !== "all") params.append("status", customOrderStatusFilter);
      const response = await fetch(`/api/admin/custom-orders?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch custom orders");
      return response.json();
    },
  });

  // Fetch contact messages
  const { data: contactMessages, isLoading: contactMessagesLoading } = useQuery<ContactMessage[]>({
    queryKey: ["/api/admin/contact-messages"],
  });

  // Fetch users with filtering and pagination
  type SafeUser = Omit<User, 'passwordHash'>;
  interface UsersResult {
    users: SafeUser[];
    total: number;
    page: number;
    totalPages: number;
  }
  const { data: usersResult, isLoading: usersLoading } = useQuery<UsersResult>({
    queryKey: ["/api/admin/users", userSearchDebounced, userAdminFilter, userCurrentPage],
    queryFn: async () => {
      const params = new URLSearchParams();
      if (userSearchDebounced) params.append("search", userSearchDebounced);
      if (userAdminFilter !== "all") params.append("admin", userAdminFilter);
      params.append("page", userCurrentPage.toString());
      params.append("limit", usersPerPage.toString());
      const response = await fetch(`/api/admin/users?${params.toString()}`);
      if (!response.ok) throw new Error("Failed to fetch users");
      return response.json();
    },
  });

  // Load settings into form when available
  useEffect(() => {
    if (settings) {
      setSettingsFormData({
        heroImageUrl: settings.heroImageUrl || "",
        heroTitle: settings.heroTitle || "",
        heroSubtitle: settings.heroSubtitle || "",
        logoUrl: settings.logoUrl || "",
        faviconUrl: settings.faviconUrl || "",
        siteTitle: settings.siteTitle || "",
        siteDescription: settings.siteDescription || "",
        aboutHeroTitle: settings.aboutHeroTitle || "",
        aboutHeroSubtitle: settings.aboutHeroSubtitle || "",
        aboutStoryContent: settings.aboutStoryContent || "",
        aboutStoryImageUrl: settings.aboutStoryImageUrl || "",
        aboutCraftsmanshipContent: settings.aboutCraftsmanshipContent || "",
        aboutCraftsmanshipImageUrl: settings.aboutCraftsmanshipImageUrl || "",
        aboutEthicalContent: settings.aboutEthicalContent || "",
        privacyStatement: settings.privacyStatement || "",
      });
    }
  }, [settings]);

  // Product mutations
  const createProductMutation = useMutation({
    mutationFn: async (data: InsertProduct) => {
      await apiRequest("POST", "/api/admin/products", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product created successfully!" });
      setIsProductDialogOpen(false);
      resetProductForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateProductMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertProduct> }) => {
      await apiRequest("PUT", `/api/admin/products/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product updated successfully!" });
      setIsProductDialogOpen(false);
      resetProductForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteProductMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/products/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/products"] });
      toast({ title: "Product deleted successfully!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Category mutations
  const createCategoryMutation = useMutation({
    mutationFn: async (data: InsertCategory) => {
      await apiRequest("POST", "/api/admin/categories", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      toast({ title: "Category created successfully!" });
      setIsCategoryDialogOpen(false);
      resetCategoryForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateCategoryMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertCategory> }) => {
      await apiRequest("PUT", `/api/admin/categories/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      toast({ title: "Category updated successfully!" });
      setIsCategoryDialogOpen(false);
      resetCategoryForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteCategoryMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/categories/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/categories"] });
      toast({ title: "Category deleted successfully!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Color variant mutations
  const createColorVariantMutation = useMutation({
    mutationFn: async (data: InsertColorVariant) => {
      await apiRequest("POST", "/api/admin/color-variants", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/color-variants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/color-variants"] });
      toast({ title: "Color created successfully!" });
      setIsColorVariantDialogOpen(false);
      resetColorVariantForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const updateColorVariantMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: Partial<InsertColorVariant> }) => {
      await apiRequest("PUT", `/api/admin/color-variants/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/color-variants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/color-variants"] });
      toast({ title: "Color updated successfully!" });
      setIsColorVariantDialogOpen(false);
      resetColorVariantForm();
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteColorVariantMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/color-variants/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/color-variants"] });
      queryClient.invalidateQueries({ queryKey: ["/api/color-variants"] });
      toast({ title: "Color deleted successfully!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Settings mutation
  const updateSettingsMutation = useMutation({
    mutationFn: async (data: Partial<InsertSiteSettings>) => {
      await apiRequest("PUT", "/api/admin/settings", data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/settings"] });
      toast({ title: "Settings updated successfully!" });
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Custom order status mutation
  const updateCustomOrderStatusMutation = useMutation({
    mutationFn: async ({ id, data }: { id: string; data: UpdateCustomOrderStatus }) => {
      await apiRequest("PATCH", `/api/admin/custom-orders/${id}`, data);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/custom-orders"] });
      toast({ title: "Custom order updated successfully!" });
      setIsCustomOrderDialogOpen(false);
      setSelectedCustomOrder(null);
    },
    onError: (error: Error) => {
      if (isUnauthorizedError(error)) {
        toast({
          title: "Unauthorized",
          description: "Session expired. Logging in again...",
          variant: "destructive",
        });
        setTimeout(() => {
          window.location.href = "/api/login";
        }, 500);
        return;
      }
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Contact message mutations
  const markMessageReadMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("PATCH", `/api/admin/contact-messages/${id}/read`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contact-messages"] });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteMessageMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/contact-messages/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/contact-messages"] });
      toast({ title: "Message deleted" });
      setIsContactMessageDialogOpen(false);
      setSelectedContactMessage(null);
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // User management mutations
  const updateUserAdminMutation = useMutation({
    mutationFn: async ({ id, isAdmin }: { id: string; isAdmin: number }) => {
      await apiRequest("PATCH", `/api/admin/users/${id}/admin`, { isAdmin });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User updated successfully" });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const deleteUserMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/admin/users/${id}`, {});
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/admin/users"] });
      toast({ title: "User deleted" });
    },
    onError: (error: Error) => {
      toast({
        title: "Error",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  // Product handlers
  const resetProductForm = () => {
    setProductFormData({
      name: "",
      slug: "",
      description: "",
      price: "",
      category: "",
      colors: [],
      imageUrl: "",
      images: [],
      stock: 10,
    });
    setEditingProduct(null);
    setProductSlugManuallyEdited(false);
  };

  const handleEditProduct = (product: Product) => {
    setEditingProduct(product);
    setProductFormData({
      name: product.name,
      slug: product.slug,
      description: product.description,
      price: product.price,
      category: product.category,
      colors: product.colors || [],
      imageUrl: product.imageUrl,
      images: product.images || [],
      stock: product.stock,
    });
    setProductSlugManuallyEdited(true);
    setIsProductDialogOpen(true);
  };

  const handleDuplicateProduct = (product: Product) => {
    setEditingProduct(null);
    const copyName = `${product.name} (Copy)`;
    const copySlug = `${product.slug}-copy`;
    setProductFormData({
      name: copyName,
      slug: copySlug,
      description: product.description,
      price: product.price,
      category: product.category,
      colors: product.colors || [],
      imageUrl: product.imageUrl,
      images: product.images || [],
      stock: product.stock,
    });
    setProductSlugManuallyEdited(false);
    setIsProductDialogOpen(true);
  };

  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingProduct) {
      updateProductMutation.mutate({ id: editingProduct.id, data: productFormData });
    } else {
      createProductMutation.mutate(productFormData);
    }
  };

  // Category handlers
  const resetCategoryForm = () => {
    setCategoryFormData({
      name: "",
      slug: "",
      description: "",
    });
    setEditingCategory(null);
    setSlugManuallyEdited(false);
  };

  const handleEditCategory = (category: Category) => {
    setEditingCategory(category);
    setCategoryFormData({
      name: category.name,
      slug: category.slug,
      description: category.description || "",
    });
    setSlugManuallyEdited(true);
    setIsCategoryDialogOpen(true);
  };

  const handleCategorySubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingCategory) {
      updateCategoryMutation.mutate({ id: editingCategory.id, data: categoryFormData });
    } else {
      createCategoryMutation.mutate(categoryFormData);
    }
  };

  // Color variant handlers
  const resetColorVariantForm = () => {
    setColorVariantFormData({
      name: "",
      slug: "",
      hexValue: "",
    });
    setEditingColorVariant(null);
    setColorSlugManuallyEdited(false);
  };

  const handleEditColorVariant = (variant: ColorVariant) => {
    setEditingColorVariant(variant);
    setColorVariantFormData({
      name: variant.name,
      slug: variant.slug,
      hexValue: variant.hexValue || "",
    });
    setColorSlugManuallyEdited(true);
    setIsColorVariantDialogOpen(true);
  };

  const handleColorVariantSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (editingColorVariant) {
      updateColorVariantMutation.mutate({ id: editingColorVariant.id, data: colorVariantFormData });
    } else {
      createColorVariantMutation.mutate(colorVariantFormData);
    }
  };

  // Auto-generate slug from name
  const generateSlug = (name: string) => {
    return name.toLowerCase().replace(/\s+/g, '-').replace(/[^a-z0-9-]/g, '');
  };

  // Image upload handler for main image
  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Image must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      setProductFormData({ ...productFormData, imageUrl: response.url });
      toast({
        title: "Image uploaded successfully!",
        description: "The main image URL has been set",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Additional images upload handler
  const handleAdditionalImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Image must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      const currentImages = productFormData.images || [];
      setProductFormData({ ...productFormData, images: [...currentImages, response.url] });
      toast({
        title: "Image added!",
        description: "Additional image has been added",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      e.target.value = '';
    }
  };

  // Remove additional image
  const handleRemoveAdditionalImage = (index: number) => {
    const currentImages = productFormData.images || [];
    const newImages = currentImages.filter((_, i) => i !== index);
    setProductFormData({ ...productFormData, images: newImages });
  };

  // Move additional image left (decrease index)
  const handleMoveImageLeft = (index: number) => {
    if (index === 0) return;
    const currentImages = [...(productFormData.images || [])];
    [currentImages[index - 1], currentImages[index]] = [currentImages[index], currentImages[index - 1]];
    setProductFormData({ ...productFormData, images: currentImages });
  };

  // Move additional image right (increase index)
  const handleMoveImageRight = (index: number) => {
    const currentImages = [...(productFormData.images || [])];
    if (index === currentImages.length - 1) return;
    [currentImages[index], currentImages[index + 1]] = [currentImages[index + 1], currentImages[index]];
    setProductFormData({ ...productFormData, images: currentImages });
  };

  // Hero image upload handler for settings
  const handleHeroImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Image must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingHeroImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      setSettingsFormData({ ...settingsFormData, heroImageUrl: response.url });
      toast({
        title: "Image uploaded successfully!",
        description: "The hero image URL has been set",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsUploadingHeroImage(false);
      e.target.value = '';
    }
  };

  // Logo crop complete handler
  const onLogoCropComplete = useCallback((croppedArea: Area, croppedAreaPixels: Area) => {
    setLogoCroppedAreaPixels(croppedAreaPixels);
  }, []);

  // Helper function to create cropped image
  const createCroppedImage = async (imageSrc: string, pixelCrop: Area): Promise<Blob> => {
    const image = new Image();
    image.crossOrigin = "anonymous"; // Enable CORS for external images
    image.src = imageSrc;
    await new Promise((resolve, reject) => { 
      image.onload = resolve;
      image.onerror = () => reject(new Error('Failed to load image'));
    });

    const canvas = document.createElement('canvas');
    const ctx = canvas.getContext('2d', { alpha: true });
    if (!ctx) throw new Error('Could not get canvas context');

    canvas.width = pixelCrop.width;
    canvas.height = pixelCrop.height;

    // Clear canvas to transparent
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    ctx.drawImage(
      image,
      pixelCrop.x,
      pixelCrop.y,
      pixelCrop.width,
      pixelCrop.height,
      0,
      0,
      pixelCrop.width,
      pixelCrop.height
    );

    return new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Canvas to Blob failed'));
      }, 'image/png', 1);
    });
  };

  // Logo file selection handler - opens editor
  const handleLogoFileSelect = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Image must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    // Read file and open editor
    const reader = new FileReader();
    reader.onload = () => {
      setLogoImageSrc(reader.result as string);
      setLogoCrop({ x: 0, y: 0 });
      setLogoZoom(1);
      setIsLogoEditorOpen(true);
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // Open editor for existing logo
  const handleEditExistingLogo = () => {
    if (settingsFormData.logoUrl) {
      setLogoImageSrc(settingsFormData.logoUrl);
      setLogoCrop({ x: 0, y: 0 });
      setLogoZoom(1);
      setIsLogoEditorOpen(true);
    }
  };

  // Save cropped logo
  const handleSaveCroppedLogo = async () => {
    if (!logoImageSrc || !logoCroppedAreaPixels) return;

    setIsSavingLogo(true);
    try {
      const croppedBlob = await createCroppedImage(logoImageSrc, logoCroppedAreaPixels);
      const formData = new FormData();
      formData.append('image', croppedBlob, 'logo.png');

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      setSettingsFormData({ ...settingsFormData, logoUrl: response.url });
      setIsLogoEditorOpen(false);
      setLogoImageSrc(null);
      toast({
        title: "Logo saved successfully!",
        description: "Your cropped logo has been uploaded",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload logo",
        variant: "destructive",
      });
    } finally {
      setIsSavingLogo(false);
    }
  };

  // Favicon upload handler
  const handleFaviconUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file (PNG or ICO recommended)",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 1 * 1024 * 1024; // 1MB for favicon
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Favicon must be less than 1MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingFavicon(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      setSettingsFormData({ ...settingsFormData, faviconUrl: response.url });
      toast({
        title: "Favicon uploaded successfully!",
        description: "The favicon URL has been set",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload favicon",
        variant: "destructive",
      });
    } finally {
      setIsUploadingFavicon(false);
      e.target.value = '';
    }
  };

  // Story image upload handler for settings
  const handleStoryImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Image must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingStoryImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      setSettingsFormData({ ...settingsFormData, aboutStoryImageUrl: response.url });
      toast({
        title: "Image uploaded successfully!",
        description: "The brand story image has been set",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsUploadingStoryImage(false);
      e.target.value = '';
    }
  };

  // Craftsmanship image upload handler for settings
  const handleCraftsmanshipImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith('image/')) {
      toast({
        title: "Invalid file type",
        description: "Please select an image file",
        variant: "destructive",
      });
      return;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      toast({
        title: "File too large",
        description: "Image must be less than 10MB",
        variant: "destructive",
      });
      return;
    }

    setIsUploadingCraftsmanshipImage(true);
    try {
      const formData = new FormData();
      formData.append('image', file);

      const response = await apiRequest("POST", "/api/admin/upload-image", formData);

      setSettingsFormData({ ...settingsFormData, aboutCraftsmanshipImageUrl: response.url });
      toast({
        title: "Image uploaded successfully!",
        description: "The craftsmanship image has been set",
      });
    } catch (error: any) {
      toast({
        title: "Upload failed",
        description: error.message || "Failed to upload image",
        variant: "destructive",
      });
    } finally {
      setIsUploadingCraftsmanshipImage(false);
      e.target.value = '';
    }
  };

  const handleSettingsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    // Build payload with only non-empty values
    const payload: Partial<InsertSiteSettings> = {};
    
    // Normalize the hero image URL: trim whitespace and validate
    const normalizedHero = settingsFormData.heroImageUrl?.trim() ?? "";
    if (normalizedHero.length > 0) {
      payload.heroImageUrl = normalizedHero;
    }
    
    // Hero text fields - always include to allow clearing
    payload.heroTitle = settingsFormData.heroTitle?.trim() ?? "";
    payload.heroSubtitle = settingsFormData.heroSubtitle?.trim() ?? "";
    
    // Normalize the logo URL: trim whitespace and validate
    const normalizedLogo = settingsFormData.logoUrl?.trim() ?? "";
    if (normalizedLogo.length > 0) {
      payload.logoUrl = normalizedLogo;
    }
    
    // Normalize the favicon URL: trim whitespace and validate
    const normalizedFavicon = settingsFormData.faviconUrl?.trim() ?? "";
    if (normalizedFavicon.length > 0) {
      payload.faviconUrl = normalizedFavicon;
    }
    
    // SEO fields - always include to allow clearing
    payload.siteTitle = settingsFormData.siteTitle?.trim() ?? "";
    payload.siteDescription = settingsFormData.siteDescription?.trim() ?? "";
    
    // About page fields
    if (settingsFormData.aboutHeroTitle?.trim()) {
      payload.aboutHeroTitle = settingsFormData.aboutHeroTitle.trim();
    }
    if (settingsFormData.aboutHeroSubtitle?.trim()) {
      payload.aboutHeroSubtitle = settingsFormData.aboutHeroSubtitle.trim();
    }
    if (settingsFormData.aboutStoryContent?.trim()) {
      payload.aboutStoryContent = settingsFormData.aboutStoryContent.trim();
    }
    // Always include story image URL to allow clearing
    payload.aboutStoryImageUrl = settingsFormData.aboutStoryImageUrl?.trim() ?? "";
    if (settingsFormData.aboutCraftsmanshipContent?.trim()) {
      payload.aboutCraftsmanshipContent = settingsFormData.aboutCraftsmanshipContent.trim();
    }
    // Always include craftsmanship image URL to allow clearing
    payload.aboutCraftsmanshipImageUrl = settingsFormData.aboutCraftsmanshipImageUrl?.trim() ?? "";
    if (settingsFormData.aboutEthicalContent?.trim()) {
      payload.aboutEthicalContent = settingsFormData.aboutEthicalContent.trim();
    }
    
    // Privacy statement - always include to allow clearing
    payload.privacyStatement = settingsFormData.privacyStatement?.trim() ?? "";
    
    // Skip mutation if payload is empty (no changes to save)
    if (Object.keys(payload).length === 0) {
      toast({
        title: "Settings preserved",
        description: "No changes detected. Existing settings remain unchanged.",
      });
      return;
    }
    
    updateSettingsMutation.mutate(payload);
  };

  if (authLoading) {
    return <div className="flex items-center justify-center min-h-screen">Loading...</div>;
  }

  if (!isAuthenticated) {
    return null;
  }

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <h1 className="text-4xl font-serif font-bold mb-8" data-testid="heading-admin">Admin Panel</h1>

        <Tabs defaultValue="products" className="w-full">
          <TabsList className="mb-6 flex-wrap">
            <TabsTrigger value="products" data-testid="tab-products">Products</TabsTrigger>
            <TabsTrigger value="categories" data-testid="tab-categories">Categories</TabsTrigger>
            <TabsTrigger value="color-variants" data-testid="tab-color-variants">Colors</TabsTrigger>
            <TabsTrigger value="custom-orders" data-testid="tab-custom-orders">Custom Orders</TabsTrigger>
            <TabsTrigger value="messages" data-testid="tab-messages" className="relative">
              Messages
              {contactMessages && contactMessages.filter(m => m.isRead === 0).length > 0 && (
                <span className="ml-1.5 inline-flex items-center justify-center w-5 h-5 text-xs bg-primary text-primary-foreground rounded-full">
                  {contactMessages.filter(m => m.isRead === 0).length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger value="users" data-testid="tab-users">Users</TabsTrigger>
            <TabsTrigger value="settings" data-testid="tab-settings">Settings</TabsTrigger>
            <TabsTrigger value="about" data-testid="tab-about">About Page</TabsTrigger>
          </TabsList>

          {/* Products Tab */}
          <TabsContent value="products">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold">Products</h2>
                <p className="text-sm text-muted-foreground mt-1" data-testid="text-admin-product-count">
                  {totalProducts} {totalProducts === 1 ? 'product' : 'products'}
                </p>
              </div>
              <Dialog open={isProductDialogOpen} onOpenChange={setIsProductDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetProductForm} data-testid="button-add-product">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Product
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                  <DialogHeader>
                    <DialogTitle>{editingProduct ? "Edit Product" : "Add New Product"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleProductSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="name">Product Name</Label>
                      <Input
                        id="name"
                        value={productFormData.name}
                        onChange={(e) => {
                          const newName = e.target.value;
                          const newSlug = productSlugManuallyEdited 
                            ? productFormData.slug 
                            : newName.toLowerCase().replace(/[^a-z0-9\s-]/g, '').replace(/\s+/g, '-');
                          setProductFormData({ ...productFormData, name: newName, slug: newSlug });
                        }}
                        required
                        data-testid="input-product-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="slug">URL Slug</Label>
                      <Input
                        id="slug"
                        value={productFormData.slug}
                        onChange={(e) => {
                          setProductSlugManuallyEdited(true);
                          setProductFormData({ ...productFormData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') });
                        }}
                        placeholder="product-url-slug"
                        required
                        data-testid="input-product-slug"
                      />
                      <p className="text-xs text-muted-foreground mt-1">
                        This will appear in the URL: /product/{productFormData.slug || 'your-product-slug'}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="description">Description</Label>
                      <div className="mt-2 border rounded-md overflow-hidden [&_.ql-editor]:min-h-[200px]" data-testid="input-product-description">
                        <ReactQuill
                          theme="snow"
                          value={productFormData.description}
                          onChange={(value) => setProductFormData({ ...productFormData, description: value })}
                          placeholder="Describe your product..."
                          modules={{
                            toolbar: [
                              [{ 'header': [1, 2, 3, false] }],
                              ['bold', 'italic', 'underline'],
                              [{ 'align': [] }],
                              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                              [{ 'indent': '-1'}, { 'indent': '+1' }],
                              ['link'],
                              ['clean']
                            ]
                          }}
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="price">Price (USD)</Label>
                        <Input
                          id="price"
                          type="text"
                          value={productFormData.price}
                          onChange={(e) => setProductFormData({ ...productFormData, price: e.target.value })}
                          placeholder="999.00"
                          required
                          data-testid="input-product-price"
                        />
                      </div>
                      <div>
                        <Label htmlFor="stock">Stock</Label>
                        <Input
                          id="stock"
                          type="number"
                          value={productFormData.stock}
                          onChange={(e) => setProductFormData({ ...productFormData, stock: parseInt(e.target.value) })}
                          required
                          data-testid="input-product-stock"
                        />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <div>
                        <Label htmlFor="category">Category</Label>
                        <Select
                          value={productFormData.category}
                          onValueChange={(value) => setProductFormData({ ...productFormData, category: value })}
                        >
                          <SelectTrigger data-testid="select-product-category">
                            <SelectValue placeholder="Select category" />
                          </SelectTrigger>
                          <SelectContent>
                            {categories?.map((category) => (
                              <SelectItem key={category.id} value={category.slug}>
                                {category.name}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
                      <div>
                        <Label>Available Colors</Label>
                        <div className="border rounded-md p-3 space-y-2 max-h-40 overflow-y-auto bg-background" data-testid="select-product-colors">
                          {colorVariants && colorVariants.length > 0 ? (
                            colorVariants.map((variant) => (
                              <label key={variant.id} className="flex items-center gap-2 cursor-pointer hover:bg-muted/50 p-1 rounded">
                                <input
                                  type="checkbox"
                                  checked={productFormData.colors?.includes(variant.slug) || false}
                                  onChange={(e) => {
                                    const currentColors = productFormData.colors || [];
                                    if (e.target.checked) {
                                      setProductFormData({ ...productFormData, colors: [...currentColors, variant.slug] });
                                    } else {
                                      setProductFormData({ ...productFormData, colors: currentColors.filter(c => c !== variant.slug) });
                                    }
                                  }}
                                  className="w-4 h-4 rounded border-gray-300"
                                  data-testid={`checkbox-color-${variant.slug}`}
                                />
                                {variant.hexValue && (
                                  <div 
                                    className="w-4 h-4 rounded-full border"
                                    style={{ backgroundColor: variant.hexValue }}
                                  />
                                )}
                                <span className="text-sm">{variant.name}</span>
                              </label>
                            ))
                          ) : (
                            <p className="text-sm text-muted-foreground">No colors available</p>
                          )}
                        </div>
                        {productFormData.colors && productFormData.colors.length > 0 && (
                          <p className="text-xs text-muted-foreground mt-1">
                            {productFormData.colors.length} color{productFormData.colors.length > 1 ? 's' : ''} selected
                          </p>
                        )}
                      </div>
                    </div>
                    <div>
                      <Label htmlFor="imageUrl">Image URL</Label>
                      <Input
                        id="imageUrl"
                        value={productFormData.imageUrl}
                        onChange={(e) => setProductFormData({ ...productFormData, imageUrl: e.target.value })}
                        placeholder="https://i.ibb.co/..."
                        required
                        data-testid="input-product-image"
                      />
                      <div className="mt-3 flex items-center gap-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleImageUpload}
                          disabled={isUploading}
                          className="hidden"
                          id="image-upload"
                        />
                        <label htmlFor="image-upload">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isUploading}
                            asChild
                            data-testid="button-upload-image"
                          >
                            <span>
                              {isUploading ? "Uploading..." : "Upload Image"}
                            </span>
                          </Button>
                        </label>
                        <p className="text-sm text-muted-foreground">
                          {isUploading ? "Uploading to ImgBB..." : "Or paste URL directly above"}
                        </p>
                      </div>
                      {productFormData.imageUrl && (
                        <div className="mt-3">
                          <p className="text-sm text-muted-foreground mb-2">Main Image Preview:</p>
                          <div className="w-32 h-32 border rounded-md overflow-hidden bg-muted">
                            <img
                              src={productFormData.imageUrl}
                              alt="Preview"
                              className="w-full h-full object-cover"
                              onError={(e) => {
                                (e.target as HTMLImageElement).style.display = 'none';
                                (e.target as HTMLImageElement).nextElementSibling?.classList.remove('hidden');
                              }}
                              onLoad={(e) => {
                                (e.target as HTMLImageElement).style.display = 'block';
                                (e.target as HTMLImageElement).nextElementSibling?.classList.add('hidden');
                              }}
                            />
                            <div className="w-full h-full flex items-center justify-center text-xs text-muted-foreground text-center p-2">
                              Image failed to load. Use the Upload button instead.
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div>
                      <Label>Additional Images (Gallery)</Label>
                      <p className="text-sm text-muted-foreground mb-2">Add more images to create a product gallery</p>
                      <div className="flex items-center gap-3 mb-3">
                        <input
                          type="file"
                          accept="image/*"
                          onChange={handleAdditionalImageUpload}
                          disabled={isUploading}
                          className="hidden"
                          id="additional-image-upload"
                        />
                        <label htmlFor="additional-image-upload">
                          <Button
                            type="button"
                            variant="outline"
                            disabled={isUploading}
                            asChild
                            data-testid="button-add-additional-image"
                          >
                            <span>
                              <Plus className="w-4 h-4 mr-2" />
                              {isUploading ? "Uploading..." : "Add Image"}
                            </span>
                          </Button>
                        </label>
                      </div>
                      {productFormData.images && productFormData.images.length > 0 && (
                        <div className="grid grid-cols-4 gap-3">
                          {productFormData.images.map((url, index) => (
                            <div key={index} className="relative group">
                              <div className="w-full aspect-square border rounded-md overflow-hidden bg-muted">
                                <img
                                  src={url}
                                  alt={`Gallery ${index + 1}`}
                                  className="w-full h-full object-cover"
                                />
                              </div>
                              <Button
                                type="button"
                                variant="destructive"
                                size="icon"
                                className="absolute -top-2 -right-2 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                                onClick={() => handleRemoveAdditionalImage(index)}
                                data-testid={`button-remove-image-${index}`}
                              >
                                <X className="w-3 h-3" />
                              </Button>
                              {/* Move buttons */}
                              <div className="absolute bottom-1 left-1/2 -translate-x-1/2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleMoveImageLeft(index)}
                                  disabled={index === 0}
                                  data-testid={`button-move-left-${index}`}
                                >
                                  <ChevronLeft className="w-3 h-3" />
                                </Button>
                                <Button
                                  type="button"
                                  variant="secondary"
                                  size="icon"
                                  className="h-6 w-6"
                                  onClick={() => handleMoveImageRight(index)}
                                  disabled={index === productFormData.images!.length - 1}
                                  data-testid={`button-move-right-${index}`}
                                >
                                  <ChevronRight className="w-3 h-3" />
                                </Button>
                              </div>
                              {/* Position indicator */}
                              <div className="absolute top-1 left-1 bg-background/80 backdrop-blur-sm rounded px-1.5 py-0.5 text-xs font-medium">
                                {index + 1}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsProductDialogOpen(false)}
                        data-testid="button-cancel"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" data-testid="button-save-product">
                        {editingProduct ? "Update Product" : "Create Product"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {/* Product Filters */}
            <Card className="mb-6 p-4">
              <div className="flex flex-wrap gap-4 items-end">
                <div className="flex-1 min-w-[200px]">
                  <Label htmlFor="admin-search" className="mb-2 block">Search</Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="admin-search"
                      type="text"
                      placeholder="Search products..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      className="pl-10"
                      data-testid="input-admin-search"
                    />
                    {searchQuery && (
                      <Button
                        variant="ghost"
                        size="icon"
                        className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7"
                        onClick={() => setSearchQuery("")}
                        data-testid="button-clear-search"
                      >
                        <X className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </div>
                <div className="w-[180px]">
                  <Label htmlFor="admin-category-filter" className="mb-2 block">Category</Label>
                  <Select value={selectedCategory} onValueChange={setSelectedCategory}>
                    <SelectTrigger id="admin-category-filter" data-testid="select-admin-category">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Categories</SelectItem>
                      {categories?.map((category) => (
                        <SelectItem key={category.id} value={category.slug}>
                          {category.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="w-[180px]">
                  <Label htmlFor="admin-color-filter" className="mb-2 block">Color</Label>
                  <Select value={selectedColor} onValueChange={setSelectedColor}>
                    <SelectTrigger id="admin-color-filter" data-testid="select-admin-color">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Colors</SelectItem>
                      {colorVariants?.map((variant) => (
                        <SelectItem key={variant.id} value={variant.slug}>
                          <div className="flex items-center gap-2">
                            {variant.hexValue && (
                              <div 
                                className="w-4 h-4 rounded-full border"
                                style={{ backgroundColor: variant.hexValue }}
                              />
                            )}
                            {variant.name}
                          </div>
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {(searchQuery || selectedCategory !== "all" || selectedColor !== "all") && (
                  <Button
                    variant="outline"
                    onClick={() => {
                      setSearchQuery("");
                      setSelectedCategory("all");
                      setSelectedColor("all");
                    }}
                    data-testid="button-clear-all-filters"
                  >
                    Clear Filters
                  </Button>
                )}
              </div>
            </Card>

            {productsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : products.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground" data-testid="empty-state-admin-products">
                  No products found matching your filters.
                </p>
              </Card>
            ) : (
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left p-4 font-semibold">Image</th>
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Category</th>
                        <th className="text-left p-4 font-semibold">Price</th>
                        <th className="text-left p-4 font-semibold">Stock</th>
                        <th className="text-right p-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {products?.map((product: Product) => (
                        <tr key={product.id} className="border-b last:border-0" data-testid={`row-product-${product.id}`}>
                          <td className="p-4">
                            <img
                              src={product.imageUrl}
                              alt={product.name}
                              className="w-16 h-16 object-cover rounded"
                            />
                          </td>
                          <td className="p-4 font-medium">{product.name}</td>
                          <td className="p-4 capitalize">{product.category}</td>
                          <td className="p-4">${product.price}</td>
                          <td className="p-4">{product.stock}</td>
                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleDuplicateProduct(product)}
                                title="Duplicate product"
                                data-testid={`button-duplicate-${product.id}`}
                              >
                                <Copy className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditProduct(product)}
                                title="Edit product"
                                data-testid={`button-edit-${product.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm("Are you sure you want to delete this product?")) {
                                    deleteProductMutation.mutate(product.id);
                                  }
                                }}
                                title="Delete product"
                                data-testid={`button-delete-${product.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}

            {/* Pagination Controls */}
            {!productsLoading && products.length > 0 && totalPages > 1 && (
              <div className="flex justify-center gap-2 mt-6">
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                  disabled={currentPage === 1}
                  data-testid="button-prev-page"
                >
                  Previous
                </Button>
                {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                  <Button
                    key={page}
                    variant={currentPage === page ? "default" : "outline"}
                    size="icon"
                    onClick={() => setCurrentPage(page)}
                    data-testid={`button-page-${page}`}
                  >
                    {page}
                  </Button>
                ))}
                <Button
                  variant="outline"
                  onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                  disabled={currentPage === totalPages}
                  data-testid="button-next-page"
                >
                  Next
                </Button>
              </div>
            )}
          </TabsContent>

          {/* Categories Tab */}
          <TabsContent value="categories">
            <div className="mb-6 flex justify-between items-center">
              <h2 className="text-2xl font-semibold">Categories</h2>
              <Dialog open={isCategoryDialogOpen} onOpenChange={setIsCategoryDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetCategoryForm} data-testid="button-add-category">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Category
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{editingCategory ? "Edit Category" : "Add New Category"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleCategorySubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="category-name">Category Name</Label>
                      <Input
                        id="category-name"
                        value={categoryFormData.name}
                        onChange={(e) => {
                          const name = e.target.value;
                          setCategoryFormData((prev) => ({ 
                            ...prev, 
                            name,
                            slug: slugManuallyEdited ? prev.slug : generateSlug(name)
                          }));
                        }}
                        required
                        data-testid="input-category-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="category-slug">Slug</Label>
                      <Input
                        id="category-slug"
                        value={categoryFormData.slug}
                        onChange={(e) => {
                          setCategoryFormData({ ...categoryFormData, slug: e.target.value });
                          setSlugManuallyEdited(true);
                        }}
                        required
                        data-testid="input-category-slug"
                        placeholder="e.g., rings, necklaces"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        {editingCategory 
                          ? "URL identifier for this category" 
                          : "Auto-generated from name, or enter manually"}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="category-description">Description (Optional)</Label>
                      <Textarea
                        id="category-description"
                        value={categoryFormData.description || ""}
                        onChange={(e) => setCategoryFormData({ ...categoryFormData, description: e.target.value })}
                        rows={3}
                        data-testid="input-category-description"
                      />
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsCategoryDialogOpen(false)}
                        data-testid="button-cancel-category"
                      >
                        Cancel
                      </Button>
                      <Button type="submit" data-testid="button-save-category">
                        {editingCategory ? "Update Category" : "Create Category"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {categoriesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : (
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Slug</th>
                        <th className="text-left p-4 font-semibold">Description</th>
                        <th className="text-right p-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {categories?.map((category) => (
                        <tr key={category.id} className="border-b last:border-0" data-testid={`row-category-${category.id}`}>
                          <td className="p-4 font-medium">{category.name}</td>
                          <td className="p-4 text-muted-foreground">{category.slug}</td>
                          <td className="p-4 text-muted-foreground">{category.description || '-'}</td>
                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditCategory(category)}
                                data-testid={`button-edit-category-${category.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm("Are you sure you want to delete this category?")) {
                                    deleteCategoryMutation.mutate(category.id);
                                  }
                                }}
                                data-testid={`button-delete-category-${category.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Color Variants Tab */}
          <TabsContent value="color-variants">
            <div className="mb-6 flex justify-between items-center">
              <div>
                <h2 className="text-2xl font-semibold">Color Variants</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  Manage colors available for products
                </p>
              </div>
              <Dialog open={isColorVariantDialogOpen} onOpenChange={setIsColorVariantDialogOpen}>
                <DialogTrigger asChild>
                  <Button onClick={resetColorVariantForm} data-testid="button-add-color">
                    <Plus className="h-4 w-4 mr-2" />
                    Add Color
                  </Button>
                </DialogTrigger>
                <DialogContent className="max-w-lg">
                  <DialogHeader>
                    <DialogTitle>{editingColorVariant ? "Edit Color" : "Add New Color"}</DialogTitle>
                  </DialogHeader>
                  <form onSubmit={handleColorVariantSubmit} className="space-y-4">
                    <div>
                      <Label htmlFor="color-name">Color Name</Label>
                      <Input
                        id="color-name"
                        value={colorVariantFormData.name}
                        onChange={(e) => {
                          const name = e.target.value;
                          setColorVariantFormData((prev) => ({ 
                            ...prev, 
                            name,
                            slug: colorSlugManuallyEdited ? prev.slug : generateSlug(name)
                          }));
                        }}
                        required
                        placeholder="e.g., Ocean Blue"
                        data-testid="input-color-name"
                      />
                    </div>
                    <div>
                      <Label htmlFor="color-slug">Slug</Label>
                      <Input
                        id="color-slug"
                        value={colorVariantFormData.slug}
                        onChange={(e) => {
                          setColorVariantFormData({ ...colorVariantFormData, slug: e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, '') });
                          setColorSlugManuallyEdited(true);
                        }}
                        required
                        placeholder="e.g., ocean-blue"
                        data-testid="input-color-slug"
                      />
                      <p className="text-sm text-muted-foreground mt-1">
                        {editingColorVariant 
                          ? "URL-friendly identifier" 
                          : "Auto-generated from name, or enter manually"}
                      </p>
                    </div>
                    <div>
                      <Label htmlFor="color-hex">Hex Color (Optional)</Label>
                      <div className="flex gap-2">
                        <Input
                          id="color-hex"
                          value={colorVariantFormData.hexValue || ""}
                          onChange={(e) => {
                            let value = e.target.value;
                            if (value && !value.startsWith('#')) {
                              value = '#' + value;
                            }
                            setColorVariantFormData({ ...colorVariantFormData, hexValue: value });
                          }}
                          placeholder="#FF5733"
                          maxLength={7}
                          data-testid="input-color-hex"
                        />
                        {colorVariantFormData.hexValue && /^#[0-9A-Fa-f]{6}$/.test(colorVariantFormData.hexValue) && (
                          <div 
                            className="w-10 h-10 rounded border flex-shrink-0"
                            style={{ backgroundColor: colorVariantFormData.hexValue }}
                          />
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1">
                        Used for color preview swatch
                      </p>
                    </div>
                    <div className="flex justify-end gap-2 pt-4">
                      <Button
                        type="button"
                        variant="outline"
                        onClick={() => setIsColorVariantDialogOpen(false)}
                        data-testid="button-cancel-color"
                      >
                        Cancel
                      </Button>
                      <Button 
                        type="submit" 
                        disabled={createColorVariantMutation.isPending || updateColorVariantMutation.isPending}
                        data-testid="button-save-color"
                      >
                        {editingColorVariant ? "Update Color" : "Create Color"}
                      </Button>
                    </div>
                  </form>
                </DialogContent>
              </Dialog>
            </div>

            {colorVariantsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : !colorVariants || colorVariants.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground mb-4">No color variants yet.</p>
                <Button onClick={() => { resetColorVariantForm(); setIsColorVariantDialogOpen(true); }}>
                  <Plus className="h-4 w-4 mr-2" />
                  Add Your First Color
                </Button>
              </Card>
            ) : (
              <Card>
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead className="border-b">
                      <tr>
                        <th className="text-left p-4 font-semibold">Preview</th>
                        <th className="text-left p-4 font-semibold">Name</th>
                        <th className="text-left p-4 font-semibold">Slug</th>
                        <th className="text-left p-4 font-semibold">Hex Value</th>
                        <th className="text-right p-4 font-semibold">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {colorVariants.map((variant) => (
                        <tr key={variant.id} className="border-b last:border-0" data-testid={`row-color-${variant.id}`}>
                          <td className="p-4">
                            {variant.hexValue ? (
                              <div 
                                className="w-8 h-8 rounded border"
                                style={{ backgroundColor: variant.hexValue }}
                              />
                            ) : (
                              <div className="w-8 h-8 rounded border bg-muted flex items-center justify-center text-xs text-muted-foreground">
                                N/A
                              </div>
                            )}
                          </td>
                          <td className="p-4 font-medium">{variant.name}</td>
                          <td className="p-4 text-muted-foreground">{variant.slug}</td>
                          <td className="p-4 text-muted-foreground font-mono">{variant.hexValue || '-'}</td>
                          <td className="p-4">
                            <div className="flex justify-end gap-2">
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => handleEditColorVariant(variant)}
                                data-testid={`button-edit-color-${variant.id}`}
                              >
                                <Pencil className="h-4 w-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="icon"
                                onClick={() => {
                                  if (confirm("Are you sure you want to delete this color? This will fail if any products are using it.")) {
                                    deleteColorVariantMutation.mutate(variant.id);
                                  }
                                }}
                                disabled={deleteColorVariantMutation.isPending}
                                data-testid={`button-delete-color-${variant.id}`}
                              >
                                <Trash2 className="h-4 w-4" />
                              </Button>
                            </div>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </Card>
            )}
          </TabsContent>

          {/* Custom Orders Tab */}
          <TabsContent value="custom-orders">
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Custom Order Requests</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {customOrders?.length || 0} {(customOrders?.length || 0) === 1 ? 'request' : 'requests'}
                </p>
              </div>
              <Select value={customOrderStatusFilter} onValueChange={setCustomOrderStatusFilter}>
                <SelectTrigger className="w-[180px]" data-testid="select-custom-order-status-filter">
                  <SelectValue placeholder="Filter by status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="reviewing">Reviewing</SelectItem>
                  <SelectItem value="quoted">Quoted</SelectItem>
                  <SelectItem value="accepted">Accepted</SelectItem>
                  <SelectItem value="in_progress">In Progress</SelectItem>
                  <SelectItem value="completed">Completed</SelectItem>
                  <SelectItem value="declined">Declined</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {customOrdersLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : !customOrders || customOrders.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No custom order requests yet.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {customOrders.map((order) => (
                  <Card 
                    key={order.id} 
                    className="p-6 cursor-pointer hover-elevate"
                    onClick={() => {
                      setSelectedCustomOrder(order);
                      setCustomOrderNotes(order.adminNotes || "");
                      setCustomOrderNewStatus(order.status);
                      setIsCustomOrderDialogOpen(true);
                    }}
                    data-testid={`card-custom-order-${order.id}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{order.customerName}</h3>
                          <Badge 
                            variant={
                              order.status === "completed" ? "default" :
                              order.status === "declined" ? "destructive" :
                              order.status === "pending" ? "secondary" :
                              "outline"
                            }
                            data-testid={`badge-status-${order.id}`}
                          >
                            {order.status.replace(/_/g, " ")}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">{order.customerEmail}</p>
                        <p className="text-sm line-clamp-2" dangerouslySetInnerHTML={{ __html: order.description }} />
                        {order.referenceImages && order.referenceImages.length > 0 && (
                          <div className="flex gap-2 mt-3">
                            {order.referenceImages.slice(0, 4).map((img, idx) => (
                              <img 
                                key={idx} 
                                src={img} 
                                alt={`Reference ${idx + 1}`} 
                                className="w-12 h-12 object-cover rounded"
                              />
                            ))}
                            {order.referenceImages.length > 4 && (
                              <div className="w-12 h-12 bg-muted rounded flex items-center justify-center text-sm text-muted-foreground">
                                +{order.referenceImages.length - 4}
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                      <div className="text-sm text-muted-foreground text-right">
                        <p>{new Date(order.createdAt).toLocaleDateString()}</p>
                        {order.budgetRange && (
                          <p className="mt-1">Budget: {order.budgetRange.replace(/-/g, " ")}</p>
                        )}
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Custom Order Detail Dialog */}
            <Dialog open={isCustomOrderDialogOpen} onOpenChange={setIsCustomOrderDialogOpen}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Custom Order Details</DialogTitle>
                </DialogHeader>
                {selectedCustomOrder && (
                  <div className="space-y-6">
                    {/* Customer Info Card */}
                    <Card className="p-4 bg-muted/50">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{selectedCustomOrder.customerName}</h3>
                          <p className="text-sm text-muted-foreground mb-3">
                            Submitted on {new Date(selectedCustomOrder.createdAt).toLocaleDateString()} at {new Date(selectedCustomOrder.createdAt).toLocaleTimeString()}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const subject = encodeURIComponent(`Re: Your Custom Order Request`);
                                const body = encodeURIComponent(`Hi ${selectedCustomOrder.customerName},\n\nThank you for your custom order request. \n\n`);
                                window.open(`mailto:${selectedCustomOrder.customerEmail}?subject=${subject}&body=${body}`, '_blank');
                              }}
                              data-testid="button-email-customer"
                            >
                              <Mail className="h-4 w-4 mr-2" />
                              Email: {selectedCustomOrder.customerEmail}
                            </Button>
                            {selectedCustomOrder.customerPhone && (
                              <Button
                                variant="outline"
                                size="sm"
                                onClick={() => window.open(`tel:${selectedCustomOrder.customerPhone}`, '_blank')}
                                data-testid="button-call-customer"
                              >
                                <Phone className="h-4 w-4 mr-2" />
                                Call: {selectedCustomOrder.customerPhone}
                              </Button>
                            )}
                          </div>
                        </div>
                        <Badge 
                          variant={
                            selectedCustomOrder.status === "completed" ? "default" :
                            selectedCustomOrder.status === "declined" ? "destructive" :
                            selectedCustomOrder.status === "pending" ? "secondary" :
                            "outline"
                          }
                          className="text-sm"
                        >
                          {selectedCustomOrder.status.replace(/_/g, " ")}
                        </Badge>
                      </div>
                    </Card>

                    <div>
                      <Label className="text-muted-foreground text-sm">Description</Label>
                      <div 
                        className="mt-1 p-3 bg-muted rounded-lg prose prose-sm max-w-none"
                        dangerouslySetInnerHTML={{ __html: selectedCustomOrder.description }}
                      />
                    </div>

                    {selectedCustomOrder.referenceImages && selectedCustomOrder.referenceImages.length > 0 && (
                      <div>
                        <Label className="text-muted-foreground text-sm">Reference Images</Label>
                        <div className="grid grid-cols-3 gap-2 mt-2">
                          {selectedCustomOrder.referenceImages.map((img, idx) => (
                            <a key={idx} href={img} target="_blank" rel="noopener noreferrer">
                              <img 
                                src={img} 
                                alt={`Reference ${idx + 1}`} 
                                className="w-full h-24 object-cover rounded hover:opacity-80 transition-opacity"
                              />
                            </a>
                          ))}
                        </div>
                      </div>
                    )}

                    <div className="grid grid-cols-2 gap-4">
                      {selectedCustomOrder.metalPreference && (
                        <div>
                          <Label className="text-muted-foreground text-sm">Metal Preference</Label>
                          <p className="font-medium capitalize">{selectedCustomOrder.metalPreference.replace(/-/g, " ")}</p>
                        </div>
                      )}
                      {selectedCustomOrder.gemstonePreference && (
                        <div>
                          <Label className="text-muted-foreground text-sm">Gemstone/Glass</Label>
                          <p className="font-medium">{selectedCustomOrder.gemstonePreference}</p>
                        </div>
                      )}
                      {selectedCustomOrder.budgetRange && (
                        <div>
                          <Label className="text-muted-foreground text-sm">Budget Range</Label>
                          <p className="font-medium">{selectedCustomOrder.budgetRange.replace(/-/g, " ")}</p>
                        </div>
                      )}
                      {selectedCustomOrder.timeline && (
                        <div>
                          <Label className="text-muted-foreground text-sm">Timeline</Label>
                          <p className="font-medium capitalize">{selectedCustomOrder.timeline.replace(/-/g, " ")}</p>
                        </div>
                      )}
                    </div>

                    <div className="border-t pt-6 space-y-4">
                      <div>
                        <Label htmlFor="order-status">Status</Label>
                        <Select value={customOrderNewStatus} onValueChange={setCustomOrderNewStatus}>
                          <SelectTrigger data-testid="select-update-custom-order-status">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="pending">Pending</SelectItem>
                            <SelectItem value="reviewing">Reviewing</SelectItem>
                            <SelectItem value="quoted">Quoted</SelectItem>
                            <SelectItem value="accepted">Accepted</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="declined">Declined</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      <div>
                        <Label htmlFor="admin-notes">Admin Notes</Label>
                        <Textarea
                          id="admin-notes"
                          value={customOrderNotes}
                          onChange={(e) => setCustomOrderNotes(e.target.value)}
                          placeholder="Add internal notes about this request..."
                          className="mt-1"
                          data-testid="textarea-admin-notes"
                        />
                      </div>

                      <Button
                        onClick={() => {
                          if (selectedCustomOrder) {
                            updateCustomOrderStatusMutation.mutate({
                              id: selectedCustomOrder.id,
                              data: {
                                status: customOrderNewStatus as UpdateCustomOrderStatus["status"],
                                adminNotes: customOrderNotes,
                              },
                            });
                          }
                        }}
                        disabled={updateCustomOrderStatusMutation.isPending}
                        className="w-full"
                        data-testid="button-update-custom-order"
                      >
                        {updateCustomOrderStatusMutation.isPending ? "Updating..." : "Update Order"}
                      </Button>
                    </div>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Messages Tab */}
          <TabsContent value="messages">
            <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
              <div>
                <h2 className="text-2xl font-semibold">Contact Messages</h2>
                <p className="text-sm text-muted-foreground mt-1">
                  {contactMessages?.length || 0} {(contactMessages?.length || 0) === 1 ? 'message' : 'messages'}
                  {contactMessages && contactMessages.filter(m => m.isRead === 0).length > 0 && (
                    <span className="ml-2 text-primary">
                      ({contactMessages.filter(m => m.isRead === 0).length} unread)
                    </span>
                  )}
                </p>
              </div>
            </div>

            {contactMessagesLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : !contactMessages || contactMessages.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">No messages yet.</p>
              </Card>
            ) : (
              <div className="space-y-4">
                {contactMessages.map((message) => (
                  <Card 
                    key={message.id} 
                    className={`p-6 cursor-pointer hover-elevate ${message.isRead === 0 ? 'border-l-4 border-l-primary' : ''}`}
                    onClick={() => {
                      setSelectedContactMessage(message);
                      setIsContactMessageDialogOpen(true);
                      if (message.isRead === 0) {
                        markMessageReadMutation.mutate(message.id);
                      }
                    }}
                    data-testid={`card-message-${message.id}`}
                  >
                    <div className="flex flex-col md:flex-row md:items-start justify-between gap-4">
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <h3 className="font-semibold">{message.name}</h3>
                          {message.isRead === 0 && (
                            <Badge variant="default" data-testid={`badge-unread-${message.id}`}>
                              New
                            </Badge>
                          )}
                        </div>
                        <p className="text-sm text-muted-foreground mb-1">{message.email}</p>
                        <p className="font-medium text-sm mb-2">{message.subject}</p>
                        <p className="text-sm text-muted-foreground line-clamp-2">{message.message}</p>
                      </div>
                      <div className="text-sm text-muted-foreground text-right">
                        <p>{new Date(message.createdAt).toLocaleDateString()}</p>
                        <p className="text-xs">{new Date(message.createdAt).toLocaleTimeString()}</p>
                      </div>
                    </div>
                  </Card>
                ))}
              </div>
            )}

            {/* Message Detail Dialog */}
            <Dialog open={isContactMessageDialogOpen} onOpenChange={setIsContactMessageDialogOpen}>
              <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>Message Details</DialogTitle>
                </DialogHeader>
                {selectedContactMessage && (
                  <div className="space-y-6">
                    {/* Sender Info Card */}
                    <Card className="p-4 bg-muted/50">
                      <div className="flex items-start justify-between gap-4">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{selectedContactMessage.name}</h3>
                          <p className="text-sm text-muted-foreground mb-3">
                            Received on {new Date(selectedContactMessage.createdAt).toLocaleDateString()} at {new Date(selectedContactMessage.createdAt).toLocaleTimeString()}
                          </p>
                          <div className="flex flex-wrap gap-2">
                            <Button
                              variant="outline"
                              size="sm"
                              onClick={() => {
                                const subject = encodeURIComponent(`Re: ${selectedContactMessage.subject}`);
                                const body = encodeURIComponent(`Hi ${selectedContactMessage.name},\n\nThank you for reaching out to us.\n\n`);
                                window.open(`mailto:${selectedContactMessage.email}?subject=${subject}&body=${body}`, '_blank');
                              }}
                              data-testid="button-reply-email"
                            >
                              <Mail className="h-4 w-4 mr-2" />
                              Reply: {selectedContactMessage.email}
                            </Button>
                          </div>
                        </div>
                      </div>
                    </Card>

                    <div>
                      <Label className="text-muted-foreground">Subject</Label>
                      <p className="font-medium text-lg">{selectedContactMessage.subject}</p>
                    </div>

                    <div>
                      <Label className="text-muted-foreground">Message</Label>
                      <div className="mt-2 p-4 bg-muted/30 rounded-lg whitespace-pre-wrap">
                        {selectedContactMessage.message}
                      </div>
                    </div>

                    <Button
                      variant="destructive"
                      onClick={() => {
                        if (confirm("Are you sure you want to delete this message?")) {
                          deleteMessageMutation.mutate(selectedContactMessage.id);
                        }
                      }}
                      disabled={deleteMessageMutation.isPending}
                      className="w-full"
                      data-testid="button-delete-message"
                    >
                      {deleteMessageMutation.isPending ? "Deleting..." : "Delete Message"}
                    </Button>
                  </div>
                )}
              </DialogContent>
            </Dialog>
          </TabsContent>

          {/* Users Tab */}
          <TabsContent value="users">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">Registered Users</h2>
              <p className="text-sm text-muted-foreground mt-1">
                {usersResult?.total || 0} {(usersResult?.total || 0) === 1 ? 'user' : 'users'} registered
              </p>
            </div>

            {/* User Filters */}
            <div className="mb-6 flex flex-wrap gap-4 items-center">
              <div className="relative flex-1 min-w-[200px] max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  type="text"
                  placeholder="Search by name or email..."
                  value={userSearchQuery}
                  onChange={(e) => setUserSearchQuery(e.target.value)}
                  className="pl-10"
                  data-testid="input-user-search"
                />
                {userSearchQuery && (
                  <Button
                    variant="ghost"
                    size="icon"
                    className="absolute right-1 top-1/2 -translate-y-1/2 h-7 w-7"
                    onClick={() => setUserSearchQuery("")}
                    data-testid="button-clear-user-search"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
              <Select
                value={userAdminFilter}
                onValueChange={(value) => setUserAdminFilter(value as 'all' | '0' | '1')}
              >
                <SelectTrigger className="w-[180px]" data-testid="select-user-admin-filter">
                  <SelectValue placeholder="Filter by role" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Users</SelectItem>
                  <SelectItem value="1">Admins Only</SelectItem>
                  <SelectItem value="0">Non-Admins Only</SelectItem>
                </SelectContent>
              </Select>
            </div>

            {usersLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : !usersResult || usersResult.users.length === 0 ? (
              <Card className="p-12 text-center">
                <p className="text-muted-foreground">
                  {userSearchQuery || userAdminFilter !== 'all' 
                    ? 'No users match your filters.' 
                    : 'No users registered yet.'}
                </p>
                {(userSearchQuery || userAdminFilter !== 'all') && (
                  <Button
                    variant="outline"
                    className="mt-4"
                    onClick={() => {
                      setUserSearchQuery("");
                      setUserAdminFilter('all');
                    }}
                    data-testid="button-clear-user-filters"
                  >
                    Clear Filters
                  </Button>
                )}
              </Card>
            ) : (
              <>
                <Card className="overflow-hidden">
                  <div className="overflow-x-auto">
                    <table className="w-full">
                      <thead className="bg-muted/50">
                        <tr>
                          <th className="text-left p-4 font-medium">Name</th>
                          <th className="text-left p-4 font-medium">Email</th>
                          <th className="text-left p-4 font-medium">Joined</th>
                          <th className="text-center p-4 font-medium">Admin</th>
                          <th className="text-right p-4 font-medium">Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {usersResult.users.map((user: SafeUser) => (
                          <tr key={user.id} className="border-t" data-testid={`row-user-${user.id}`}>
                            <td className="p-4">
                              <div className="flex items-center gap-3">
                                {user.profileImageUrl ? (
                                  <img 
                                    src={user.profileImageUrl} 
                                    alt={`${user.firstName || ''} ${user.lastName || ''}`}
                                    className="w-8 h-8 rounded-full object-cover"
                                  />
                                ) : (
                                  <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                                    <span className="text-sm font-medium text-primary">
                                      {(user.firstName?.[0] || user.email[0]).toUpperCase()}
                                    </span>
                                  </div>
                                )}
                                <span className="font-medium">
                                  {user.firstName || user.lastName 
                                    ? `${user.firstName || ''} ${user.lastName || ''}`.trim()
                                    : 'No name'
                                  }
                                </span>
                              </div>
                            </td>
                            <td className="p-4">
                              <span className="text-muted-foreground">{user.email}</span>
                            </td>
                            <td className="p-4">
                              <span className="text-sm text-muted-foreground">
                                {user.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'N/A'}
                              </span>
                            </td>
                            <td className="p-4 text-center">
                              <Switch
                                checked={user.isAdmin === 1}
                                onCheckedChange={(checked) => {
                                  updateUserAdminMutation.mutate({ 
                                    id: user.id, 
                                    isAdmin: checked ? 1 : 0 
                                  });
                                }}
                                disabled={updateUserAdminMutation.isPending}
                                data-testid={`switch-admin-${user.id}`}
                              />
                            </td>
                            <td className="p-4 text-right">
                              <div className="flex justify-end gap-2">
                                <Button
                                  variant="outline"
                                  size="sm"
                                  onClick={() => {
                                    const subject = encodeURIComponent(`Hello from Ringler Designs`);
                                    window.open(`mailto:${user.email}?subject=${subject}`, '_blank');
                                  }}
                                  data-testid={`button-email-user-${user.id}`}
                                >
                                  <Mail className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="sm"
                                  onClick={() => {
                                    if (confirm(`Are you sure you want to delete ${user.email}? This action cannot be undone.`)) {
                                      deleteUserMutation.mutate(user.id);
                                    }
                                  }}
                                  disabled={deleteUserMutation.isPending}
                                  data-testid={`button-delete-user-${user.id}`}
                                >
                                  <Trash2 className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </Card>

                {/* Pagination */}
                {usersResult.totalPages > 1 && (
                  <div className="mt-6 flex items-center justify-between">
                    <p className="text-sm text-muted-foreground">
                      Showing {((userCurrentPage - 1) * usersPerPage) + 1} to {Math.min(userCurrentPage * usersPerPage, usersResult.total)} of {usersResult.total} users
                    </p>
                    <div className="flex items-center gap-2">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUserCurrentPage(p => Math.max(1, p - 1))}
                        disabled={userCurrentPage === 1}
                        data-testid="button-user-prev-page"
                      >
                        <ChevronLeft className="h-4 w-4" />
                        Previous
                      </Button>
                      <span className="text-sm text-muted-foreground px-2">
                        Page {userCurrentPage} of {usersResult.totalPages}
                      </span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setUserCurrentPage(p => Math.min(usersResult.totalPages, p + 1))}
                        disabled={userCurrentPage === usersResult.totalPages}
                        data-testid="button-user-next-page"
                      >
                        Next
                        <ChevronRight className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                )}
              </>
            )}
          </TabsContent>

          {/* Settings Tab */}
          <TabsContent value="settings">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">Site Settings</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Manage your site's appearance and content
              </p>
            </div>

            {settingsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : (
              <Card className="p-6">
                <form onSubmit={handleSettingsSubmit} className="space-y-6">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Hero Section</h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="hero-image-url">Hero Image URL</Label>
                        <Input
                          id="hero-image-url"
                          value={settingsFormData.heroImageUrl}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, heroImageUrl: e.target.value })}
                          placeholder="https://i.ibb.co/..."
                          data-testid="input-hero-image-url"
                        />
                        <div className="mt-3 flex items-center gap-3">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleHeroImageUpload}
                            disabled={isUploadingHeroImage}
                            className="hidden"
                            id="hero-image-upload"
                          />
                          <label htmlFor="hero-image-upload">
                            <Button
                              type="button"
                              variant="outline"
                              disabled={isUploadingHeroImage}
                              asChild
                              data-testid="button-upload-hero-image"
                            >
                              <span>
                                {isUploadingHeroImage ? "Uploading..." : "Upload Hero Image"}
                              </span>
                            </Button>
                          </label>
                          <p className="text-sm text-muted-foreground">
                            {isUploadingHeroImage ? "Uploading to ImgBB..." : "Or paste URL directly above"}
                          </p>
                        </div>
                      </div>
                      
                      {settingsFormData.heroImageUrl && (
                        <div>
                          <Label>Preview</Label>
                          <div className="mt-2 relative h-48 rounded-lg overflow-hidden border">
                            <img
                              src={settingsFormData.heroImageUrl}
                              alt="Hero preview"
                              className="w-full h-full object-cover"
                            />
                            <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/50 to-black/60" />
                            <div className="absolute inset-0 flex items-center justify-center flex-col gap-2 px-4">
                              <p className="text-white text-center font-serif text-2xl">
                                {settingsFormData.heroTitle || "Timeless Elegance"}
                              </p>
                              <p className="text-white/80 text-center text-sm max-w-md">
                                {settingsFormData.heroSubtitle || "Discover our collection of handcrafted jewelry"}
                              </p>
                            </div>
                          </div>
                        </div>
                      )}
                      <div>
                        <Label htmlFor="hero-title">Hero Title</Label>
                        <Input
                          id="hero-title"
                          value={settingsFormData.heroTitle}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, heroTitle: e.target.value })}
                          placeholder="Timeless Elegance"
                          maxLength={200}
                          data-testid="input-hero-title"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          The main headline displayed on your homepage hero
                        </p>
                      </div>
                      <div>
                        <Label htmlFor="hero-subtitle">Hero Subtitle</Label>
                        <Textarea
                          id="hero-subtitle"
                          value={settingsFormData.heroSubtitle}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, heroSubtitle: e.target.value })}
                          placeholder="Discover our collection of handcrafted jewelry, designed to celebrate life's special moments"
                          maxLength={500}
                          className="min-h-[80px]"
                          data-testid="input-hero-subtitle"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          The supporting text below the headline
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">SEO Settings</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      These settings help your site appear in search engines
                    </p>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="site-title">Site Title</Label>
                        <Input
                          id="site-title"
                          value={settingsFormData.siteTitle}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, siteTitle: e.target.value })}
                          placeholder="Elegance Jewelry - Handcrafted Fine Jewelry"
                          maxLength={100}
                          data-testid="input-site-title"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {settingsFormData.siteTitle.length}/100 characters - This appears in browser tabs and search results
                        </p>
                      </div>
                      <div>
                        <Label htmlFor="site-description">Site Description</Label>
                        <Textarea
                          id="site-description"
                          value={settingsFormData.siteDescription}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, siteDescription: e.target.value })}
                          placeholder="Discover exquisite handcrafted jewelry pieces. Shop our collection of unique rings, necklaces, bracelets, and earrings made with premium materials."
                          maxLength={300}
                          rows={5}
                          className="min-h-[120px]"
                          data-testid="input-site-description"
                        />
                        <p className="text-xs text-muted-foreground mt-1">
                          {settingsFormData.siteDescription.length}/300 characters - This appears in search engine results
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Logo</h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="logo-url">Logo Image URL</Label>
                        <Input
                          id="logo-url"
                          value={settingsFormData.logoUrl}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, logoUrl: e.target.value })}
                          placeholder="https://i.ibb.co/..."
                          data-testid="input-logo-url"
                        />
                        <div className="mt-3 flex items-center gap-3">
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleLogoFileSelect}
                            className="hidden"
                            id="logo-upload"
                          />
                          <label htmlFor="logo-upload">
                            <Button
                              type="button"
                              variant="outline"
                              asChild
                              data-testid="button-upload-logo"
                            >
                              <span>Upload Logo</span>
                            </Button>
                          </label>
                          <p className="text-sm text-muted-foreground">
                            Upload an image to zoom and crop, or paste URL above
                          </p>
                        </div>
                      </div>
                      
                      {settingsFormData.logoUrl && (
                        <div>
                          <Label>Preview</Label>
                          <div className="mt-2 relative h-24 rounded-lg overflow-hidden border p-4 bg-muted flex items-center justify-center">
                            <img
                              src={settingsFormData.logoUrl}
                              alt="Logo preview"
                              className="max-h-full max-w-full object-contain"
                            />
                          </div>
                          <div className="mt-3 flex items-center gap-2">
                            <label htmlFor="logo-upload">
                              <Button
                                type="button"
                                variant="outline"
                                size="sm"
                                asChild
                                data-testid="button-change-logo"
                              >
                                <span>
                                  <Plus className="w-4 h-4 mr-2" />
                                  Upload New
                                </span>
                              </Button>
                            </label>
                            <Button
                              type="button"
                              variant="outline"
                              size="sm"
                              onClick={handleEditExistingLogo}
                              data-testid="button-edit-logo"
                            >
                              <ZoomIn className="w-4 h-4 mr-2" />
                              Edit & Crop
                            </Button>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setSettingsFormData({ ...settingsFormData, logoUrl: "" })}
                              data-testid="button-remove-logo"
                            >
                              <X className="w-4 h-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Logo Editor Dialog */}
                  <Dialog open={isLogoEditorOpen} onOpenChange={setIsLogoEditorOpen}>
                    <DialogContent className="max-w-2xl">
                      <DialogHeader>
                        <DialogTitle>Edit Logo</DialogTitle>
                      </DialogHeader>
                      <div className="space-y-4">
                        {logoImageSrc && (
                          <>
                            <div className="relative h-80 bg-muted rounded-lg overflow-hidden">
                              <Cropper
                                image={logoImageSrc}
                                crop={logoCrop}
                                zoom={logoZoom}
                                aspect={undefined}
                                onCropChange={setLogoCrop}
                                onZoomChange={setLogoZoom}
                                onCropComplete={onLogoCropComplete}
                                objectFit="contain"
                              />
                            </div>
                            <div className="space-y-2">
                              <div className="flex items-center gap-3">
                                <ZoomOut className="w-4 h-4 text-muted-foreground" />
                                <Slider
                                  value={[logoZoom]}
                                  min={1}
                                  max={3}
                                  step={0.1}
                                  onValueChange={(value) => setLogoZoom(value[0])}
                                  className="flex-1"
                                  data-testid="slider-logo-zoom"
                                />
                                <ZoomIn className="w-4 h-4 text-muted-foreground" />
                              </div>
                              <p className="text-xs text-muted-foreground text-center">
                                Drag to reposition, use slider to zoom
                              </p>
                            </div>
                            <div className="flex justify-end gap-2">
                              <Button
                                type="button"
                                variant="outline"
                                onClick={() => {
                                  setIsLogoEditorOpen(false);
                                  setLogoImageSrc(null);
                                }}
                              >
                                Cancel
                              </Button>
                              <Button
                                type="button"
                                onClick={handleSaveCroppedLogo}
                                disabled={isSavingLogo}
                                data-testid="button-save-cropped-logo"
                              >
                                {isSavingLogo ? "Saving..." : "Save Logo"}
                              </Button>
                            </div>
                          </>
                        )}
                      </div>
                    </DialogContent>
                  </Dialog>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Favicon</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      The small icon that appears in browser tabs (recommended: 32x32 or 64x64 PNG)
                    </p>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="favicon-url">Favicon Image URL</Label>
                        <Input
                          id="favicon-url"
                          value={settingsFormData.faviconUrl}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, faviconUrl: e.target.value })}
                          placeholder="https://i.ibb.co/..."
                          data-testid="input-favicon-url"
                        />
                        <div className="mt-3 flex items-center gap-3">
                          <input
                            type="file"
                            accept="image/png,image/x-icon,image/ico"
                            onChange={handleFaviconUpload}
                            className="hidden"
                            id="favicon-upload"
                          />
                          <label htmlFor="favicon-upload">
                            <Button
                              type="button"
                              variant="outline"
                              disabled={isUploadingFavicon}
                              asChild
                              data-testid="button-upload-favicon"
                            >
                              <span>{isUploadingFavicon ? "Uploading..." : "Upload Favicon"}</span>
                            </Button>
                          </label>
                          <p className="text-sm text-muted-foreground">
                            {isUploadingFavicon ? "Uploading to ImgBB..." : "PNG or ICO format recommended"}
                          </p>
                        </div>
                      </div>
                      
                      {settingsFormData.faviconUrl && (
                        <div>
                          <Label>Preview</Label>
                          <div className="mt-2 flex items-center gap-4">
                            <div className="h-8 w-8 rounded border bg-muted flex items-center justify-center overflow-hidden">
                              <img
                                src={settingsFormData.faviconUrl}
                                alt="Favicon preview"
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <div className="h-6 w-6 rounded border bg-muted flex items-center justify-center overflow-hidden">
                              <img
                                src={settingsFormData.faviconUrl}
                                alt="Favicon preview small"
                                className="h-full w-full object-contain"
                              />
                            </div>
                            <span className="text-sm text-muted-foreground">32px and 24px preview</span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => setSettingsFormData({ ...settingsFormData, faviconUrl: "" })}
                              data-testid="button-remove-favicon"
                            >
                              <X className="w-4 h-4 mr-2" />
                              Remove
                            </Button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Privacy Policy</h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      Customize your privacy policy that will be displayed on the Privacy page
                    </p>
                    <div className="relative z-10">
                      <div className="border rounded-md overflow-hidden [&_.ql-editor]:min-h-[250px]">
                        <ReactQuill
                          theme="snow"
                          value={settingsFormData.privacyStatement}
                          onChange={(value) => setSettingsFormData({ ...settingsFormData, privacyStatement: value })}
                          placeholder="Enter your privacy policy..."
                          modules={{
                            toolbar: [
                              [{ 'header': [1, 2, 3, false] }],
                              ['bold', 'italic', 'underline'],
                              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                              ['link'],
                              ['clean']
                            ]
                          }}
                          data-testid="input-privacy-statement"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end">
                    <Button 
                      type="submit" 
                      disabled={updateSettingsMutation.isPending}
                      data-testid="button-save-settings"
                    >
                      {updateSettingsMutation.isPending ? "Saving..." : "Save Settings"}
                    </Button>
                  </div>
                </form>
              </Card>
            )}
          </TabsContent>

          {/* About Page Tab */}
          <TabsContent value="about">
            <div className="mb-6">
              <h2 className="text-2xl font-semibold">About Page Content</h2>
              <p className="text-sm text-muted-foreground mt-1">
                Customize your about page content with the rich text editor
              </p>
            </div>

            {settingsLoading ? (
              <div className="text-center py-12">
                <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto" />
              </div>
            ) : (
              <Card className="p-6">
                <form onSubmit={handleSettingsSubmit} className="space-y-8">
                  <div>
                    <h3 className="text-lg font-semibold mb-4">Hero Section</h3>
                    <div className="space-y-4">
                      <div>
                        <Label htmlFor="about-hero-title">Hero Title</Label>
                        <Input
                          id="about-hero-title"
                          value={settingsFormData.aboutHeroTitle}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, aboutHeroTitle: e.target.value })}
                          placeholder="Our Story"
                          data-testid="input-about-hero-title"
                        />
                      </div>
                      <div>
                        <Label htmlFor="about-hero-subtitle">Hero Subtitle</Label>
                        <Textarea
                          id="about-hero-subtitle"
                          value={settingsFormData.aboutHeroSubtitle}
                          onChange={(e) => setSettingsFormData({ ...settingsFormData, aboutHeroSubtitle: e.target.value })}
                          placeholder="Crafting timeless elegance since our founding..."
                          className="min-h-[80px]"
                          data-testid="input-about-hero-subtitle"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Brand Story</h3>
                    <div className="space-y-4">
                      <div className="relative z-10">
                        <Label>Story Content</Label>
                        <div className="mt-2 border rounded-md overflow-hidden [&_.ql-editor]:min-h-[250px]">
                          <ReactQuill
                            theme="snow"
                            value={settingsFormData.aboutStoryContent}
                            onChange={(value) => setSettingsFormData({ ...settingsFormData, aboutStoryContent: value })}
                            placeholder="Tell your brand's story..."
                            modules={{
                              toolbar: [
                                [{ 'header': [1, 2, 3, false] }],
                                ['bold', 'italic', 'underline'],
                                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                ['link'],
                                ['clean']
                              ]
                            }}
                          />
                        </div>
                      </div>
                      <div className="relative z-0">
                        <Label htmlFor="about-story-image">Story Image URL</Label>
                        <div className="flex gap-2 mt-2">
                          <Input
                            id="about-story-image"
                            value={settingsFormData.aboutStoryImageUrl}
                            onChange={(e) => setSettingsFormData({ ...settingsFormData, aboutStoryImageUrl: e.target.value })}
                            placeholder="https://example.com/story-image.jpg"
                            data-testid="input-about-story-image"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById('story-image-upload')?.click()}
                            disabled={isUploadingStoryImage}
                            data-testid="button-upload-story-image"
                          >
                            {isUploadingStoryImage ? "Uploading..." : "Upload"}
                          </Button>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleStoryImageUpload}
                            disabled={isUploadingStoryImage}
                            className="hidden"
                            id="story-image-upload"
                            data-testid="input-file-story-image"
                          />
                        </div>
                        {settingsFormData.aboutStoryImageUrl && (
                          <div className="mt-4">
                            <p className="text-sm text-muted-foreground mb-2">Image Preview:</p>
                            <div className="border rounded-lg p-2 bg-muted/30 w-48 h-48 overflow-hidden">
                              <img
                                src={settingsFormData.aboutStoryImageUrl}
                                alt="Story image preview"
                                className="w-full h-full object-cover rounded"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Craftsmanship</h3>
                    <div className="space-y-4">
                      <div className="relative z-10">
                        <Label>Craftsmanship Content</Label>
                        <div className="mt-2 border rounded-md overflow-hidden [&_.ql-editor]:min-h-[250px]">
                          <ReactQuill
                            theme="snow"
                            value={settingsFormData.aboutCraftsmanshipContent}
                            onChange={(value) => setSettingsFormData({ ...settingsFormData, aboutCraftsmanshipContent: value })}
                            placeholder="Describe your jewelry-making process..."
                            modules={{
                              toolbar: [
                                [{ 'header': [1, 2, 3, false] }],
                                ['bold', 'italic', 'underline'],
                                [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                                ['link'],
                                ['clean']
                              ]
                            }}
                          />
                        </div>
                      </div>
                      <div className="relative z-0">
                        <Label htmlFor="about-craftsmanship-image">Craftsmanship Image URL</Label>
                        <div className="flex gap-2 mt-2">
                          <Input
                            id="about-craftsmanship-image"
                            value={settingsFormData.aboutCraftsmanshipImageUrl}
                            onChange={(e) => setSettingsFormData({ ...settingsFormData, aboutCraftsmanshipImageUrl: e.target.value })}
                            placeholder="https://example.com/craftsmanship-image.jpg"
                            data-testid="input-about-craftsmanship-image"
                          />
                          <Button
                            type="button"
                            variant="outline"
                            onClick={() => document.getElementById('craftsmanship-image-upload')?.click()}
                            disabled={isUploadingCraftsmanshipImage}
                            data-testid="button-upload-craftsmanship-image"
                          >
                            {isUploadingCraftsmanshipImage ? "Uploading..." : "Upload"}
                          </Button>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={handleCraftsmanshipImageUpload}
                            disabled={isUploadingCraftsmanshipImage}
                            className="hidden"
                            id="craftsmanship-image-upload"
                            data-testid="input-file-craftsmanship-image"
                          />
                        </div>
                        {settingsFormData.aboutCraftsmanshipImageUrl && (
                          <div className="mt-4">
                            <p className="text-sm text-muted-foreground mb-2">Image Preview:</p>
                            <div className="border rounded-lg p-2 bg-muted/30 w-48 h-48 overflow-hidden">
                              <img
                                src={settingsFormData.aboutCraftsmanshipImageUrl}
                                alt="Craftsmanship image preview"
                                className="w-full h-full object-cover rounded"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="border-t pt-6">
                    <h3 className="text-lg font-semibold mb-4">Ethical Sourcing</h3>
                    <div>
                      <Label>Ethical Sourcing Content</Label>
                      <div className="mt-2 border rounded-md overflow-hidden [&_.ql-editor]:min-h-[250px]">
                        <ReactQuill
                          theme="snow"
                          value={settingsFormData.aboutEthicalContent}
                          onChange={(value) => setSettingsFormData({ ...settingsFormData, aboutEthicalContent: value })}
                          placeholder="Explain your commitment to ethical practices..."
                          modules={{
                            toolbar: [
                              [{ 'header': [1, 2, 3, false] }],
                              ['bold', 'italic', 'underline'],
                              [{ 'list': 'ordered'}, { 'list': 'bullet' }],
                              ['link'],
                              ['clean']
                            ]
                          }}
                        />
                      </div>
                    </div>
                  </div>

                  <div className="flex justify-end border-t pt-6">
                    <Button 
                      type="submit" 
                      disabled={updateSettingsMutation.isPending}
                      data-testid="button-save-about"
                    >
                      {updateSettingsMutation.isPending ? "Saving..." : "Save About Page"}
                    </Button>
                  </div>
                </form>
              </Card>
            )}
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
