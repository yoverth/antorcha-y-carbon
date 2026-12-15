"use client";

import LegalPageLayout, {
  type LegalSection,
  useLegalBusinessInfo,
} from "@/components/legal-page-layout";
import { CookiePreferenceControl } from "@/components/cookie-consent";

export function PrivacidadContent() {
  const info = useLegalBusinessInfo();
  const nitClause = info.nit ? `, identificado con NIT / documento ${info.nit},` : "";
  const phoneClause = info.phone1 ? `, al teléfono ${info.phone1}` : "";
  const contactSentence = info.legalEmail
    ? `Para ejercer estos derechos, puedes escribirnos al correo ${info.legalEmail}, comunicarte por nuestro canal oficial de WhatsApp (+${info.whatsappDigits})${phoneClause} o acudir a nuestro punto físico en ${info.address}, ${info.city}.`
    : `Para ejercer estos derechos, puedes comunicarte por nuestro canal oficial de WhatsApp (+${info.whatsappDigits})${phoneClause} o acudir a nuestro punto físico en ${info.address}, ${info.city}.`;

  const sections: LegalSection[] = [
    {
      title: "1. Responsable del Tratamiento y Marco Legal",
      paragraphs: [
        `${info.businessName}${nitClause} con establecimiento ubicado en ${info.address}, ${info.city}, actúa como responsable del tratamiento de los datos personales suministrados voluntariamente por sus clientes y visitantes a través de este sitio web.`,
        "Esta política se rige por la Ley Estatutaria 1581 de 2012, el Decreto Reglamentario 1377 de 2013 y las demás normas colombianas vigentes sobre protección de datos personales (Habeas Data).",
      ],
    },
    {
      title: "2. Minimización de Datos y Finalidad",
      paragraphs: [
        "Solicitamos únicamente los datos estrictamente necesarios para gestionar tu pedido, reserva o solicitud de atención:",
      ],
      bullets: [
        "Nombre completo o nombre de contacto para identificar el pedido o reserva.",
        "Número telefónico o cuenta de WhatsApp desde la cual nos escribes voluntariamente.",
        "Dirección de entrega o número de mesa cuando solicitas domicilio o servicio en el local.",
        "Observaciones culinarias opcionales (término de cocción, indicaciones o alergias alimentarias).",
      ],
    },
    {
      title: "3. Confidencialidad y No Comercialización",
      paragraphs: [
        `${info.businessName} NO vende, alquila, intercambia ni comercializa tus datos personales con terceros. La información proporcionada se emplea exclusivamente para coordinar tu atención gastronómica y responder tus consultas.`,
      ],
    },
    {
      title: "4. Servicios Tecnológicos de Terceros",
      paragraphs: [
        "Para operar este sitio web y brindarte una atención ágil, interactuamos de forma transparente con los siguientes proveedores tecnológicos:",
      ],
      bullets: [
        "Supabase: infraestructura en la nube utilizada para almacenar y mostrar en tiempo real el catálogo de platos, promociones, configuración del restaurante y la autenticación del panel administrativo.",
        "WhatsApp / Meta: plataforma externa de mensajería a la que eres redirigido únicamente cuando decides enviar tu pedido, reserva o consulta.",
        "Google Maps: servicio de mapas utilizado en la sección de ubicación para mostrar nuestra dirección exacta y facilitar rutas de llegada.",
      ],
    },
    {
      title: "5. Derechos del Titular (Habeas Data)",
      paragraphs: [
        "Como titular de tus datos personales, tienes derecho a conocer, actualizar, rectificar y solicitar la supresión de tu información, así como a revocar la autorización otorgada en cualquier momento, salvo cuando exista un deber legal o contractual vigente.",
        contactSentence,
      ],
    },
  ];

  return (
    <LegalPageLayout
      badgeText="LEY 1581 DE 2012 — COLOMBIA"
      title="Política de"
      highlightedWord="Privacidad"
      subtitle={`Conoce cómo ${info.businessName} protege tu información personal, qué datos solicitamos estrictamente para tus pedidos o reservas y qué servicios de terceros respaldan nuestro sitio web.`}
      sections={sections}
    />
  );
}

