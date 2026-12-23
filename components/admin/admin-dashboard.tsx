"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  AlertTriangle,
  Bike,
  DatabaseBackup,
  ExternalLink,
  Eye,
  EyeOff,
  Gift,
  Layers,
  Lock,
  LogOut,
  RotateCcw,
  Settings,
  UtensilsCrossed,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { OFFICIAL_LOGO_URL } from "@/lib/brand";
import { isSupabaseConfigured, supabase } from "@/lib/supabase";
import { useStore } from "@/components/store-provider";
import ProductsManager from "@/components/admin/products-manager";
import CategoriesManager from "@/components/admin/categories-manager";
import PromotionsManager from "@/components/admin/promotions-manager";
import SettingsManager from "@/components/admin/settings-manager";
import { toast } from "@/hooks/use-toast";

export default function AdminDashboard() {
  const {
    categories,
    products,
    promotions,
    isLoading,
    supabaseError,
    categoriesTableAvailable,
    needsPromoMigration,
    remoteCounts,
    importCatalogToSupabase,
    migratePromotionsToSodaOnly,
    resetStoreToDefaults,
  } = useStore();

  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const hasAutoMigratedPromosRef = useRef(false);
  const [authChecked, setAuthChecked] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loginError, setLoginError] = useState("");
  const [isLoggingIn, setIsLoggingIn] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [activeTab, setActiveTab] = useState("productos");

  useEffect(() => {
    if (!isSupabaseConfigured) {
      setAuthChecked(true);
      return;
    }

    let isMounted = true;

    supabase.auth
      .getSession()
      .then(({ data }) => {
        if (!isMounted) return;
        setAdminEmail(data.session?.user?.email ?? null);
        setAuthChecked(true);
      })
      .catch(() => {
        if (!isMounted) return;
        setAuthChecked(true);
      });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setAdminEmail(session?.user?.email ?? null);
      setAuthChecked(true);
    });

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (
      !adminEmail ||
      !isSupabaseConfigured ||
      isLoading ||
      !needsPromoMigration ||
      hasAutoMigratedPromosRef.current
    ) {
      return;
    }
    hasAutoMigratedPromosRef.current = true;
    void migratePromotionsToSodaOnly();
  }, [adminEmail, isLoading, needsPromoMigration, migratePromotionsToSodaOnly]);

  const handleLogin = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!isSupabaseConfigured) {
      setLoginError(
        "Falta configurar NEXT_PUBLIC_SUPABASE_ANON_KEY en .env.local con la clave real de tu proyecto Supabase.",
      );
      return;
    }

    setLoginError("");
    setIsLoggingIn(true);

    try {
      const { data, error } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (error || !data.session) {
        setLoginError(
          error?.message ||
            "Correo o contraseña incorrectos. Verifica tu usuario en Supabase Auth.",
        );
        return;
      }

      setAdminEmail(data.session.user?.email ?? email.trim());
    } catch {
      setLoginError("Error de conexión al iniciar sesión con Supabase Auth.");
    } finally {
      setIsLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    if (isSupabaseConfigured) {
      await supabase.auth.signOut();
    }
    setAdminEmail(null);
    setPassword("");
  };

  const handleImportCatalog = async () => {
    setIsImporting(true);
    const ok = await importCatalogToSupabase();
    setIsImporting(false);
    if (ok) {
      toast({
        title: "Menú importado a Supabase",
        description:
          "Las categorías, platos y configuración inicial ya están guardados en la nube.",
        className: "border-primary/50 bg-card text-foreground",
      });
    }
  };

  if (!authChecked) {
    return <main className="min-h-screen bg-background" />;
  }

  if (!adminEmail) {
    return (
      <main className="min-h-screen bg-background flex items-center justify-center p-4">
        <Card className="w-full max-w-md bg-card border-border py-0 overflow-hidden shadow-2xl">
          <CardHeader className="pt-8 pb-4 px-6 text-center space-y-3">
            <div className="mx-auto relative w-16 h-16 rounded-full overflow-hidden bg-background shadow-md">
              <Image
                src={OFFICIAL_LOGO_URL}
                alt="Logo oficial Antorcha y Carbones"
                fill
                className="object-cover object-center"
              />
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-widest text-primary mb-1">
                Antorcha y Carbones
              </p>
              <CardTitle className="font-serif text-2xl font-bold text-foreground">
                Panel Administrador
              </CardTitle>
              <p className="text-sm text-muted-foreground mt-1">
                Inicia sesión con tu cuenta de Supabase Auth para administrar
                categorías, productos, imágenes y configuración.
              </p>
            </div>
          </CardHeader>

          <CardContent className="px-6 pb-8 space-y-4">
            {!isSupabaseConfigured && (
              <div className="rounded-lg border border-amber-500/40 bg-amber-500/10 p-3 text-xs text-amber-200 leading-relaxed flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
                <span>
                  Pega tu clave real en{" "}
                  <code className="font-mono text-white">
                    NEXT_PUBLIC_SUPABASE_ANON_KEY
                  </code>{" "}
                  dentro de <code className="font-mono text-white">.env.local</code>{" "}
                  y reinicia el servidor para activar Supabase Auth.
                </span>
              </div>
            )}

            <form onSubmit={handleLogin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="admin-email">Correo electrónico</Label>
                <Input
                  id="admin-email"
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@antorchaycarbones.com"
                  className="bg-background border-border"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="admin-password">Contraseña</Label>
                <div className="relative">
                  <Input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ingresa tu contraseña"
                    className="bg-background border-border pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={
                      showPassword
                        ? "Ocultar contraseña"
                        : "Mostrar contraseña"
                    }
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground cursor-pointer"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" aria-hidden="true" />
                    ) : (
                      <Eye className="w-4 h-4" aria-hidden="true" />
                    )}
                  </button>
                </div>
              </div>

              {loginError && (
                <p className="text-xs text-primary bg-primary/10 border border-primary/30 rounded-md px-3 py-2">
                  {loginError}
                </p>
              )}

              <Button
                type="submit"
                disabled={isLoggingIn}
                className="w-full bg-primary hover:bg-primary/90 text-primary-foreground cursor-pointer disabled:opacity-50"
              >
                <Lock className="w-4 h-4 mr-2" />
                {isLoggingIn ? "Verificando..." : "Ingresar al Panel"}
              </Button>

              <Button
                asChild
                variant="outline"
                className="w-full border-border text-foreground hover:bg-secondary cursor-pointer"
              >
                <Link href="/">Volver a la tienda</Link>
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    );
  }

  const activeProductsCount = products.filter((p) => p.active !== false).length;
  const activeCategoriesCount = categories.filter(
    (c) => c.active !== false,
  ).length;
  const needsInitialSeed =
    isSupabaseConfigured &&
    !isLoading &&
    !supabaseError &&
    categoriesTableAvailable &&
    (remoteCounts.categorias === 0 || remoteCounts.productos === 0);

  return (
    <main className="min-h-screen bg-background flex flex-col">
      {/* Top Admin Header */}
      <header className="sticky top-0 z-40 border-b border-border bg-background/95 backdrop-blur-md">
        <div className="container mx-auto px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="relative w-10 h-10 rounded-full overflow-hidden bg-background shrink-0">
              <Image
                src={OFFICIAL_LOGO_URL}
                alt="Logo Antorcha y Carbones"
                fill
                className="object-cover object-center"
              />
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-widest text-primary leading-tight">
                Antorcha y Carbones
              </p>
              <h1 className="font-serif text-lg sm:text-xl font-bold text-foreground leading-tight">
                Panel Administrador
              </h1>
              <p className="text-xs text-muted-foreground truncate max-w-[220px] sm:max-w-none">
                Conectado como <span className="text-foreground">{adminEmail}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <Button
              asChild
              variant="outline"
              size="sm"
              className="border-border text-foreground hover:bg-secondary cursor-pointer"
            >
              <Link href="/">
                <ExternalLink className="w-4 h-4 mr-1.5" />
                Ver tienda
              </Link>
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleLogout}
              className="text-muted-foreground hover:text-primary hover:bg-primary/10 cursor-pointer"
            >
              <LogOut className="w-4 h-4 mr-1.5" />
              Cerrar sesión
            </Button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-6 md:py-8 max-w-7xl flex-1 space-y-6">
        {/* Supabase Error Notice */}
        {supabaseError && (
          <Card className="bg-primary/10 border-primary/40 py-0">
            <CardContent className="p-4 flex items-start gap-3 text-sm text-foreground">
              <AlertTriangle className="w-5 h-5 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold">
                  Error al consultar las tablas de Supabase
                </p>
                <p className="text-xs text-muted-foreground mt-1">
                  {supabaseError}. Verifica haber ejecutado{" "}
                  <code className="text-foreground">supabase/schema.sql</code>{" "}
                  en el SQL Editor de tu proyecto Supabase.
                </p>
              </div>
            </CardContent>
          </Card>
        )}

        {/* Initial Seed Banner when tables are empty */}
        {needsInitialSeed && (
          <Card className="bg-card border-primary/50 py-0 overflow-hidden">
            <CardContent className="p-5 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center shrink-0">
                  <DatabaseBackup className="w-5 h-5 text-primary" />
                </div>
                <div>
                  <h2 className="font-semibold text-foreground text-base">
                    Tablas vacías detectadas en Supabase
                  </h2>
                  <p className="text-xs sm:text-sm text-muted-foreground mt-0.5">
                    Importa con un solo clic las categorías, platos y
                    configuración inicial del menú para administrarlos desde la
                    nube.
                  </p>
                </div>
              </div>

              <Button
                type="button"
                disabled={isImporting}
                onClick={handleImportCatalog}
                className="w-full sm:w-auto bg-primary hover:bg-primary/90 text-primary-foreground shrink-0 cursor-pointer disabled:opacity-50"
              >
                <DatabaseBackup className="w-4 h-4 mr-2" />
                {isImporting
                  ? "Importando..."
                  : "Importar menú actual a Supabase"}
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Quick Summary */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <Card className="bg-card border-border py-0">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Productos disponibles
                </p>
                <p className="text-2xl font-bold text-foreground mt-0.5">
                  {activeProductsCount}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    / {products.length}
                  </span>
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                <UtensilsCrossed className="w-5 h-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border py-0">
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="text-xs text-muted-foreground">
                  Categorías activas
                </p>
                <p className="text-2xl font-bold text-foreground mt-0.5">
                  {activeCategoriesCount}{" "}
                  <span className="text-sm font-normal text-muted-foreground">
                    / {categories.length}
                  </span>
                </p>
              </div>
              <div className="w-10 h-10 rounded-lg bg-primary/15 flex items-center justify-center">
                <Layers className="w-5 h-5 text-primary" />
              </div>
            </CardContent>
          </Card>

          <Card className="bg-card border-border py-0">
            <CardContent className="p-4 flex items-center justify-between gap-2">
              <div>
                <p className="text-xs text-muted-foreground">
                  Modalidad de pedidos
                </p>
                <p className="text-base font-semibold text-foreground mt-1 flex items-center gap-1.5">
                  <Bike className="w-4 h-4 text-primary shrink-0" />
                  <span>Solo Domicilio</span>
                </p>
              </div>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    className="border-border text-muted-foreground hover:text-foreground cursor-pointer shrink-0"
                  >
                    <RotateCcw className="w-3.5 h-3.5 mr-1.5" /> Restaurar
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-card border-border text-foreground">
                  <AlertDialogHeader>
                    <AlertDialogTitle>
                      ¿Restaurar catálogo inicial en Supabase?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="text-muted-foreground">
                      Se reemplazarán las categorías, productos y configuración
                      en Supabase con el catálogo inicial de las 10 categorías.
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel className="border-border bg-background text-foreground hover:bg-secondary cursor-pointer">
                      Cancelar
                    </AlertDialogCancel>
                    <AlertDialogAction
                      onClick={async () => {
                        const ok = await resetStoreToDefaults();
                        if (ok) {
                          toast({
                            title: "Catálogo restaurado",
                            description:
                              "Las categorías, productos y configuración en Supabase se actualizaron al catálogo inicial.",
                          });
                        }
                      }}
                      className="bg-primary text-primary-foreground hover:bg-primary/90 cursor-pointer"
                    >
                      Restaurar
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </CardContent>
          </Card>
        </div>

        {/* Main Navigation Tabs */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full">
          <TabsList className="bg-card border border-border p-1 h-auto w-full sm:w-auto flex-wrap">
            <TabsTrigger
              value="productos"
              className="flex-1 sm:flex-none px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
            >
              <UtensilsCrossed className="w-4 h-4 mr-2" />
              Productos ({products.length})
            </TabsTrigger>
            <TabsTrigger
              value="categorias"
              className="flex-1 sm:flex-none px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
            >
              <Layers className="w-4 h-4 mr-2" />
              Categorías ({categories.length})
            </TabsTrigger>
            <TabsTrigger
              value="promociones"
              className="flex-1 sm:flex-none px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
            >
              <Gift className="w-4 h-4 mr-2" />
              Promociones ({promotions.filter((p) => p.active !== false).length}/{promotions.length})
            </TabsTrigger>
            <TabsTrigger
              value="configuracion"
              className="flex-1 sm:flex-none px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground cursor-pointer"
            >
              <Settings className="w-4 h-4 mr-2" />
              Configuración
            </TabsTrigger>
          </TabsList>

          <TabsContent value="productos" className="mt-6">
            <ProductsManager />
          </TabsContent>

          <TabsContent value="categorias" className="mt-6">
            <CategoriesManager />
          </TabsContent>

          <TabsContent value="promociones" className="mt-6">
            <PromotionsManager />
          </TabsContent>

          <TabsContent value="configuracion" className="mt-6">
            <SettingsManager />
          </TabsContent>
        </Tabs>
      </div>
    </main>
  );
}
