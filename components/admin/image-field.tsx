"use client";

import { useId, useRef, useState } from "react";
import { Upload, X } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { uploadMenuImageToSupabase } from "@/lib/supabase-store";
import { toast } from "@/hooks/use-toast";

interface ImageFieldProps {
  label: string;
  value: string;
  onChange: (nextUrl: string) => void;
  storageFolder?: "productos" | "promociones";
  placeholder?: string;
  allowClear?: boolean;
}

/**
 * Reusable image input supporting URL paste and direct upload to Supabase Storage (`imagenes-menu`).
 */
export default function ImageField({
  label,
  value,
  onChange,
  storageFolder = "productos",
  placeholder = "/img/plato.jpg o https://...",
  allowClear = false,
}: ImageFieldProps) {
  const inputId = useId();
  const fileInputId = useId();
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileChange = async (
    event: React.ChangeEvent<HTMLInputElement>,
  ) => {
    const file = event.target.files?.[0];
    if (!file) return;
    setIsUploading(true);
    try {
      const publicUrl = await uploadMenuImageToSupabase(file, storageFolder);
      onChange(publicUrl);
      toast({
        title: "Imagen subida a Supabase",
        description: "La foto se guardó en el bucket imagenes-menu.",
        className: "border-primary/50 bg-card text-foreground",
      });
    } catch (error) {
      toast({
        title: "Error al subir imagen",
        description:
          error instanceof Error
            ? error.message
            : "No se pudo subir la imagen a Supabase Storage.",
        variant: "destructive",
      });
    } finally {
      setIsUploading(false);
      event.target.value = "";
    }
  };

  return (
    <div className="space-y-2">
      <Label htmlFor={inputId} className="text-sm font-medium text-foreground">
        {label}
      </Label>
      <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
        {value.trim() && (
          <div className="relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border border-border bg-background">
            <img
              src={value}
              alt={label}
              className="h-full w-full object-cover"
            />
          </div>
        )}

        <div className="flex flex-1 w-full items-center gap-2">
          <Input
            id={inputId}
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="bg-background border-border text-foreground"
          />

          <label htmlFor={fileInputId} className="sr-only">
            Subir archivo de imagen para {label}
          </label>
          <input
            id={fileInputId}
            ref={fileInputRef}
            type="file"
            accept="image/*"
            onChange={handleFileChange}
            className="hidden"
          />
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={isUploading}
            onClick={() => fileInputRef.current?.click()}
            className="shrink-0 border-border text-foreground hover:bg-secondary cursor-pointer"
          >
            <Upload className="h-4 w-4 mr-1.5" aria-hidden="true" />
            {isUploading ? "Subiendo..." : "Subir"}
          </Button>

          {allowClear && value.trim() && (
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={`Quitar imagen de ${label}`}
              onClick={() => onChange("")}
              className="shrink-0 text-muted-foreground hover:text-destructive cursor-pointer"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
}