export function TerminosContent() {
  const info = useLegalBusinessInfo();
  const nitClause = info.nit ? ` (NIT / documento ${info.nit})` : "";

  const sections: LegalSection[] = [
    {
      title: "1. Uso del Sitio Web",
      paragraphs: [
        `El sitio web de ${info.businessName}${nitClause}, ubicado en ${info.address}, ${info.city}, tiene carácter informativo y facilita la consulta de nuestra carta, promociones y la preparación de solicitudes de pedido o reserva para confirmarlas directamente por WhatsApp (+${info.whatsappDigits}).`,
        "Al navegar por esta página o enviar un pedido, aceptas hacer un uso lícito, respetuoso y veraz de los canales habilitados.",
      ],
    },
    {
      title: "2. Precios en Pesos Colombianos (COP) y Disponibilidad",
      paragraphs: [
        "Todos los precios publicados en nuestra carta y promociones están expresados en pesos colombianos (COP) y se encuentran sujetos a cambios sin previo aviso según variaciones de insumos o temporada.",
        "Asimismo, la disponibilidad de platos a la parrilla, pescados, mariscos, almuerzos ejecutivos y menús del día está sujeta al inventario diario en cocina al momento de confirmar tu pedido por WhatsApp.",
      ],
    },
    {
      title: "3. Promociones y Beneficios Especiales",
      paragraphs: [
        "Las promociones vigentes (incluido el beneficio para cumpleañeros y ofertas por días de la semana) están sujetas a los horarios, vigencia, productos participantes y requisitos indicados en cada tarjeta o modal de condiciones.",
        "Salvo que se indique expresamente lo contrario, las promociones no son acumulables entre sí ni aplican sobre menús del día, bebidas o adiciones.",
      ],
    },
    {
      title: "4. Propiedad Intelectual y Fotografías de Referencia",
      paragraphs: [
        `Las fotografías de platos, textos, logotipos y elementos gráficos exhibidos en este sitio son de carácter ilustrativo/referencia —la presentación final o guarniciones pueden variar levemente— y pertenecen a ${info.businessName} o cuentan con autorización de uso. Queda prohibida su reproducción comercial sin autorización previa.`,
      ],
    },
    {
      title: "5. Alérgenos y Restricciones Alimentarias",
      paragraphs: [
        "En nuestra cocina preparamos simultáneamente carnes, pescados, mariscos, lácteos, frutos secos y cereales con gluten.",
        "Si tienes alergias alimentarias, infórmalo antes de confirmar tu pedido por WhatsApp.",
      ],
    },
  ];

  return (
    <LegalPageLayout
      badgeText="CONDICIONES DEL SERVICIO"
      title="Términos y"
      highlightedWord="Condiciones"
      subtitle="Reglas claras sobre la consulta de nuestra carta, precios en COP, disponibilidad diaria, vigencia de promociones y precauciones sobre alérgenos."
      sections={sections}
    />
  );
}

export function ReembolsosContent() {
  const info = useLegalBusinessInfo();
  const phoneClause = info.phone1 ? ` o línea telefónica ${info.phone1}` : "";
  const supportNote = info.legalEmail
    ? `Si requieres seguimiento formal adicional, también puedes escribirnos a ${info.legalEmail} o visitarnos en ${info.address}, ${info.city}.`
    : `Las solicitudes o reclamos se atienden de forma directa a través de nuestro canal oficial de WhatsApp (+${info.whatsappDigits}) o en nuestro punto físico en ${info.address}, ${info.city}.`;

  const sections: LegalSection[] = [
    {
      title: "1. Naturaleza Perecedera y Ley 1480 de 2012",
      paragraphs: [
        `De conformidad con el Estatuto del Consumidor en Colombia (Ley 1480 de 2012, artículo 47 sobre excepciones al derecho de retracto), los alimentos preparados al instante y productos perecederos elaborados bajo pedido por ${info.businessName} no son susceptibles de devolución o retracto una vez ha iniciado su preparación.`,
      ],
    },
    {
      title: "2. Cancelación Oportuna de Pedidos",
      paragraphs: [
        `Si deseas cancelar o modificar un pedido confirmado, debes comunicarte de inmediato por nuestro canal oficial de WhatsApp (+${info.whatsappDigits})${phoneClause} antes de que la orden ingrese a preparación en cocina.`,
        "Una vez iniciada la cocción en parrilla o preparación de mariscos y pescados, no será posible anular la orden sin asumir el costo de los alimentos preparados.",
      ],
    },
    {
      title: "3. Errores en el Pedido o Inconvenientes de Calidad en la Entrega",
      paragraphs: [
        `Tu satisfacción es prioridad en ${info.businessName}. Si al recibir tu pedido detectas un error en los platos enviados, una preparación distinta a la confirmada o un problema evidente de calidad en la entrega:`,
      ],
      bullets: [
        `Repórtalo de inmediato a nuestro WhatsApp oficial (+${info.whatsappDigits}) indicando tu nombre y, de ser posible, enviando una fotografía del pedido tal como fue recibido.`,
        "Nuestro equipo verificará lo sucedido y coordinará prioritariamente la reposición del plato sin costo adicional o el reembolso del valor correspondiente al ítem afectado, según el caso y medio de pago utilizado.",
      ],
    },
    {
      title: "4. Plazos para Reembolsos Aprobados y Canales de Reclamo",
      paragraphs: [
        "Cuando proceda un reembolso en efectivo o transferencia bancaria directa, se gestionará de forma prioritaria en el menor tiempo posible dentro de los plazos establecidos por las entidades bancarias o canales de pago en Colombia.",
        supportNote,
      ],
    },
  ];

  return (
    <LegalPageLayout
      badgeText="LEY 1480 DE 2012 — ESTATUTO DEL CONSUMIDOR"
      title="Cancelaciones y"
      highlightedWord="Reembolsos"
      subtitle="Lineamientos claros para cancelaciones previas a cocina y atención inmediata por errores o novedades de calidad en tus entregas."
      sections={sections}
    />
  );
}

