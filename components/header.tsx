"use client";

import { useState } from "react";
import Link from "next/link";
import { Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "@/components/ui/sheet";
import { HiOutlineMenu } from "react-icons/hi";
import { FaShoppingCart } from "react-icons/fa";
import { OFFICIAL_LOGO_URL } from "@/lib/brand";
import { useCart } from "@/components/cart-provider";
import { useStore } from "@/components/store-provider";
import { buildWhatsAppLink } from "@/lib/store-data";
import ProductSearchDialog from "@/components/product-search-dialog";

const navLinks = [
  { href: "/#menu", label: "Menú" },
  { href: "/nosotros", label: "Nosotros" },
  { href: "/#ubicacion", label: "Ubicación" },
];

export default function Header() {
  const [isOpen, setIsOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const { totalItems } = useCart();
  const { settings, promotions, featuredBanner } = useStore();
  const reservationHref = buildWhatsAppLink(settings.whatsappPhone);
  const hasActivePromotions =
    promotions.some((promo) => promo.active !== false) ||
    (featuredBanner.active !== false && featuredBanner.title.trim().length > 0);
  const resolvedNavLinks = hasActivePromotions
    ? [
        navLinks[0],
        { href: "/#promociones", label: "Promociones" },
        ...navLinks.slice(1),
      ]
    : navLinks;

  return (
    <header className="fixed top-0 left-0 right-0 z-50 bg-background/90 backdrop-blur-md border-b border-border/50">
      <div className="container mx-auto px-3 sm:px-4 py-3.5 sm:py-4">
        <nav className="flex items-center justify-between gap-1.5 sm:gap-2">
          {/* Logo */}
          <Link
            href="/"
            className="flex items-center gap-1.5 sm:gap-2 min-w-0 sm:shrink-0 rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
          >
            <img
              src={OFFICIAL_LOGO_URL}
              alt="Logo de Antorcha y Carbones"
              className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover shrink-0"
            />
            <span className="font-serif text-[12px] sm:text-[15px] lg:text-lg font-bold tracking-normal lg:tracking-wide text-foreground truncate sm:whitespace-nowrap">
              ANTORCHA Y CARBONES
            </span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-3 lg:gap-6">
            {resolvedNavLinks.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                className="whitespace-nowrap text-[13px] lg:text-sm text-neutral-300 hover:text-foreground transition-colors rounded px-1 py-0.5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-red-500"
              >
                {link.label}
              </Link>
            ))}
          </div>

          {/* Actions: Reserva (Desktop) + Search + Cart + Mobile Menu */}
          <div className="flex items-center gap-1.5 sm:gap-2 md:gap-3 shrink-0">
            <Button
              asChild
              className="hidden md:inline-flex bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer"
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
              type="button"
              variant="outline"
              size="icon"
              aria-label="Buscar platos"
              onClick={() => setIsSearchOpen(true)}
              className="border-border bg-card/60 hover:bg-secondary hover:border-primary/50 text-foreground cursor-pointer"
            >
              <Search className="w-4 h-4" aria-hidden="true" />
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

            <div className="md:hidden">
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
                <SheetContent
                  side="right"
                  className="bg-background border-border px-6 py-6"
                >
                  <SheetHeader className="sr-only">
                    <SheetTitle>Menú de navegación</SheetTitle>
                    <SheetDescription>
                      Enlaces de navegación principales de Antorcha y Carbones.
                    </SheetDescription>
                  </SheetHeader>
                  <div className="flex flex-col gap-6 mt-6">
                    {resolvedNavLinks.map((link) => (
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
          </div>
        </nav>
      </div>

      <ProductSearchDialog open={isSearchOpen} onOpenChange={setIsSearchOpen} />
    </header>
  );
}
