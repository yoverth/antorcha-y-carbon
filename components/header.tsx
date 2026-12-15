"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";
import { HiOutlineMenu } from "react-icons/hi";
import { FaShoppingCart } from "react-icons/fa";
import { OFFICIAL_LOGO_URL } from "@/lib/brand";
import { useCart } from "@/components/cart-provider";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink } from "@/lib/store-data";

const navLinks = [
  { href: "/#menu", label: "Menú" },
  { href: "/#promociones", label: "Promociones" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/#ubicacion", label: "Ubicación" },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const { totalItems } = useCart();
  const { settings } = useStore();
  const reservationHref = buildWhatsAppLink(settings.whatsappPhone);

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-4 py-4">
        <nav className="flex items-center justify-between">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-2 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Logo de Antorcha & Carbón"
              className="w-9 h-9 rounded-full object-cover shrink-0"
            />
            <span className="font-serif text-lg font-bold tracking-wide text-foreground">
              ANTORCHA & CARBÓN
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-8">
            {navLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="text-sm text-neutral-300 hover:text-foreground transition-colors rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* CTA & Cart Buttons Desktop */}
          <div className="hidden md:flex items-center gap-3">
            <Button
              asChild
              className="bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
            >
              <a
                href={reservationHref}
                target="_blank"
                rel="noopener noreferrer"
              >
                Reserva
              </a>
            </Button>

            <Button
              asChild
              variant="outline"
              size="icon"
              className="relative border-border bg-card/60 hover:bg-secondary text-foreground cursor-pointer"
            >
              <Link
                href="/carrito"
                aria-label={`Carrito de pedidos (${totalItems} productos)`}
              >
                <FaShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center shadow-sm tabular-nums">
                  {totalItems}
                </span>
              </Link>
            </Button>
          </div>

          {/* Mobile Actions (Cart + Menu) */}
          <div className="flex items-center gap-2 md:hidden">
            <Button
              asChild
              variant="outline"
              size="icon"
              className="relative border-border bg-card/60 hover:bg-secondary text-foreground cursor-pointer"
            >
              <Link
                href="/carrito"
                aria-label={`Carrito de pedidos (${totalItems} productos)`}
              >
                <FaShoppingCart className="w-4 h-4" aria-hidden="true" />
                <span className="absolute -top-1.5 -right-1.5 min-w-5 h-5 px-1 rounded-full bg-primary text-primary-foreground text-[11px] font-bold flex items-center justify-center shadow-sm tabular-nums">
                  {totalItems}
                </span>
              </Link>
            </Button>

            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  aria-label="Abrir menú de navegación"
                  className="cursor-pointer"
                >
                  <HiOutlineMenu className="w-6 h-6" aria-hidden="true" />
                </Button>
              </SheetTrigger>
              <SheetContent side="right" className="bg-background border-border">
                <div className="flex flex-col gap-6 mt-8">
                  {navLinks.map((link) => (
                    <Link
                      key={link.href}
                      href={link.href}
                      onClick={() => setIsOpen(false)}
                      className="text-lg text-foreground hover:text-primary transition-colors rounded px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
                    >
                      {link.label}
                    </Link>
                  ))}

                  {/* CTA Button Mobile */}
                  <Button
                    asChild
                    className="bg-primary hover:bg-primary/90 text-primary-foreground mt-4 w-full cursor-pointer"
                  >
                    <a
                      href={reservationHref}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      Reserva
                    </a>
                  </Button>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </nav>
      </div>
    </header>
  );
}
