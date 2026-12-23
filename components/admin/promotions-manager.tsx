"use client";

import { useState } from "react";
import { Flame, Gift, Pencil, Plus, RefreshCw, Trash2, X } from "lucide-react";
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
  formatCOP,
  type FeaturedBannerConfig,
  type StorePromotion,
} from "@/lib/store-data";
import { toast } from "@/hooks/use-toast";
import ImageField from "@/components/admin/image-field";

interface PromoFormState {
  title: string;
  description: string;
  discount: string;
  originalPrice: string;
  promoPrice: string;
  image: string;
  validUntil: string;
  badge: string;
  badgeColor: "primary" | "accent" | "secondary";
  conditions: string;
  active: boolean;
}

function createEmptyPromoForm(): PromoFormState {
  return {
    title: "",
    description: "",
    discount: "",
    originalPrice: "",
    promoPrice: "",
    image: "",
    validUntil: "",
    badge: "Promoción",
    badgeColor: "primary",
    conditions: "",
    active: true,
  };
}

function promoToFormState(promo: StorePromotion): PromoFormState {
  return {
    title: promo.title,
    description: promo.description,
    discount: promo.discount,
    originalPrice:
      typeof promo.originalPrice === "number" && promo.originalPrice > 0
        ? String(promo.originalPrice)
        : "",
    promoPrice:
      typeof promo.promoPrice === "number" && promo.promoPrice > 0
        ? String(promo.promoPrice)
        : "",
    image: promo.image === "/placeholder.svg" ? "" : promo.image,
    validUntil: promo.validUntil,
    badge: promo.badge,
    badgeColor: promo.badgeColor,
    conditions: promo.conditions || "",
    active: promo.active !== false,
  };
}

