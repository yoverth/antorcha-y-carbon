"use client";

import { useEffect, useState } from "react";
import { MapPin, RotateCcw, Save, Scale, Share2 } from "lucide-react";
import { FaWhatsapp } from "react-icons/fa";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { useStore } from "@/components/store-provider";
import {
  INITIAL_SITE_SETTINGS,
  sanitizeWhatsappPhone,
  type SiteSettings,
} from "@/lib/store-data";
import { toast } from "@/hooks/use-toast";

export default function SettingsManager() {
  const { settings, updateSettings, resetSettingsToDefaults } = useStore();
  const [draft, setDraft] = useState<SiteSettings>(settings);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    setDraft(settings);
  }, [settings]);

  const sanitizedPreview = sanitizeWhatsappPhone(draft.whatsappPhone);

  const handleSave = async (event: React.FormEvent) => {
    event.preventDefault();
    const cleanPhone = sanitizeWhatsappPhone(draft.whatsappPhone);

    if (!cleanPhone || cleanPhone.length < 7) {
      toast({
        title: "Número de WhatsApp inválido",
        description:
          "Ingresa un número válido con indicativo de país (ej. 573001234567).",
        variant: "destructive",
      });
      return;
    }

    if (!draft.address.trim() || !draft.schedule.trim()) {
      toast({
        title: "Campos requeridos",
        description: "La dirección y el horario de atención son obligatorios.",
        variant: "destructive",
      });
      return;
    }

    const nextSettings: SiteSettings = {
      whatsappPhone: cleanPhone,
      floatingWhatsappMessage: draft.floatingWhatsappMessage.trim(),
      address: draft.address.trim(),
      cityReference:
        draft.cityReference.trim() || INITIAL_SITE_SETTINGS.cityReference,
      schedule: draft.schedule.trim(),
      phone1: draft.phone1.trim(),
      phone2: draft.phone2.trim(),
      instagramUrl: draft.instagramUrl.trim(),
      facebookUrl: draft.facebookUrl.trim(),
      tiktokUrl: draft.tiktokUrl.trim(),
      legalName: draft.legalName.trim() || INITIAL_SITE_SETTINGS.legalName,
      nit: draft.nit.trim(),
      legalEmail: draft.legalEmail.trim(),
    };

    setIsSaving(true);
    const ok = await updateSettings(nextSettings);
    setIsSaving(false);

    if (!ok) return;

    setDraft(nextSettings);

    toast({
      title: "Configuración actualizada",
      description:
        "Los datos de contacto, WhatsApp y redes sociales ya están guardados en Supabase y activos en toda la web.",
      className: "border-primary/50 bg-card text-foreground",
    });
  };

  const handleRestoreDefaults = async () => {
    setIsSaving(true);
    const ok = await resetSettingsToDefaults();
    setIsSaving(false);
    if (!ok) return;

    setDraft(INITIAL_SITE_SETTINGS);
    toast({
      title: "Valores originales restaurados",
      description:
        "Se restableció la configuración inicial en Supabase.",
      className: "border-primary/50 bg-card text-foreground",
    });
  };

  return (
    <form onSubmit={handleSave} className="space-y-6">
      {/* Bloque A — WhatsApp */}
      <Card className="bg-card border-border py-0 overflow-hidden">
        <CardHeader className="pt-5 pb-3 px-5 sm:px-6 border-b border-border/60">
          <CardTitle className="font-serif text-xl font-bold text-foreground flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-[#25D366]/15 text-[#25D366]">
              <FaWhatsapp className="h-4 w-4" />
            </span>
            WhatsApp
          </CardTitle>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-5">
          <div className="space-y-2">
            <Label htmlFor="cfg-whatsapp-phone">
              Número de WhatsApp del restaurante *
            </Label>
            <Input
              id="cfg-whatsapp-phone"
              type="text"
              required
              value={draft.whatsappPhone}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  whatsappPhone: e.target.value,
                }))
              }
              placeholder="573001234567"
              className="bg-background border-border"
            />
            <p className="text-xs text-muted-foreground">
              Incluye el indicativo de país (ej.{" "}
              <code className="text-foreground">573001234567</code>). Al
              guardar se eliminan automáticamente espacios, guiones y el símbolo{" "}
              <code className="text-foreground">+</code> para que{" "}
              <code className="text-foreground">wa.me/</code> funcione siempre.
              {sanitizedPreview && (
                <span className="block mt-1 text-primary">
                  Enlace generado: https://wa.me/{sanitizedPreview}
                </span>
              )}
            </p>
          </div>

          <div className="space-y-2">
            <Label htmlFor="cfg-floating-msg">
              Mensaje del botón flotante de WhatsApp
            </Label>
            <Textarea
              id="cfg-floating-msg"
              rows={3}
              value={draft.floatingWhatsappMessage}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  floatingWhatsappMessage: e.target.value,
                }))
              }
              placeholder="¡Hola, Antorcha y Carbones!..."
              className="bg-background border-border"
            />
            <p className="text-xs text-muted-foreground">
              Este mensaje se aplica únicamente al botón circular flotante
              global de WhatsApp. Los mensajes automáticos del carrito a
              domicilio y consulta de platos se mantienen intactos.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Bloque B — Información del Restaurante y Teléfonos */}
      <Card className="bg-card border-border py-0 overflow-hidden">
        <CardHeader className="pt-5 pb-3 px-5 sm:px-6 border-b border-border/60">
          <CardTitle className="font-serif text-xl font-bold text-foreground flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <MapPin className="h-4 w-4" />
            </span>
            Información del Restaurante y Teléfonos
          </CardTitle>
        </CardHeader>

        <CardContent className="p-5 sm:p-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cfg-address">Dirección *</Label>
              <Input
                id="cfg-address"
                required
                value={draft.address}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, address: e.target.value }))
                }
                placeholder="Parque Bolívar, Calle 21 Carrera 7-15"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-city">Ciudad / Referencia *</Label>
              <Input
                id="cfg-city"
                required
                value={draft.cityReference}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    cityReference: e.target.value,
                  }))
                }
                placeholder="Pasto, Nariño, Colombia"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="cfg-schedule">Horario de atención *</Label>
              <Input
                id="cfg-schedule"
                required
                value={draft.schedule}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, schedule: e.target.value }))
                }
                placeholder="Lunes a Domingo: 12:00 PM - 4:00 PM"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-phone1">Teléfono 1 (Fijo o principal)</Label>
              <Input
                id="cfg-phone1"
                value={draft.phone1}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, phone1: e.target.value }))
                }
                placeholder="+57 (2) 723 4567"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-phone2">
                Teléfono 2 (Celular / pedidos, opcional)
              </Label>
              <Input
                id="cfg-phone2"
                value={draft.phone2}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, phone2: e.target.value }))
                }
                placeholder="+57 315 123 4567"
                className="bg-background border-border"
              />
              <p className="text-xs text-muted-foreground">
                Si lo dejas vacío, no se mostrará esa segunda línea en la web.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Bloque C — Redes Sociales */}
      <Card className="bg-card border-border py-0 overflow-hidden">
        <CardHeader className="pt-5 pb-3 px-5 sm:px-6 border-b border-border/60">
          <CardTitle className="font-serif text-xl font-bold text-foreground flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Share2 className="h-4 w-4" />
            </span>
            Redes Sociales
          </CardTitle>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="cfg-instagram">Instagram</Label>
              <Input
                id="cfg-instagram"
                type="url"
                value={draft.instagramUrl}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    instagramUrl: e.target.value,
                  }))
                }
                placeholder="https://www.instagram.com/..."
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-facebook">Facebook</Label>
              <Input
                id="cfg-facebook"
                type="url"
                value={draft.facebookUrl}
                onChange={(e) =>
                  setDraft((prev) => ({
                    ...prev,
                    facebookUrl: e.target.value,
                  }))
                }
                placeholder="https://www.facebook.com/..."
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-tiktok">TikTok</Label>
              <Input
                id="cfg-tiktok"
                type="url"
                value={draft.tiktokUrl}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, tiktokUrl: e.target.value }))
                }
                placeholder="https://www.tiktok.com/@..."
                className="bg-background border-border"
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Si dejas algún enlace de red social vacío, su ícono se ocultará
            automáticamente en el pie de página para evitar enlaces rotos.
          </p>
        </CardContent>
      </Card>

      {/* Bloque D — Datos Legales */}
      <Card className="bg-card border-border py-0 overflow-hidden">
        <CardHeader className="pt-5 pb-3 px-5 sm:px-6 border-b border-border/60">
          <CardTitle className="font-serif text-xl font-bold text-foreground flex items-center gap-2.5">
            <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-primary/15 text-primary">
              <Scale className="h-4 w-4" aria-hidden="true" />
            </span>
            Datos Legales
          </CardTitle>
        </CardHeader>

        <CardContent className="p-5 sm:p-6 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="cfg-legal-name">
                Razón social / Nombre legal del negocio
              </Label>
              <Input
                id="cfg-legal-name"
                type="text"
                value={draft.legalName}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, legalName: e.target.value }))
                }
                placeholder="Ej. Antorcha y Carbones S.A.S. o Sandra Torres"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-nit">
                NIT / Documento de identificación (opcional)
              </Label>
              <Input
                id="cfg-nit"
                type="text"
                value={draft.nit}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, nit: e.target.value }))
                }
                placeholder="Ej. 900.123.456-7 (déjalo vacío si aún no lo tienes)"
                className="bg-background border-border"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="cfg-legal-email">
                Correo para peticiones y privacidad (Habeas Data, opcional)
              </Label>
              <Input
                id="cfg-legal-email"
                type="email"
                value={draft.legalEmail}
                onChange={(e) =>
                  setDraft((prev) => ({ ...prev, legalEmail: e.target.value }))
                }
                placeholder="Ej. contacto@antorchaycarbones.com"
                className="bg-background border-border"
              />
            </div>
          </div>

          <p className="text-xs text-muted-foreground">
            Esta información se refleja automáticamente en el pie de página y en
            las páginas legales (/privacidad, /terminos, /reembolsos y /cookies).
            Si dejas el NIT o el correo vacíos, se omitirán limpiamente y las
            solicitudes se dirigirán al canal oficial de WhatsApp o punto físico.
          </p>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3 pt-1">
        <Button
          type="button"
          variant="outline"
          disabled={isSaving}
          onClick={handleRestoreDefaults}
          className="w-full sm:w-auto border-border text-muted-foreground hover:text-foreground hover:bg-secondary cursor-pointer disabled:opacity-50"
        >
          <RotateCcw className="w-4 h-4 mr-2" />
          Restaurar valores originales
        </Button>

        <Button
          type="submit"
          disabled={isSaving}
          className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground px-6 cursor-pointer disabled:opacity-50"
        >
          <Save className="w-4 h-4 mr-2" />
          {isSaving ? "Guardando..." : "Guardar cambios"}
        </Button>
      </div>
    </form>
  );
}
