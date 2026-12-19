"use client";

import { useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Images,
  Pencil,
  Plus,
  Search,
  Trash2,
  Upload,
  X,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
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
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { useStore } from "@/components/store-provider";
import {
  PRODUCT_TAGS,
  doesProductBelongToCategory,
  formatCOP,
  getCategoryMeta,
  getProductGallery,
  type PreparacionOption,
  type ProductTag,
  type StoreProduct,
} from "@/lib/store-data";
import { uploadMenuImageToSupabase } from "@/lib/supabase-store";
import { toast } from "@/hooks/use-toast";
import ImageField from "@/components/admin/image-field";

interface ProductFormState {
  name: string;
  descripcion: string;
  categoryId: string;
  subcategoria: string;
  tag: ProductTag;
  price: string;
  priceDisplay: string;
  images: string[];
  preparaciones: Array<{
    nombre: string;
    precio: string;
    image: string;
  }>;
  active: boolean;
  featured: boolean;
}

function createEmptyProductForm(defaultCategoryId: string): ProductFormState {
  return {
    name: "",
    descripcion: "",
    categoryId: defaultCategoryId,
    subcategoria: "",
    tag: "",
    price: "",
    priceDisplay: "",
    images: [],
    preparaciones: [],
    active: true,
    featured: false,
  };
}

function productToFormState(product: StoreProduct): ProductFormState {
  const images =
    Array.isArray(product.images) && product.images.length > 0
      ? product.images
      : product.image
        ? [product.image]
        : [];

  return {
    name: product.name,
    descripcion: product.descripcion,
    categoryId: product.categoryId,
    subcategoria: product.subcategoria || "",
    tag: product.tag || "",
    price: product.price > 0 ? String(product.price) : "",
    priceDisplay: product.priceDisplay || "",
    images,
    preparaciones: (product.preparaciones || []).map((prep) => ({
      nombre: prep.nombre,
      precio: prep.precio > 0 ? String(prep.precio) : "",
      image: prep.image || "",
    })),
    active: product.active !== false,
    featured: Boolean(product.featured),
  };
}

export default function ProductsManager() {
  const {
    categories,
    products,
    addProduct,
    updateProduct,
    deleteProduct,
    toggleProductActive,
  } = useStore();

  const sortedCategories = useMemo(
    () => [...categories].sort((a, b) => a.sortOrder - b.sortOrder),
    [categories],
  );

  const activeCategories = useMemo(
    () => sortedCategories.filter((cat) => cat.active !== false),
    [sortedCategories],
  );

  const [searchTerm, setSearchTerm] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingProduct, setEditingProduct] = useState<StoreProduct | null>(
    null,
  );
  const [formState, setFormState] = useState<ProductFormState>(() =>
    createEmptyProductForm(
      activeCategories[0]?.slug || sortedCategories[0]?.slug || "",
    ),
  );
  const [newImageUrl, setNewImageUrl] = useState("");
  const [isUploadingImages, setIsUploadingImages] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [productToDelete, setProductToDelete] = useState<StoreProduct | null>(
    null,
  );

  const galleryFileInputRef = useRef<HTMLInputElement | null>(null);

  const categoryNameMap = useMemo(() => {
    const map = new Map<string, string>();
    for (const cat of sortedCategories) {
      map.set(cat.slug, cat.name);
      map.set(cat.id, cat.name);
    }
    return map;
  }, [sortedCategories]);

  const selectableCategories = useMemo(() => {
    const list = [...activeCategories];
    if (
      formState.categoryId &&
      !list.some((cat) => cat.slug === formState.categoryId)
    ) {
      const existing = sortedCategories.find(
        (cat) =>
          cat.slug === formState.categoryId || cat.id === formState.categoryId,
      );
      list.push(
        existing || {
          id: formState.categoryId,
          slug: formState.categoryId,
          name: formState.categoryId,
          shortName: formState.categoryId,
          sortOrder: 999,
          active: false,
        },
      );
    }
    return list;
  }, [activeCategories, sortedCategories, formState.categoryId]);

  const filteredProducts = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    const filterCat =
      categoryFilter === "all"
        ? undefined
        : sortedCategories.find((cat) => cat.slug === categoryFilter);

    return products.filter((item) => {
      if (filterCat) {
        if (!doesProductBelongToCategory(item.categoryId, filterCat, sortedCategories)) {
          return false;
        }
      } else if (categoryFilter !== "all" && item.categoryId !== categoryFilter) {
        return false;
      }
      if (!query) return true;
      return (
        item.name.toLowerCase().includes(query) ||
        item.descripcion.toLowerCase().includes(query) ||
        (item.subcategoria || "").toLowerCase().includes(query)
      );
    });
  }, [products, searchTerm, categoryFilter, sortedCategories]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormState(
      createEmptyProductForm(
        activeCategories[0]?.slug || sortedCategories[0]?.slug || "",
      ),
    );
    setNewImageUrl("");
    setIsFormOpen(true);
  };

  const openEditModal = (product: StoreProduct) => {
    const resolvedCategory = getCategoryMeta(
      product.categoryId,
      sortedCategories,
    );
    const nextState = productToFormState(product);
    if (resolvedCategory) {
      nextState.categoryId = resolvedCategory.slug;
    }
    setEditingProduct(product);
    setFormState(nextState);
    setNewImageUrl("");
    setIsFormOpen(true);
  };

  const handleGalleryUpload = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const files = Array.from(event.target.files || []);
    if (files.length === 0) return;
    setIsUploadingImages(true);
    try {
      const uploadedUrls = await Promise.all(
        files.map((file) => uploadMenuImageToSupabase(file, "productos")),
      );
      setFormState((prev) => ({
        ...prev,
        images: [...prev.images, ...uploadedUrls],
      }));
      toast({
        title: "Fotos subidas a Supabase",
        description: `${uploadedUrls.length} imagen(es) guardadas en imagenes-menu.`,
        className: "border-primary/50 bg-card text-foreground",
      });
    } catch (error) {
      toast({
        title: "Error al subir fotos",
        description:
          error instanceof Error
            ? error.message
            : "Algunas imágenes no pudieron subirse.",
        variant: "destructive",
      });
    } finally {
      setIsUploadingImages(false);
      event.target.value = "";
    }
  };

  const handleAddGalleryUrl = () => {
    const trimmed = newImageUrl.trim();
    if (!trimmed) return;
    setFormState((prev) => ({
      ...prev,
      images: prev.images.includes(trimmed)
        ? prev.images
        : [...prev.images, trimmed],
    }));
    setNewImageUrl("");
  };

  const handleMoveImage = (index: number, direction: -1 | 1) => {
    const target = index + direction;
    setFormState((prev) => {
      if (target < 0 || target >= prev.images.length) return prev;
      const next = [...prev.images];
      const [moved] = next.splice(index, 1);
      next.splice(target, 0, moved);
      return { ...prev, images: next };
    });
  };

  const handleRemoveImage = (index: number) => {
    setFormState((prev) => ({
      ...prev,
      images: prev.images.filter((_, idx) => idx !== index),
    }));
  };

  const handleAddPreparation = () => {
    setFormState((prev) => ({
      ...prev,
      preparaciones: [
        ...prev.preparaciones,
        { nombre: "", precio: "", image: "" },
      ],
    }));
  };

  const handleUpdatePreparation = (
    index: number,
    field: "nombre" | "precio" | "image",
    value: string,
  ) => {
    setFormState((prev) => ({
      ...prev,
      preparaciones: prev.preparaciones.map((prep, idx) =>
        idx === index ? { ...prep, [field]: value } : prep,
      ),
    }));
  };

  const handleRemovePreparation = (index: number) => {
    setFormState((prev) => ({
      ...prev,
      preparaciones: prev.preparaciones.filter((_, idx) => idx !== index),
    }));
  };

  const handleSaveProduct = async (event: React.FormEvent) => {
    event.preventDefault();
    const trimmedName = formState.name.trim();
    const trimmedDesc = formState.descripcion.trim();

    if (!trimmedName || !trimmedDesc) {
      toast({
        title: "Campos obligatorios",
        description: "Ingresa el nombre y la descripción del plato.",
        variant: "destructive",
      });
      return;
    }

    const parsedPreparaciones: PreparacionOption[] = formState.preparaciones
      .map((prep) => ({
        nombre: prep.nombre.trim(),
        precio: Math.max(0, Number(prep.precio) || 0),
        image: prep.image.trim() || undefined,
      }))
      .filter((prep) => prep.nombre.length > 0);

    const rawBasePrice = Math.max(0, Number(formState.price) || 0);
    const minPrepPrice =
      parsedPreparaciones.length > 0
        ? Math.min(
            ...parsedPreparaciones
              .map((p) => p.precio)
              .filter((p) => p > 0),
          )
        : 0;
    const effectivePrice =
      rawBasePrice > 0
        ? rawBasePrice
        : Number.isFinite(minPrepPrice) && minPrepPrice > 0
          ? minPrepPrice
          : 0;

    const images =
      formState.images.length > 0 ? formState.images : ["/placeholder.svg"];

    const payload: Omit<StoreProduct, "id"> = {
      name: trimmedName,
      descripcion: trimmedDesc,
      categoryId: formState.categoryId,
      subcategoria: formState.subcategoria.trim() || undefined,
      tag: formState.tag || undefined,
      price: effectivePrice,
      priceDisplay: formState.priceDisplay.trim() || undefined,
      image: images[0],
      images,
      preparaciones:
        parsedPreparaciones.length > 0 ? parsedPreparaciones : undefined,
      active: formState.active,
      featured: formState.featured,
    };

    setIsSaving(true);
    const ok = editingProduct
      ? await updateProduct(editingProduct.id, payload)
      : await addProduct(payload);
    setIsSaving(false);

    if (!ok) return;

    toast({
      title: editingProduct ? "Producto actualizado" : "Producto agregado",
      description: editingProduct
        ? `"${trimmedName}" se actualizó en Supabase y en el menú público.`
        : `"${trimmedName}" se guardó en Supabase y ya está visible en la tienda.`,
      className: "border-primary/50 bg-card text-foreground",
    });

    setIsFormOpen(false);
  };

  return (
    <div className="space-y-6">
      {/* Toolbar */}
      <Card className="bg-card border-border py-0">
        <CardContent className="p-4 flex flex-col lg:flex-row gap-3 items-stretch lg:items-center justify-between">
          <div className="flex flex-col sm:flex-row gap-3 flex-1">
            <div className="relative flex-1">
              <Label htmlFor="admin-prod-search" className="sr-only">
                Buscar plato
              </Label>
              <Search
                className="w-4 h-4 text-muted-foreground absolute left-3 top-1/2 -translate-y-1/2"
                aria-hidden="true"
              />
              <Input
                id="admin-prod-search"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Buscar plato por nombre, descripción o subcategoría..."
                className="pl-9 bg-background border-border text-foreground"
              />
            </div>

            <div>
              <Label htmlFor="admin-prod-cat-filter" className="sr-only">
                Filtrar por categoría
              </Label>
              <Select value={categoryFilter} onValueChange={setCategoryFilter}>
                <SelectTrigger
                  id="admin-prod-cat-filter"
                  aria-label="Filtrar por categoría"
                  className="w-full sm:w-56 bg-background border-border text-foreground"
                >
                  <SelectValue placeholder="Filtrar por categoría" />
                </SelectTrigger>
                <SelectContent className="bg-card border-border text-foreground">
                  <SelectItem value="all">Todas las categorías</SelectItem>
                  {sortedCategories.map((cat) => (
                    <SelectItem key={cat.id} value={cat.slug}>
                      {cat.name}
                      {cat.active === false ? " (Inactiva)" : ""}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          <Button
            type="button"
            onClick={openCreateModal}
            className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 mr-2" /> Agregar Producto
          </Button>
        </CardContent>
      </Card>

      {/* Results count */}
      <div className="flex items-center justify-between text-xs sm:text-sm text-muted-foreground px-1">
        <span>
          Mostrando <strong className="text-foreground">{filteredProducts.length}</strong>{" "}
          de <strong className="text-foreground">{products.length}</strong> platos
        </span>
      </div>

      {/* Desktop Table */}
      <Card className="hidden md:block bg-card border-border py-0 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-border bg-secondary/40 text-left text-xs uppercase tracking-wider text-muted-foreground">
                <th className="py-3.5 px-4">Plato</th>
                <th className="py-3.5 px-4">Categoría</th>
                <th className="py-3.5 px-4">Precio / Variantes</th>
                <th className="py-3.5 px-4">Estado</th>
                <th className="py-3.5 px-4 text-right">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border/60">
              {filteredProducts.map((item) => {
                const gallery = getProductGallery(item);
                const prepCount = item.preparaciones?.length || 0;
                const priceLabel =
                  item.priceDisplay ||
                  (item.price > 0 ? formatCOP(item.price) : "Por confirmar");

                return (
                  <tr
                    key={item.id}
                    className={`transition-colors hover:bg-secondary/20 ${
                      !item.active ? "opacity-60" : ""
                    }`}
                  >
                    <td className="py-3 px-4">
                      <div className="flex items-center gap-3">
                        <div className="relative h-14 w-14 rounded-lg overflow-hidden border border-border bg-background shrink-0">
                          <img
                            src={gallery[0]}
                            alt={item.name}
                            className="h-full w-full object-cover"
                          />
                          {gallery.length > 1 && (
                            <span className="absolute bottom-0.5 right-0.5 rounded bg-black/80 px-1 text-[10px] font-semibold text-white">
                              +{gallery.length - 1}
                            </span>
                          )}
                        </div>
                        <div className="min-w-0">
                          <div className="flex items-center gap-2 flex-wrap">
                            <p className="font-semibold text-foreground">
                              {item.name}
                            </p>
                            {item.tag && (
                              <Badge className="text-[11px] bg-primary/15 text-primary border border-primary/30">
                                {item.tag}
                              </Badge>
                            )}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1 max-w-md mt-0.5">
                            {item.descripcion}
                          </p>
                        </div>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <span className="text-foreground">
                        {getCategoryMeta(item.categoryId, sortedCategories)?.name ||
                          categoryNameMap.get(item.categoryId) ||
                          item.categoryId}
                      </span>
                      {item.subcategoria && (
                        <p className="text-xs text-muted-foreground">
                          {item.subcategoria}
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <p className="font-semibold text-primary">{priceLabel}</p>
                      {prepCount > 0 && (
                        <p className="text-xs text-muted-foreground">
                          {prepCount} preparaciones
                        </p>
                      )}
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center gap-2">
                        <Switch
                          checked={item.active}
                          onCheckedChange={() => toggleProductActive(item.id)}
                          aria-label={`Cambiar disponibilidad de ${item.name}`}
                          className="cursor-pointer"
                        />
                        <span
                          className={`text-xs font-medium ${
                            item.active
                              ? "text-emerald-400"
                              : "text-muted-foreground"
                          }`}
                        >
                          {item.active ? "Disponible" : "Agotado"}
                        </span>
                      </div>
                    </td>

                    <td className="py-3 px-4">
                      <div className="flex items-center justify-end gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => openEditModal(item)}
                          className="border-border text-foreground hover:bg-secondary cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5 mr-1.5" /> Editar
                        </Button>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar ${item.name}`}
                          onClick={() => setProductToDelete(item)}
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                );
              })}

              {filteredProducts.length === 0 && (
                <tr>
                  <td
                    colSpan={5}
                    className="py-10 text-center text-muted-foreground"
                  >
                    No se encontraron platos con ese filtro.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Mobile Cards */}
      <div className="grid grid-cols-1 gap-3 md:hidden">
        {filteredProducts.map((item) => {
          const gallery = getProductGallery(item);
          const priceLabel =
            item.priceDisplay ||
            (item.price > 0 ? formatCOP(item.price) : "Por confirmar");

          return (
            <Card
              key={item.id}
              className={`bg-card border-border py-0 ${
                !item.active ? "opacity-65" : ""
              }`}
            >
              <CardContent className="p-4 space-y-3">
                <div className="flex items-start gap-3">
                  <div className="relative h-16 w-16 rounded-lg overflow-hidden border border-border shrink-0">
                    <img
                      src={gallery[0]}
                      alt={item.name}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between gap-2">
                      <h3 className="font-semibold text-foreground truncate">
                        {item.name}
                      </h3>
                      <span className="text-sm font-bold text-primary shrink-0">
                        {priceLabel}
                      </span>
                    </div>
                    <p className="text-xs text-muted-foreground">
                      {getCategoryMeta(item.categoryId, sortedCategories)?.name ||
                        categoryNameMap.get(item.categoryId) ||
                        item.categoryId}
                      {item.preparaciones?.length
                        ? ` · ${item.preparaciones.length} variantes`
                        : ""}
                    </p>
                    {item.tag && (
                      <Badge className="mt-1 text-[10px] bg-primary/15 text-primary border border-primary/30">
                        {item.tag}
                      </Badge>
                    )}
                  </div>
                </div>

                <div className="flex items-center justify-between pt-2 border-t border-border/60">
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={item.active}
                      onCheckedChange={() => toggleProductActive(item.id)}
                      aria-label={`Cambiar disponibilidad de ${item.name}`}
                      className="cursor-pointer"
                    />
                    <span className="text-xs text-muted-foreground">
                      {item.active ? "Disponible" : "Agotado"}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => openEditModal(item)}
                      className="border-border text-foreground cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5 mr-1" aria-hidden="true" />{" "}
                      Editar
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Eliminar ${item.name}`}
                      onClick={() => setProductToDelete(item)}
                      className="text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      {/* Add / Edit Product Dialog */}
      <Dialog open={isFormOpen} onOpenChange={setIsFormOpen}>
        <DialogContent className="sm:max-w-2xl bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-bold">
              {editingProduct ? "Editar Producto" : "Nuevo Producto"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Los cambios se guardan y se reflejan de inmediato en la tienda
              pública.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveProduct} className="space-y-5">
            {/* Basic Info */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="prod-name">Nombre del plato *</Label>
                <Input
                  id="prod-name"
                  required
                  value={formState.name}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, name: e.target.value }))
                  }
                  placeholder="Ej. Trucha en Salsa de Camarón"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="prod-desc">Descripción *</Label>
                <Textarea
                  id="prod-desc"
                  required
                  rows={3}
                  value={formState.descripcion}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      descripcion: e.target.value,
                    }))
                  }
                  placeholder="Describe los ingredientes y acompañamientos del plato..."
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-category">Categoría *</Label>
                <Select
                  value={formState.categoryId}
                  onValueChange={(value) =>
                    setFormState((prev) => ({ ...prev, categoryId: value }))
                  }
                >
                  <SelectTrigger
                    id="prod-category"
                    className="w-full bg-background border-border"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border text-foreground">
                    {selectableCategories.map((cat) => (
                      <SelectItem key={cat.id} value={cat.slug}>
                        {cat.name}
                        {cat.active === false ? " (Inactiva)" : ""}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-subcat">Subcategoría (opcional)</Label>
                <Input
                  id="prod-subcat"
                  value={formState.subcategoria}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      subcategoria: e.target.value,
                    }))
                  }
                  placeholder="Ej. Sopas, Arroces..."
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-tag">Etiqueta opcional</Label>
                <Select
                  value={formState.tag || "none"}
                  onValueChange={(value) =>
                    setFormState((prev) => ({
                      ...prev,
                      tag: value === "none" ? "" : (value as ProductTag),
                    }))
                  }
                >
                  <SelectTrigger
                    id="prod-tag"
                    className="w-full bg-background border-border"
                  >
                    <SelectValue placeholder="Sin etiqueta" />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border text-foreground">
                    <SelectItem value="none">Sin etiqueta</SelectItem>
                    {PRODUCT_TAGS.map((tag) => (
                      <SelectItem key={tag} value={tag}>
                        {tag}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-price">Precio base (COP)</Label>
                <Input
                  id="prod-price"
                  type="number"
                  min={0}
                  step={500}
                  value={formState.price}
                  onChange={(e) =>
                    setFormState((prev) => ({ ...prev, price: e.target.value }))
                  }
                  placeholder="0 = Por confirmar"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="prod-price-display">
                  Texto de precio (opcional)
                </Label>
                <Input
                  id="prod-price-display"
                  value={formState.priceDisplay}
                  onChange={(e) =>
                    setFormState((prev) => ({
                      ...prev,
                      priceDisplay: e.target.value,
                    }))
                  }
                  placeholder="Automático si se deja vacío (ej. Desde $27.000)"
                  className="bg-background border-border"
                />
              </div>

              <div className="flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2.5">
                <div>
                  <Label
                    htmlFor="prod-active"
                    className="text-sm font-medium text-foreground cursor-pointer"
                  >
                    Disponible en la carta
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Desactívalo para marcarlo como agotado
                  </p>
                </div>
                <Switch
                  id="prod-active"
                  checked={formState.active}
                  onCheckedChange={(checked) =>
                    setFormState((prev) => ({ ...prev, active: checked }))
                  }
                  className="cursor-pointer"
                />
              </div>
            </div>

            {/* Gallery Manager */}
            <div className="space-y-3 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-foreground flex items-center gap-2 text-sm">
                    <Images className="w-4 h-4 text-primary" aria-hidden="true" />
                    Galería de Imágenes ({formState.images.length})
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Sube varias fotos para activar el carrusel en la tienda. La
                    primera será la portada.
                  </p>
                </div>

                <div>
                  <label htmlFor="prod-gallery-upload" className="sr-only">
                    Subir fotos del plato a Supabase Storage
                  </label>
                  <input
                    id="prod-gallery-upload"
                    ref={galleryFileInputRef}
                    type="file"
                    accept="image/*"
                    multiple
                    onChange={handleGalleryUpload}
                    className="hidden"
                  />
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    disabled={isUploadingImages}
                    onClick={() => galleryFileInputRef.current?.click()}
                    className="border-primary/40 text-primary hover:bg-primary/10 cursor-pointer"
                  >
                    <Upload className="w-3.5 h-3.5 mr-1.5" aria-hidden="true" />
                    {isUploadingImages ? "Subiendo..." : "Subir fotos"}
                  </Button>
                </div>
              </div>

              <div className="flex gap-2">
                <Label htmlFor="prod-gallery-url" className="sr-only">
                  URL de imagen para la galería
                </Label>
                <Input
                  id="prod-gallery-url"
                  value={newImageUrl}
                  onChange={(e) => setNewImageUrl(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      handleAddGalleryUrl();
                    }
                  }}
                  placeholder="O pega la URL de una imagen (/img/... o https://...)"
                  className="bg-background border-border"
                />
                <Button
                  type="button"
                  variant="secondary"
                  onClick={handleAddGalleryUrl}
                  className="shrink-0 cursor-pointer"
                >
                  Agregar URL
                </Button>
              </div>

              {formState.images.length > 0 && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 pt-1">
                  {formState.images.map((imgSrc, idx) => (
                    <div
                      key={`${imgSrc.slice(0, 24)}-${idx}`}
                      className="relative rounded-lg border border-border bg-card overflow-hidden"
                    >
                      <div className="aspect-video w-full bg-background">
                        <img
                          src={imgSrc}
                          alt={`Foto ${idx + 1}`}
                          className="h-full w-full object-cover"
                        />
                      </div>
                      {idx === 0 && (
                        <Badge className="absolute top-1.5 left-1.5 bg-primary text-primary-foreground text-[10px]">
                          Principal
                        </Badge>
                      )}
                      <div className="flex items-center justify-between gap-1 p-1.5 bg-card border-t border-border">
                        <div className="flex items-center gap-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={idx === 0}
                            onClick={() => handleMoveImage(idx, -1)}
                            aria-label="Mover foto a la izquierda"
                            className="h-6 w-6 cursor-pointer"
                          >
                            <ArrowLeft className="h-3.5 w-3.5" />
                          </Button>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            disabled={idx === formState.images.length - 1}
                            onClick={() => handleMoveImage(idx, 1)}
                            aria-label="Mover foto a la derecha"
                            className="h-6 w-6 cursor-pointer"
                          >
                            <ArrowRight className="h-3.5 w-3.5" />
                          </Button>
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          onClick={() => handleRemoveImage(idx)}
                          aria-label="Eliminar foto"
                          className="h-6 w-6 text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <X className="h-3.5 w-3.5" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Dynamic Preparaciones / Variants */}
            <div className="space-y-3 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h4 className="font-semibold text-foreground text-sm">
                    Preparaciones / Variantes con diferente precio
                  </h4>
                  <p className="text-xs text-muted-foreground">
                    Asigna un nombre, precio exacto y foto opcional a cada
                    preparación.
                  </p>
                </div>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={handleAddPreparation}
                  className="border-primary/40 text-primary hover:bg-primary/10 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 mr-1.5" /> Agregar preparación
                </Button>
              </div>

              {formState.preparaciones.length === 0 ? (
                <p className="text-xs text-muted-foreground italic">
                  Sin variantes configuradas (se usará el precio base).
                </p>
              ) : (
                <div className="space-y-3">
                  {formState.preparaciones.map((prep, idx) => (
                    <div
                      key={idx}
                      className="rounded-lg border border-border bg-card p-3 space-y-3"
                    >
                      <div className="grid grid-cols-1 sm:grid-cols-[1fr_140px_auto] gap-3 items-end">
                        <div className="space-y-1.5">
                          <Label htmlFor={`prep-name-${idx}`} className="text-xs">
                            Nombre preparación
                          </Label>
                          <Input
                            id={`prep-name-${idx}`}
                            value={prep.nombre}
                            onChange={(e) =>
                              handleUpdatePreparation(
                                idx,
                                "nombre",
                                e.target.value,
                              )
                            }
                            placeholder="Ej. En salsa de camarones"
                            className="bg-background border-border"
                          />
                        </div>
                        <div className="space-y-1.5">
                          <Label htmlFor={`prep-price-${idx}`} className="text-xs">
                            Precio (COP)
                          </Label>
                          <Input
                            id={`prep-price-${idx}`}
                            type="number"
                            min={0}
                            step={500}
                            value={prep.precio}
                            onChange={(e) =>
                              handleUpdatePreparation(
                                idx,
                                "precio",
                                e.target.value,
                              )
                            }
                            placeholder="35000"
                            className="bg-background border-border"
                          />
                        </div>
                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar preparación ${prep.nombre || idx + 1}`}
                          onClick={() => handleRemovePreparation(idx)}
                          className="text-muted-foreground hover:text-destructive cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" aria-hidden="true" />
                        </Button>
                      </div>

                      <ImageField
                        label="Imagen asociada (opcional)"
                        value={prep.image}
                        onChange={(val) =>
                          handleUpdatePreparation(idx, "image", val)
                        }
                        placeholder="URL o sube la foto de esta preparación"
                        allowClear
                      />

                      {formState.images.length > 0 && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-[11px] text-muted-foreground mr-1">
                            O elegir de la galería:
                          </span>
                          {formState.images.map((galImg, galIdx) => (
                            <button
                              key={`${galImg.slice(0, 16)}-${galIdx}`}
                              type="button"
                              aria-label={`Usar foto ${galIdx + 1} de la galería para ${prep.nombre || `preparación ${idx + 1}`}`}
                              onClick={() =>
                                handleUpdatePreparation(idx, "image", galImg)
                              }
                              className={`relative h-8 w-8 rounded overflow-hidden border transition-all cursor-pointer ${
                                prep.image === galImg
                                  ? "border-primary ring-2 ring-primary/50"
                                  : "border-border opacity-75 hover:opacity-100"
                              }`}
                              title={`Usar foto ${galIdx + 1}`}
                            >
                              <img
                                src={galImg}
                                alt={`Opción de galería ${galIdx + 1}`}
                                className="h-full w-full object-cover"
                              />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsFormOpen(false)}
                className="border-border text-foreground cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSaving || isUploadingImages}
                className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer disabled:opacity-50"
              >
                {isSaving
                  ? "Guardando..."
                  : editingProduct
                    ? "Guardar Cambios"
                    : "Crear Producto"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={productToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setProductToDelete(null);
        }}
      >
        <AlertDialogContent className="bg-card border-border text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar producto?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Se eliminará{" "}
              <strong className="text-foreground">
                {productToDelete?.name}
              </strong>{" "}
              del catálogo. Si solo quieres ocultarlo temporalmente, puedes
              desactivar su disponibilidad.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border bg-background text-foreground hover:bg-secondary cursor-pointer">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (productToDelete) {
                  const deletedName = productToDelete.name;
                  const ok = await deleteProduct(productToDelete.id);
                  if (ok) {
                    toast({
                      title: "Producto eliminado",
                      description: `"${deletedName}" fue eliminado de Supabase.`,
                    });
                    setProductToDelete(null);
                  }
                }
              }}
              className="bg-destructive text-white hover:bg-destructive/90 cursor-pointer"
            >
              Eliminar
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