export default function PromotionsManager() {
  const {
    promotions,
    featuredBanner,
    needsPromoMigration,
    addPromotion,
    updatePromotion,
    deletePromotion,
    togglePromotionActive,
    updateFeaturedBanner,
    migratePromotionsToSodaOnly,
  } = useStore();

  const [isBannerOpen, setIsBannerOpen] = useState(false);
  const [bannerDraft, setBannerDraft] =
    useState<FeaturedBannerConfig>(featuredBanner);
  const [isSavingBanner, setIsSavingBanner] = useState(false);

  const [isPromoOpen, setIsPromoOpen] = useState(false);
  const [editingPromo, setEditingPromo] = useState<StorePromotion | null>(null);
  const [promoForm, setPromoForm] = useState<PromoFormState>(
    createEmptyPromoForm,
  );
  const [isSavingPromo, setIsSavingPromo] = useState(false);
  const [promoToDelete, setPromoToDelete] = useState<StorePromotion | null>(
    null,
  );

  const openBannerEditor = () => {
    setBannerDraft({
      ...featuredBanner,
      conditions: [...featuredBanner.conditions],
    });
    setIsBannerOpen(true);
  };

  const handleSaveBanner = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!bannerDraft.title.trim() || !bannerDraft.description.trim()) {
      toast({
        title: "Campos requeridos",
        description: "El título y la descripción del banner son obligatorios.",
        variant: "destructive",
      });
      return;
    }

    setIsSavingBanner(true);
    const ok = await updateFeaturedBanner({
      ...bannerDraft,
      title: bannerDraft.title.trim(),
      description: bannerDraft.description.trim(),
      badge: bannerDraft.badge.trim() || "PROMO DESTACADA",
      image: bannerDraft.image.trim() || "/img/ceviche.jpg",
      conditions: bannerDraft.conditions
        .map((line) => line.trim())
        .filter(Boolean),
    });
    setIsSavingBanner(false);

    if (!ok) return;

    toast({
      title: "Banner actualizado",
      description:
        "La promoción destacada y sus condiciones se guardaron en Supabase.",
      className: "border-primary/50 bg-card text-foreground",
    });
    setIsBannerOpen(false);
  };

  const openCreatePromo = () => {
    setEditingPromo(null);
    setPromoForm(createEmptyPromoForm());
    setIsPromoOpen(true);
  };

  const openEditPromo = (promo: StorePromotion) => {
    setEditingPromo(promo);
    setPromoForm(promoToFormState(promo));
    setIsPromoOpen(true);
  };

  const handleSavePromo = async (event: React.FormEvent) => {
    event.preventDefault();
    const title = promoForm.title.trim();
    const description = promoForm.description.trim();

    if (!title || !description) {
      toast({
        title: "Campos requeridos",
        description: "Ingresa el título y la descripción de la promoción.",
        variant: "destructive",
      });
      return;
    }

    const orig = Number(promoForm.originalPrice);
    const disc = Number(promoForm.promoPrice);
    const cleanImage = promoForm.image.trim();

    const payload: Omit<StorePromotion, "id"> = {
      title,
      description,
      discount: promoForm.discount.trim(),
      originalPrice: orig > 0 ? orig : undefined,
      promoPrice: disc > 0 ? disc : undefined,
      image: cleanImage === "/placeholder.svg" ? "" : cleanImage,
      validUntil: promoForm.validUntil.trim(),
      badge: promoForm.badge.trim() || "Promoción",
      badgeColor: promoForm.badgeColor,
      conditions: promoForm.conditions.trim() || undefined,
      active: promoForm.active,
    };

    setIsSavingPromo(true);
    const ok = editingPromo
      ? await updatePromotion(editingPromo.id, payload)
      : await addPromotion(payload);
    setIsSavingPromo(false);

    if (!ok) return;

    toast({
      title: editingPromo ? "Promoción actualizada" : "Promoción creada",
      description: editingPromo
        ? `"${title}" se actualizó en Supabase.`
        : `"${title}" se agregó a Promociones en Supabase.`,
      className: "border-primary/50 bg-card text-foreground",
    });

    setIsPromoOpen(false);
  };

  const handleToggleActive = async (promo: StorePromotion) => {
    const nextState = !promo.active;
    const ok = await togglePromotionActive(promo.id);
    if (!ok) return;
    toast({
      title: nextState ? "Promoción activada" : "Promoción desactivada",
      description: nextState
        ? `"${promo.title}" ahora es visible en la tienda pública.`
        : `"${promo.title}" se ocultó de la tienda pública.`,
      className: "border-primary/50 bg-card text-foreground",
    });
  };

  const activeCount = promotions.filter((p) => p.active !== false).length;

  return (
    <div className="space-y-8">
      {/* Sync notice if DB hasn't been synced yet */}
      {needsPromoMigration && (
        <Card className="bg-primary/10 border-primary/40 py-0">
          <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <p className="text-xs sm:text-sm text-foreground">
              Sincronizando la promoción de Soda Gratis como única activa y
              desactivando promociones heredadas en Supabase...
            </p>
            <Button
              type="button"
              size="sm"
              onClick={() => void migratePromotionsToSodaOnly()}
              className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer shrink-0"
            >
              <RefreshCw className="w-3.5 h-3.5 mr-1.5" /> Sincronizar ahora
            </Button>
          </CardContent>
        </Card>
      )}

      {/* Promotions Grid Section */}
      <div className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h3 className="font-serif text-2xl font-bold text-foreground">
              Promociones
            </h3>
            <p className="text-sm text-muted-foreground">
              Solo las promociones marcadas como activas se muestran debajo de la
              carta ({activeCount} activa{activeCount === 1 ? "" : "s"} de{" "}
              {promotions.length} guardada{promotions.length === 1 ? "" : "s"}).
            </p>
          </div>
          <Button
            type="button"
            onClick={openCreatePromo}
            className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer shrink-0"
          >
            <Plus className="w-4 h-4 mr-2" /> Nueva Promoción
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {promotions.map((promo) => {
            const hasImage =
              Boolean(promo.image?.trim()) &&
              promo.image.trim() !== "/placeholder.svg";
            const discountText = promo.discount?.trim()
              ? promo.discount.includes("%")
                ? `${promo.discount} OFF`
                : promo.discount
              : "";

            return (
              <Card
                key={promo.id}
                className={`flex flex-col justify-between bg-card border-border py-0 gap-0 overflow-hidden ${
                  !promo.active ? "opacity-65" : "border-primary/40"
                }`}
              >
                <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-xl bg-neutral-950/75 flex items-center justify-center">
                  {hasImage ? (
                    <img
                      src={promo.image}
                      alt={promo.title}
                      className="h-full w-full object-contain"
                    />
                  ) : (
                    <div className="flex flex-col items-center justify-center gap-2 p-4 text-center">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full border border-primary/35 bg-primary/15 text-primary">
                        <Gift className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <span className="text-xs text-muted-foreground">
                        Listo para subir flyer en Editar
                      </span>
                    </div>
                  )}

                  <Badge className="absolute top-3 left-3 bg-black/80 text-white border border-white/15">
                    {promo.badge}
                  </Badge>
                  {discountText && (
                    <span className="absolute top-3 right-3 rounded-full bg-primary px-2.5 py-1 text-xs font-bold text-primary-foreground">
                      {discountText}
                    </span>
                  )}
                </div>

                <CardContent className="p-4 flex-1 flex flex-col justify-between gap-4">
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-1">
                      <Badge
                        variant="outline"
                        className={
                          promo.active
                            ? "border-emerald-500/40 text-emerald-400 text-[11px]"
                            : "border-border text-muted-foreground text-[11px]"
                        }
                      >
                        {promo.active ? "Activa en tienda" : "Inactiva"}
                      </Badge>
                    </div>
                    <h4 className="font-serif text-lg font-bold text-white">
                      {promo.title}
                    </h4>
                    <p className="text-xs sm:text-sm text-neutral-300 mt-1">
                      {promo.description}
                    </p>
                    {typeof promo.originalPrice === "number" &&
                      promo.originalPrice > 0 &&
                      typeof promo.promoPrice === "number" &&
                      promo.promoPrice > 0 && (
                        <div className="flex items-center gap-2 mt-2">
                          <span className="text-xs line-through text-muted-foreground">
                            {formatCOP(promo.originalPrice)}
                          </span>
                          <span className="text-sm font-bold text-primary">
                            {formatCOP(promo.promoPrice)}
                          </span>
                        </div>
                      )}
                    {promo.validUntil && (
                      <p className="text-xs text-muted-foreground mt-2">
                        Vigencia:{" "}
                        <strong className="text-foreground">
                          {promo.validUntil}
                        </strong>
                      </p>
                    )}
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-border/60">
                    <div className="flex items-center gap-2">
                      <Switch
                        id={`promo-active-${promo.id}`}
                        checked={promo.active}
                        aria-label={`Activar o desactivar promoción ${promo.title}`}
                        onCheckedChange={() => void handleToggleActive(promo)}
                        className="cursor-pointer"
                      />
                      <Label
                        htmlFor={`promo-active-${promo.id}`}
                        className="text-xs text-muted-foreground cursor-pointer"
                      >
                        {promo.active ? "Activa" : "Inactiva"}
                      </Label>
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => openEditPromo(promo)}
                        className="border-border text-foreground cursor-pointer"
                      >
                        <Pencil className="w-3.5 h-3.5 mr-1" /> Editar
                      </Button>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        aria-label={`Eliminar ${promo.title}`}
                        onClick={() => setPromoToDelete(promo)}
                        className="text-muted-foreground hover:text-destructive cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>

      {/* Legacy Featured Banner Card (kept deactivated unless explicitly reactivated) */}
      <Card className="bg-card border-border py-0 overflow-hidden">
        <CardContent className="p-5 sm:p-6">
          <div className="flex flex-col md:flex-row gap-5 items-start md:items-center justify-between">
            <div className="flex items-start gap-4 min-w-0">
              <div className="relative h-20 w-28 rounded-xl overflow-hidden border border-border shrink-0 bg-neutral-950/75">
                <img
                  src={featuredBanner.image || "/img/ceviche.jpg"}
                  alt={featuredBanner.title}
                  className="h-full w-full object-contain"
                />
              </div>

              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-2">
                  <Badge className="bg-primary text-primary-foreground">
                    <Flame className="w-3 h-3 mr-1" />
                    {featuredBanner.badge || "BANNER HEREDADO"}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={
                      featuredBanner.active
                        ? "border-emerald-500/40 text-emerald-400"
                        : "border-border text-muted-foreground"
                    }
                  >
                    {featuredBanner.active ? "Visible en tienda" : "Desactivado"}
                  </Badge>
                </div>

                <h3 className="font-serif text-xl font-bold text-foreground">
                  {featuredBanner.title || "Banner destacado"}
                </h3>
                <p className="text-xs sm:text-sm text-muted-foreground line-clamp-2 max-w-2xl">
                  {featuredBanner.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full md:w-auto justify-between md:justify-end shrink-0">
              <div className="flex items-center gap-2">
                <Switch
                  id="banner-active-switch"
                  checked={featuredBanner.active}
                  aria-label="Activar o desactivar banner destacado"
                  onCheckedChange={(checked) =>
                    updateFeaturedBanner({ active: checked })
                  }
                  className="cursor-pointer"
                />
                <Label
                  htmlFor="banner-active-switch"
                  className="text-xs text-muted-foreground cursor-pointer"
                >
                  {featuredBanner.active ? "Activo" : "Inactivo"}
                </Label>
              </div>
              <Button
                type="button"
                variant="outline"
                onClick={openBannerEditor}
                className="border-border text-foreground cursor-pointer"
              >
                <Pencil className="w-4 h-4 mr-2" /> Editar Banner
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Edit Featured Banner Modal */}
      <Dialog open={isBannerOpen} onOpenChange={setIsBannerOpen}>
        <DialogContent className="sm:max-w-2xl bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-bold">
              Editar Banner Destacado
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Actualiza la promoción destacada principal y sus condiciones.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSaveBanner} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="banner-badge">Etiqueta superior</Label>
                <Input
                  id="banner-badge"
                  value={bannerDraft.badge}
                  onChange={(e) =>
                    setBannerDraft((prev) => ({
                      ...prev,
                      badge: e.target.value,
                    }))
                  }
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="banner-title">Título *</Label>
                <Input
                  id="banner-title"
                  required
                  value={bannerDraft.title}
                  onChange={(e) =>
                    setBannerDraft((prev) => ({
                      ...prev,
                      title: e.target.value,
                    }))
                  }
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="banner-desc">Descripción breve *</Label>
                <Textarea
                  id="banner-desc"
                  required
                  rows={3}
                  value={bannerDraft.description}
                  onChange={(e) =>
                    setBannerDraft((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="bg-background border-border"
                />
              </div>

              <div className="sm:col-span-2">
                <ImageField
                  label="Imagen de fondo"
                  value={bannerDraft.image}
                  storageFolder="promociones"
                  onChange={(val) =>
                    setBannerDraft((prev) => ({ ...prev, image: val }))
                  }
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="banner-intro">
                  Texto introductorio del modal de condiciones
                </Label>
                <Input
                  id="banner-intro"
                  value={bannerDraft.conditionsIntro}
                  onChange={(e) =>
                    setBannerDraft((prev) => ({
                      ...prev,
                      conditionsIntro: e.target.value,
                    }))
                  }
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="banner-wa">Mensaje de WhatsApp al reservar</Label>
                <Input
                  id="banner-wa"
                  value={bannerDraft.whatsappMessage}
                  onChange={(e) =>
                    setBannerDraft((prev) => ({
                      ...prev,
                      whatsappMessage: e.target.value,
                    }))
                  }
                  className="bg-background border-border"
                />
              </div>
            </div>

            {/* Banner Conditions List */}
            <div className="space-y-3 rounded-xl border border-border bg-background/50 p-4">
              <div className="flex items-center justify-between gap-2">
                <Label className="text-sm font-semibold">
                  Condiciones de la promoción
                </Label>
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={() =>
                    setBannerDraft((prev) => ({
                      ...prev,
                      conditions: [...prev.conditions, ""],
                    }))
                  }
                  className="border-primary/40 text-primary hover:bg-primary/10 cursor-pointer"
                >
                  <Plus className="w-3.5 h-3.5 mr-1" /> Agregar condición
                </Button>
              </div>

              <div className="space-y-2">
                {bannerDraft.conditions.map((cond, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Label htmlFor={`banner-cond-${idx}`} className="sr-only">
                      Condición {idx + 1}
                    </Label>
                    <Input
                      id={`banner-cond-${idx}`}
                      value={cond}
                      onChange={(e) =>
                        setBannerDraft((prev) => ({
                          ...prev,
                          conditions: prev.conditions.map((c, i) =>
                            i === idx ? e.target.value : c,
                          ),
                        }))
                      }
                      placeholder={`Condición ${idx + 1}`}
                      className="bg-background border-border"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon"
                      aria-label={`Eliminar condición ${idx + 1}`}
                      onClick={() =>
                        setBannerDraft((prev) => ({
                          ...prev,
                          conditions: prev.conditions.filter(
                            (_, i) => i !== idx,
                          ),
                        }))
                      }
                      className="shrink-0 text-muted-foreground hover:text-destructive cursor-pointer"
                    >
                      <X className="w-4 h-4" aria-hidden="true" />
                    </Button>
                  </div>
                ))}
              </div>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsBannerOpen(false)}
                className="border-border text-foreground cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSavingBanner}
                className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer disabled:opacity-50"
              >
                {isSavingBanner ? "Guardando..." : "Guardar Banner"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add / Edit Monthly Promo Modal */}
      <Dialog open={isPromoOpen} onOpenChange={setIsPromoOpen}>
        <DialogContent className="sm:max-w-2xl bg-card border-border text-foreground max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="font-serif text-2xl font-bold">
              {editingPromo ? "Editar Promoción" : "Nueva Promoción"}
            </DialogTitle>
            <DialogDescription className="text-muted-foreground text-sm">
              Configura la tarjeta promocional que aparecerá en Promociones del
              Mes.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSavePromo} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="promo-title">Título *</Label>
                <Input
                  id="promo-title"
                  required
                  value={promoForm.title}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, title: e.target.value }))
                  }
                  placeholder="Ej. 2x1 en Bagre"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="promo-desc">Descripción *</Label>
                <Textarea
                  id="promo-desc"
                  required
                  rows={3}
                  value={promoForm.description}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      description: e.target.value,
                    }))
                  }
                  className="bg-background border-border"
                />
              </div>

              <div className="sm:col-span-2">
                <ImageField
                  label="Imagen o flyer promocional"
                  value={promoForm.image}
                  storageFolder="promociones"
                  placeholder="https://... o sube el flyer desde tu dispositivo"
                  allowClear
                  onChange={(val) =>
                    setPromoForm((prev) => ({ ...prev, image: val }))
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promo-orig">Precio anterior (COP)</Label>
                <Input
                  id="promo-orig"
                  type="number"
                  min={0}
                  step={500}
                  value={promoForm.originalPrice}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      originalPrice: e.target.value,
                    }))
                  }
                  placeholder="Opcional"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promo-disc">Precio con descuento (COP)</Label>
                <Input
                  id="promo-disc"
                  type="number"
                  min={0}
                  step={500}
                  value={promoForm.promoPrice}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      promoPrice: e.target.value,
                    }))
                  }
                  placeholder="Opcional"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promo-off">Destacado (opcional)</Label>
                <Input
                  id="promo-off"
                  value={promoForm.discount}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      discount: e.target.value,
                    }))
                  }
                  placeholder="Ej. GRATIS o 20%"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promo-days">Vigencia / Condición breve</Label>
                <Input
                  id="promo-days"
                  value={promoForm.validUntil}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      validUntil: e.target.value,
                    }))
                  }
                  placeholder="Ej. Compras mayores a $100.000"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promo-badge">Etiqueta</Label>
                <Input
                  id="promo-badge"
                  value={promoForm.badge}
                  onChange={(e) =>
                    setPromoForm((prev) => ({ ...prev, badge: e.target.value }))
                  }
                  placeholder="Ej. Oferta Estrella"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="promo-badge-color">Color de etiqueta</Label>
                <Select
                  value={promoForm.badgeColor}
                  onValueChange={(value) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      badgeColor: value as "primary" | "accent" | "secondary",
                    }))
                  }
                >
                  <SelectTrigger
                    id="promo-badge-color"
                    className="w-full bg-background border-border"
                  >
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent className="bg-card border-border text-foreground">
                    <SelectItem value="primary">Rojo (Principal)</SelectItem>
                    <SelectItem value="accent">Dorado (Destacado)</SelectItem>
                    <SelectItem value="secondary">Oscuro (Sutil)</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2 sm:col-span-2">
                <Label htmlFor="promo-conditions">
                  Texto de condiciones (opcional)
                </Label>
                <Textarea
                  id="promo-conditions"
                  rows={2}
                  value={promoForm.conditions}
                  onChange={(e) =>
                    setPromoForm((prev) => ({
                      ...prev,
                      conditions: e.target.value,
                    }))
                  }
                  placeholder="Ej. Aplica únicamente para consumo en restaurante..."
                  className="bg-background border-border"
                />
              </div>

              <div className="sm:col-span-2 flex items-center justify-between rounded-lg border border-border bg-background/60 px-3 py-2.5">
                <div>
                  <Label
                    htmlFor="promo-form-active"
                    className="text-sm font-medium text-foreground cursor-pointer"
                  >
                    Promoción activa
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    Desactívala para ocultarla sin eliminarla
                  </p>
                </div>
                <Switch
                  id="promo-form-active"
                  checked={promoForm.active}
                  onCheckedChange={(checked) =>
                    setPromoForm((prev) => ({ ...prev, active: checked }))
                  }
                  className="cursor-pointer"
                />
              </div>
            </div>

            <DialogFooter className="flex flex-col-reverse sm:flex-row sm:justify-end gap-3 pt-2">
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsPromoOpen(false)}
                className="border-border text-foreground cursor-pointer"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={isSavingPromo}
                className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer disabled:opacity-50"
              >
                {isSavingPromo
                  ? "Guardando..."
                  : editingPromo
                    ? "Guardar Cambios"
                    : "Crear Promoción"}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation */}
      <AlertDialog
        open={promoToDelete !== null}
        onOpenChange={(open) => {
          if (!open) setPromoToDelete(null);
        }}
      >
        <AlertDialogContent className="bg-card border-border text-foreground">
          <AlertDialogHeader>
            <AlertDialogTitle>¿Eliminar promoción?</AlertDialogTitle>
            <AlertDialogDescription className="text-muted-foreground">
              Se eliminará permanentemente{" "}
              <strong className="text-foreground">
                {promoToDelete?.title}
              </strong>
              .
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-border bg-background text-foreground hover:bg-secondary cursor-pointer">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={async () => {
                if (promoToDelete) {
                  const deletedTitle = promoToDelete.title;
                  const ok = await deletePromotion(promoToDelete.id);
                  if (ok) {
                    toast({
                      title: "Promoción eliminada",
                      description: `"${deletedTitle}" fue eliminada de Supabase.`,
                    });
                    setPromoToDelete(null);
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