export function CookiesContent() {
  const info = useLegalBusinessInfo();
  const contactText = info.legalEmail
    ? `Si tienes dudas sobre el uso de cookies o almacenamiento local en ${info.businessName}, puedes escribirnos a ${info.legalEmail}, a nuestro WhatsApp oficial (+${info.whatsappDigits}) o visitarnos en ${info.address}, ${info.city}.`
    : `Si tienes dudas sobre el uso de cookies o almacenamiento local en ${info.businessName}, te atendemos a través de nuestro canal oficial de WhatsApp (+${info.whatsappDigits}) o en nuestro punto físico en ${info.address}, ${info.city}.`;

  const sections: LegalSection[] = [
    {
      title: "1. ¿Qué son las cookies y el almacenamiento local?",
      paragraphs: [
        "Las cookies y el almacenamiento local del navegador (localStorage) son pequeños archivos o registros guardados en tu dispositivo para recordar tus elecciones y permitir que las funciones básicas del sitio funcionen correctamente.",
      ],
    },
    {
      title: "2. Almacenamiento Técnico y Esencial (Siempre Activo)",
      paragraphs: [
        "Utilizamos almacenamiento técnico estrictamente necesario para operar la tienda y no requiere consentimiento adicional porque sin él la página no podría cumplir la función solicitada:",
      ],
      bullets: [
        "Carrito de pedidos (localStorage): guarda temporalmente los platos, cantidades y preparaciones que agregas mientras navegas antes de enviar tu pedido por WhatsApp.",
        "Preferencia de cookies (localStorage): recuerda si elegiste «Aceptar» o «Solo esenciales» para no volver a mostrarte el aviso en futuras visitas.",
        "Sesión de administrador (Supabase Auth): en el panel privado /admin mantiene la sesión autenticada del administrador autorizado.",
      ],
    },
    {
      title: "3. Cookies de Terceros y Analítica Opcional",
      paragraphs: [
        "Algunas integraciones externas y métricas opcionales pueden utilizar cookies propias:",
      ],
      bullets: [
        "Google Maps: la sección «Encuéntranos en Pasto» incrusta un mapa interactivo de Google que puede emplear cookies técnicas de ubicación y mapa conforme a las políticas de Google.",
        "Analítica web opcional (Vercel Analytics): únicamente se carga y activa si pulsas «Aceptar» en el banner de cookies. Si eliges «Solo esenciales», la analítica permanece desactivada.",
      ],
    },
    {
      title: "4. Cómo Administrar o Eliminar Cookies",
      paragraphs: [
        "Puedes cambiar tu preferencia aquí mismo en cualquier momento o configurar tu navegador web (Chrome, Safari, Firefox, Edge) para bloquear o eliminar las cookies y datos almacenados en tu dispositivo.",
        contactText,
      ],
    },
  ];

  return (
    <LegalPageLayout
      badgeText="TRANSPARENCIA DIGITAL"
      title="Política de"
      highlightedWord="Cookies"
      subtitle="Conoce qué datos técnicos almacenamos localmente para que tu carrito funcione y cómo puedes autorizar o rechazar la analítica opcional."
      sections={sections}
    >
      <CookiePreferenceControl />
    </LegalPageLayout>
  );
}
