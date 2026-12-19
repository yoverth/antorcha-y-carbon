"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Bike } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  FaArrowLeft,
  FaMinus,
  FaPlus,
  FaShoppingCart,
  FaTrash,
  FaWhatsapp,
} from "react-icons/fa";
import { useCart } from "@/components/cart-provider";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink, formatCOP } from "@/lib/store-data";

export default function CartPageContent() {
  const { settings } = useStore();
  const {
    cartItems,
    totalItems,
    totalPrice,
    updateQuantity,
    removeFromCart,
    clearCart,
  } = useCart();

  const [customerName, setCustomerName] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddress, setCustomerAddress] = useState("");
  const [customerNotes, setCustomerNotes] = useState("");
  const [privacyAccepted, setPrivacyAccepted] = useState(false);
  const [showValidationErrors, setShowValidationErrors] = useState(false);

  const isNameValid = customerName.trim().length > 0;
  const isPhoneValid = customerPhone.trim().length > 0;
  const isAddressValid = customerAddress.trim().length > 0;
  const isFormValid =
    isNameValid && isPhoneValid && isAddressValid && privacyAccepted;

  const buildWhatsappMessage = () => {
    const lines = [
      "🛵 NUEVO PEDIDO A DOMICILIO — Antorcha y Carbones",
      "",
      "Detalle del pedido:",
      ...cartItems.map((item, index) => {
        const subtotal = item.price * item.quantity;
        const itemLabel = item.preparation
          ? `${item.dishName || item.name} (${item.preparation})`
          : item.name;
        return `${index + 1}. ${itemLabel} x${item.quantity} — Subtotal: ${formatCOP(subtotal)}`;
      }),
      "",
      `Total del pedido: ${formatCOP(totalPrice)}`,
      "",
      "Datos de entrega a domicilio:",
      `Nombre completo: ${customerName.trim() || "Por confirmar"}`,
      `Teléfono / WhatsApp: ${customerPhone.trim() || "Por confirmar"}`,
      `Dirección y barrio: ${customerAddress.trim() || "Por confirmar"}`,
    ];

    if (customerNotes.trim()) {
      lines.push(`Referencia / notas: ${customerNotes.trim()}`);
    }

    return lines.join("\n");
  };

  const whatsappLink = buildWhatsAppLink(
    settings.whatsappPhone,
    buildWhatsappMessage(),
  );

  const handleCheckoutClick = (event: React.MouseEvent<HTMLAnchorElement>) => {
    if (!isFormValid) {
      event.preventDefault();
      setShowValidationErrors(true);

      if (!isNameValid) {
        document.getElementById("customer-name")?.focus();
      } else if (!isPhoneValid) {
        document.getElementById("customer-phone")?.focus();
      } else if (!isAddressValid) {
        document.getElementById("customer-address")?.focus();
      } else if (!privacyAccepted) {
        document.getElementById("cart-privacy-consent")?.focus();
      }
    }
  };

  return (
    <section className="py-8 md:py-12 h-auto bg-background">
      <div className="container mx-auto px-4 max-w-6xl">
        {/* Header */}
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-6 md:mb-8">
          <div>
            <Badge
              variant="outline"
              className="mb-3 border-primary/50 text-primary"
            >
              <FaShoppingCart className="w-3.5 h-3.5 mr-2" aria-hidden="true" />{" "}
              PEDIDO A DOMICILIO
            </Badge>
            <h1 className="font-serif text-3xl md:text-5xl font-bold text-foreground">
              Carrito de <span className="text-primary">Pedidos</span>
            </h1>
            <p className="text-neutral-300 mt-2">
              Revisa tus platos seleccionados y confirma tu domicilio directamente
              por WhatsApp.
            </p>
            <div className="mt-3 inline-flex items-center gap-2 rounded-full border border-primary/40 bg-primary/10 px-4 py-1.5 text-xs sm:text-sm font-medium text-primary">
              <Bike className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Carta disponible para pedidos a Domicilio</span>
            </div>
          </div>

          {cartItems.length > 0 && (
            <Link
              href="/#menu"
              className="inline-flex items-center gap-2 text-sm text-primary hover:text-primary/80 transition-colors rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
            >
              <FaArrowLeft className="w-3.5 h-3.5" aria-hidden="true" />
              Seguir viendo el menú
            </Link>
          )}
        </div>

        {/* Empty Cart State */}
        {cartItems.length === 0 ? (
          <Card className="bg-card border-border/60 max-w-xl mx-auto">
            <CardContent className="p-8 md:p-12 text-center space-y-5">
              <div className="w-16 h-16 rounded-full bg-primary/15 text-primary flex items-center justify-center mx-auto">
                <FaShoppingCart className="w-7 h-7" aria-hidden="true" />
              </div>
              <div className="space-y-2">
                <h2 className="font-serif text-2xl font-bold text-foreground">
                  Tu carrito está vacío
                </h2>
                <p className="text-neutral-300 text-sm md:text-base leading-relaxed">
                  Aún no has agregado platos a tu pedido a domicilio. Explora
                  nuestra carta y elige tus favoritos preparados al instante.
                </p>
              </div>
              <Button
                asChild
                size="lg"
                className="bg-primary hover:bg-primary/90 text-primary-foreground px-8"
              >
                <Link href="/#menu">Ver menú</Link>
              </Button>
            </CardContent>
          </Card>
        ) : (
          <div className="grid gap-8 lg:grid-cols-[1.5fr_1fr] items-start">
            {/* Cart Items List */}
            <div className="space-y-4">
              {cartItems.map((item) => {
                const subtotal = item.price * item.quantity;
                return (
                  <Card
                    key={item.id}
                    className="bg-card border-border/60 overflow-hidden"
                  >
                    <CardContent className="p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                      {/* Dish Thumbnail + Info */}
                      <div className="flex items-center gap-4 min-w-0">
                        <div className="relative w-20 h-20 rounded-lg overflow-hidden border border-border bg-background shrink-0">
                          <Image
                            src={item.image || "/placeholder.svg"}
                            alt={item.name}
                            fill
                            className="object-cover"
                          />
                        </div>
                        <div className="min-w-0">
                          <h2 className="font-serif text-lg font-bold text-foreground truncate">
                            {item.name}
                          </h2>
                          <p className="text-sm text-muted-foreground">
                            {formatCOP(item.price)} c/u
                          </p>
                          <p className="text-sm font-semibold text-primary mt-1 sm:hidden">
                            Subtotal: {formatCOP(subtotal)}
                          </p>
                        </div>
                      </div>

                      {/* Controls: Quantity Stepper, Subtotal & Delete */}
                      <div className="flex items-center justify-between sm:justify-end gap-4">
                        <div className="flex items-center gap-2 rounded-lg border border-border bg-background px-2 py-1">
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Disminuir cantidad de ${item.name}`}
                            disabled={item.quantity <= 1}
                            onClick={() =>
                              updateQuantity(item.id, item.quantity - 1)
                            }
                            className="h-8 w-8 text-foreground hover:bg-secondary"
                          >
                            <FaMinus className="w-3 h-3" aria-hidden="true" />
                          </Button>
                          <span className="w-6 text-center text-sm font-semibold text-foreground tabular-nums">
                            {item.quantity}
                          </span>
                          <Button
                            type="button"
                            variant="ghost"
                            size="icon"
                            aria-label={`Aumentar cantidad de ${item.name}`}
                            onClick={() =>
                              updateQuantity(item.id, item.quantity + 1)
                            }
                            className="h-8 w-8 text-foreground hover:bg-secondary"
                          >
                            <FaPlus className="w-3 h-3" aria-hidden="true" />
                          </Button>
                        </div>

                        <span className="hidden sm:inline-block min-w-24 text-right font-bold text-primary">
                          {formatCOP(subtotal)}
                        </span>

                        <Button
                          type="button"
                          variant="ghost"
                          size="icon"
                          aria-label={`Eliminar ${item.name} del carrito`}
                          onClick={() => removeFromCart(item.id)}
                          className="h-9 w-9 text-neutral-300 hover:text-destructive hover:bg-destructive/10 cursor-pointer"
                        >
                          <FaTrash className="w-4 h-4" aria-hidden="true" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}

              <div className="flex justify-end pt-2">
                <Button
                  type="button"
                  variant="outline"
                  onClick={clearCart}
                  className="border-border text-muted-foreground hover:text-foreground hover:bg-secondary/50 cursor-pointer"
                >
                  Vaciar carrito
                </Button>
              </div>
            </div>

            {/* Order Summary & Delivery Details */}
            <Card className="bg-card border-border/60">
              <CardContent className="p-6 space-y-6">
                <div className="space-y-2">
                  <h2 className="font-serif text-2xl font-bold text-foreground">
                    Datos para tu Domicilio
                  </h2>
                  <p className="text-xs text-muted-foreground leading-relaxed">
                    Completa los datos de entrega para enviar tu pedido a
                    domicilio directamente por WhatsApp.
                  </p>
                </div>

                {/* Delivery Fields */}
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <Label htmlFor="customer-name" className="text-foreground">
                      Nombre completo <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id="customer-name"
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Ej: Carlos Pérez"
                      aria-invalid={showValidationErrors && !isNameValid}
                      className="bg-background border-border text-foreground"
                    />
                    {showValidationErrors && !isNameValid && (
                      <p role="alert" className="text-xs text-red-400">
                        Ingresa tu nombre completo para la entrega.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="customer-phone" className="text-foreground">
                      Teléfono / WhatsApp de contacto{" "}
                      <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id="customer-phone"
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Ej: 315 123 4567"
                      aria-invalid={showValidationErrors && !isPhoneValid}
                      className="bg-background border-border text-foreground"
                    />
                    {showValidationErrors && !isPhoneValid && (
                      <p role="alert" className="text-xs text-red-400">
                        Ingresa un número de teléfono o WhatsApp de contacto.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label
                      htmlFor="customer-address"
                      className="text-foreground"
                    >
                      Dirección exacta de entrega y barrio{" "}
                      <span className="text-primary">*</span>
                    </Label>
                    <Input
                      id="customer-address"
                      type="text"
                      required
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="Ej: Calle 21 #7-15, Barrio Parque Bolívar"
                      aria-invalid={showValidationErrors && !isAddressValid}
                      className="bg-background border-border text-foreground"
                    />
                    {showValidationErrors && !isAddressValid && (
                      <p role="alert" className="text-xs text-red-400">
                        La dirección exacta y el barrio son obligatorios para
                        enviar el domicilio.
                      </p>
                    )}
                  </div>

                  <div className="space-y-1.5">
                    <Label htmlFor="customer-notes" className="text-foreground">
                      Referencia o notas del pedido{" "}
                      <span className="text-xs text-muted-foreground">
                        (opcional)
                      </span>
                    </Label>
                    <Textarea
                      id="customer-notes"
                      value={customerNotes}
                      onChange={(e) => setCustomerNotes(e.target.value)}
                      placeholder="Ej: sin cebolla, alergias, casa esquinera, portería..."
                      rows={3}
                      className="bg-background border-border text-foreground resize-none"
                    />
                  </div>
                </div>

                {/* Mandatory Privacy Consent Checkbox */}
                <div className="space-y-2 rounded-lg border border-border/80 bg-background/60 p-3.5">
                  <div className="flex items-start gap-3">
                    <Checkbox
                      id="cart-privacy-consent"
                      checked={privacyAccepted}
                      onCheckedChange={(checked) => {
                        setPrivacyAccepted(checked === true);
                      }}
                      aria-invalid={showValidationErrors && !privacyAccepted}
                      aria-describedby={
                        showValidationErrors && !privacyAccepted
                          ? "cart-privacy-error"
                          : undefined
                      }
                      className="mt-0.5 cursor-pointer border-neutral-400"
                    />
                    <Label
                      htmlFor="cart-privacy-consent"
                      className="text-xs sm:text-sm font-normal text-neutral-300 leading-relaxed cursor-pointer block"
                    >
                      Acepto la{" "}
                      <Link
                        href="/privacidad"
                        className="text-primary underline underline-offset-2 hover:text-primary/85 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500 rounded-xs"
                      >
                        Política de Privacidad
                      </Link>{" "}
                      y el tratamiento de mis datos para gestionar mi pedido a
                      domicilio. *
                    </Label>
                  </div>

                  {showValidationErrors && !privacyAccepted && (
                    <p
                      id="cart-privacy-error"
                      role="alert"
                      className="text-xs text-red-400 pl-7"
                    >
                      Debes aceptar la Política de Privacidad para enviar tu
                      pedido por WhatsApp.
                    </p>
                  )}
                </div>

                {/* Totals */}
                <div className="border-t border-border pt-4 space-y-2">
                  <div className="flex items-center justify-between text-sm text-neutral-300">
                    <span>Cantidad de platos</span>
                    <span className="font-medium text-foreground">
                      {totalItems} ítem{totalItems === 1 ? "" : "s"}
                    </span>
                  </div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="text-lg font-semibold text-foreground">
                      Total a pagar
                    </span>
                    <span className="text-2xl font-bold text-primary">
                      {formatCOP(totalPrice)}
                    </span>
                  </div>
                </div>

                {/* WhatsApp Checkout CTA */}
                <Button
                  asChild
                  size="lg"
                  className={`w-full bg-[#25D366] hover:bg-[#25D366]/90 text-white font-semibold py-6 text-base cursor-pointer ${
                    !isFormValid ? "opacity-85" : ""
                  }`}
                >
                  <a
                    href={whatsappLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-disabled={!isFormValid}
                    onClick={handleCheckoutClick}
                  >
                    <FaWhatsapp className="w-5 h-5 mr-2" aria-hidden="true" />
                    Confirmar domicilio por WhatsApp
                  </a>
                </Button>
              </CardContent>
            </Card>
          </div>
        )}
      </div>
    </section>
  );
}
