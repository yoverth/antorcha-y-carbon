"use client";

import { formatCOP, type PreparacionOption } from "@/lib/store-data";

interface PreparationSelectorProps {
  preparaciones: PreparacionOption[];
  selectedPrep: PreparacionOption | null;
  onSelect: (prep: PreparacionOption) => void;
  helperText?: string;
}

export default function PreparationSelector({
  preparaciones,
  selectedPrep,
  onSelect,
  helperText = "Selecciona una preparación para ver el precio exacto y agregar al carrito.",
}: PreparationSelectorProps) {
  return (
    <div className="space-y-2 pt-1">
      <p className="text-xs font-semibold uppercase tracking-wider text-foreground">
        Preparaciones / Opciones disponibles
      </p>
      <div className="flex flex-wrap gap-2">
        {preparaciones.map((prep) => {
          const isSelected = selectedPrep?.nombre === prep.nombre;
          return (
            <button
              key={prep.nombre}
              type="button"
              onClick={() => onSelect(prep)}
              className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all cursor-pointer flex items-center gap-1.5 ${
                isSelected
                  ? "bg-primary text-primary-foreground border-primary shadow-sm"
                  : "bg-secondary/60 text-foreground border-border hover:border-primary/60 hover:bg-secondary"
              }`}
            >
              <span>{prep.nombre}</span>
              <span
                className={
                  isSelected
                    ? "text-primary-foreground/95 font-bold"
                    : "text-primary font-semibold"
                }
              >
                {formatCOP(prep.precio)}
              </span>
            </button>
          );
        })}
      </div>
      {!selectedPrep && (
        <p className="text-xs text-muted-foreground">{helperText}</p>
      )}
    </div>
  );
}
