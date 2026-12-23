import type { Metadata } from "next";
import Link from "next/link";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import Breadcrumbs from "@/components/Breadcrumbs";
import ClientEffects from "@/components/ClientEffects";
import { SITE_NAME, SITE_URL } from "@/lib/site";

const PAGE_CANONICAL = `${SITE_URL}/carlos-eden-lingan-borja/`;

export const metadata: Metadata = {
  title: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ReptilHabitat.net",
  description:
    "Página oficial de titularidad legal, dirección editorial y credenciales empresariales de Carlos Eden Lingan Borja (Charlie Lingan), propietario de ReptilHabitat.net.",
  alternates: { canonical: PAGE_CANONICAL },
  openGraph: {
    type: "profile",
    locale: "es_ES",
    url: PAGE_CANONICAL,
    title: "Carlos Eden Lingan Borja (Charlie Lingan) — Titular de ReptilHabitat.net",
    description:
      "Conoce al fundador y responsable editorial de ReptilHabitat.net, guía técnica en español de terrarios, lámparas UVB T5, termostatos y sustratos para reptiles.",
  },
};

export default function CarlosEdenLinganBorjaPage() {
  const schema = {
    "@context": "https://schema.org",
    "@type": "ProfilePage",
    "@id": `${PAGE_CANONICAL}#profilepage`,
    url: PAGE_CANONICAL,
    name: "Carlos Eden Lingan Borja (Charlie Lingan) — Propietario de ReptilHabitat.net",
    inLanguage: "es",
    isPartOf: {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      name: SITE_NAME,
      url: `${SITE_URL}/`,
    },
    mainEntity: {
      "@type": "Person",
      "@id": `${SITE_URL}/#author`,
      name: "Carlos Eden Lingan Borja",
      alternateName: "Charlie Lingan",
      email: "info@charlielingan.com",
      url: "https://charlielingan.com",
      sameAs: ["https://charlielingan.com"],
      jobTitle: "Fundador, Propietario Legal y Director Editorial",
      description:
        "Emprendedor digital y constructor de marcas como You Minox, Venzzio y Proflimsa; fundador y propietario legal de ReptilHabitat.net.",
    },
  };

  return (
    <>
      <Header variant="dark" />
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
      />

      <main>
        {/* Variant 1 Hero Band: Bio-Herpetological Editorial Header */}
        <section className="hero pt-28 pb-16">
          <div className="hero-aurora" aria-hidden="true" />
          <div className="hero-grid" aria-hidden="true" />
          <div className="wrap max-w-4xl">
            <div className="text-white/75 [&_a]:text-white/80 [&_a:hover]:text-[#bef264]">
              <Breadcrumbs
                items={[{ name: "Carlos Eden Lingan Borja", href: "/carlos-eden-lingan-borja/" }]}
              />
            </div>

            <span className="mt-6 inline-flex items-center gap-2 rounded-full border border-[#84cc16]/40 bg-[#84cc16]/15 px-3.5 py-1.5 font-display text-xs font-bold uppercase tracking-widest text-[#bef264]">
              Titularidad Legal &amp; Dirección Editorial Oficial
            </span>

            <h1 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-5xl">
              CARLOS EDEN LINGAN BORJA
            </h1>

            <p className="mt-5 max-w-3xl text-base leading-relaxed text-white/85 sm:text-lg">
              El portal <strong>{SITE_NAME}.net</strong> es propiedad legal y está dirigido
              editorialmente por{" "}
              <strong className="text-[#bef264]">
                CARLOS EDEN LINGAN BORJA, más conocido como Charlie Lingan
              </strong>
              . Cada ficha de parámetros climáticos, guía de tubos UVB T5 y comparativa de
              termostatos publicada aquí cuenta con responsabilidad directa, transparente y
              verificable.
            </p>

            <div className="mt-8 grid gap-3 sm:grid-cols-4">
              <div className="glass px-4 py-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                  Propietario Legal
                </p>
                <p className="mt-1 text-xs font-semibold text-white">Carlos Eden Lingan Borja</p>
              </div>
              <div className="glass px-4 py-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                  Nombre Público
                </p>
                <p className="mt-1 text-xs font-semibold text-white">Charlie Lingan</p>
              </div>
              <div className="glass px-4 py-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                  Dominio Oficial
                </p>
                <p className="mt-1 text-xs font-semibold text-white">reptilhabitat.net</p>
              </div>
              <div className="glass px-4 py-3.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#bef264]">
                  Correo Directo
                </p>
                <p className="mt-1 text-xs font-semibold text-white">
                  <a
                    href="mailto:info@charlielingan.com"
                    className="underline decoration-[#84cc16]/70 underline-offset-2 hover:text-[#bef264]"
                  >
                    info@charlielingan.com
                  </a>
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Variant 1 Vertical Editorial Flow */}
        <div className="wrap max-w-4xl space-y-10 py-14">
          {/* 1. Niche Purpose */}
          <section className="card card-static p-7 sm:p-10">
            <span className="eyebrow">Misión en Terrariofilia Técnica</span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
              Por qué existe ReptilHabitat.net para diseñar terrarios seguros y parámetros reales
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#355046] sm:text-base">
              Montar un hábitat adecuado para un gecko leopardo, un dragón barbudo, un camaleón o
              una serpiente exige mucho más que comprar un recinto de cristal. Un error frecuente al
              elegir una bombilla UVB compacta sin alcance real, prescindir de un termostato
              dimming o instalar un sustrato polvoriento provoca enfermedades metabólicas óseas,
              quemaduras térmicas y gastos duplicados en equipamiento que acaba reemplazándose a los
              pocos meses.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#355046] sm:text-base">
              <strong>ReptilHabitat.net</strong> nació precisamente para ofrecer guías técnicas en
              español basadas en mediciones concretas: tubos lineales UVB T5 alineados con las Zonas
              de Ferguson, gradientes térmicos calibrados en grados Celsius, control de humedad
              relativa, ventilación cruzada y sustratos bioactivos seguros. Nuestro objetivo es
              ayudar a cuidadores principiantes y avanzados a tomar decisiones informadas, proteger
              el bienestar de sus reptiles y optimizar su presupuesto desde el primer montaje.
            </p>
          </section>

          {/* 2. Ownership & Compliance */}
          <section className="rounded-3xl border border-[var(--line)] bg-[#eef7f1] p-7 sm:p-10">
            <span className="eyebrow">Responsabilidad Editorial y Cumplimiento</span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
              Dirección editorial y respaldo legal de ReptilHabitat.net ante Google AdSense y Amazon
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#2d483e] sm:text-base">
              Como fundador, propietario legal y director editorial de{" "}
              <strong>ReptilHabitat.net</strong>,{" "}
              <strong className="text-[#0e241d]">
                CARLOS EDEN LINGAN BORJA (Charlie Lingan)
              </strong>{" "}
              supervisa los estándares de publicación, la exactitud de las tablas comparativas y la
              actualización continua de cada guía técnica de terrariofilia.
            </p>
            <p className="mt-4 text-sm leading-relaxed text-[#2d483e] sm:text-base">
              Esta transparencia editorial responde a nuestro compromiso con las políticas de{" "}
              <strong className="text-[#0e241d]">Google AdSense</strong>, el{" "}
              <strong className="text-[#0e241d]">
                Acuerdo Operativo de Amazon Afiliados
              </strong>{" "}
              y los principios <strong className="text-[#0e241d]">E-E-A-T</strong> de Google
              (Experiencia, Pericia, Autoridad y Confianza). Las vías de financiación del portal
              están claramente declaradas en nuestras páginas legales y nunca alteran el criterio
              técnico con el que evaluamos lámparas, termostatos, higrómetros o terrarios.
            </p>
            <div className="mt-6 flex flex-wrap gap-3 text-xs font-bold">
              <Link
                href="/sobre-nosotros/"
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-[#0f5f2e] hover:border-[#15803d] transition-colors"
              >
                Metodología Editorial
              </Link>
              <Link
                href="/aviso-afiliados-amazon/"
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-[#0f5f2e] hover:border-[#15803d] transition-colors"
              >
                Aviso de Afiliados de Amazon
              </Link>
              <Link
                href="/aviso-legal/"
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-[#0f5f2e] hover:border-[#15803d] transition-colors"
              >
                Aviso Legal
              </Link>
              <Link
                href="/politica-privacidad/"
                className="rounded-full border border-[var(--line)] bg-white px-4 py-2 text-[#0f5f2e] hover:border-[#15803d] transition-colors"
              >
                Política de Privacidad
              </Link>
            </div>
          </section>

          {/* 3. Business Trajectory Card (You Minox, Venzzio, Proflimsa — ZERO external links) */}
          <section className="rounded-3xl border border-[#15803d]/25 bg-gradient-to-br from-white via-[#f4fbe2]/55 to-[#eef7f1] p-7 shadow-xs sm:p-10">
            <span className="eyebrow">Perfil Empresarial del Titular</span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
              Trayectoria empresarial detrás de ReptilHabitat.net: You Minox, Venzzio y Proflimsa
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#355046] sm:text-base">
              Además de dirigir medios digitales de referencia técnica, Charlie Lingan es un
              emprendedor digital y creador de marcas consolidadas que ha desarrollado operaciones
              comerciales y de servicios con alto rigor en calidad de producto, control de
              proveedores y atención al cliente. Entre las referencias que avalan su recorrido
              empresarial destacan:
            </p>

            <div className="mt-6 grid gap-4 md:grid-cols-3">
              <div className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <p className="font-display text-base font-extrabold text-[#0e241d]">You Minox</p>
                <p className="mt-2 text-xs leading-relaxed text-[#4b6359]">
                  Marca propia desarrollada en el ecosistema digital con foco en formulación
                  confiable, logística directa y fidelización transparente del comprador.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <p className="font-display text-base font-extrabold text-[#0e241d]">Venzzio</p>
                <p className="mt-2 text-xs leading-relaxed text-[#4b6359]">
                  Iniciativa comercial consolidada en comercio electrónico orientada a selección de
                  catálogo, diseño funcional y experiencia de compra clara.
                </p>
              </div>
              <div className="rounded-2xl border border-[var(--line)] bg-white p-5">
                <p className="font-display text-base font-extrabold text-[#0e241d]">Proflimsa</p>
                <p className="mt-2 text-xs leading-relaxed text-[#4b6359]">
                  Compañía especializada en saneamiento y limpieza profesional bajo protocolos
                  estrictos de higiene y cumplimiento técnico operativo.
                </p>
              </div>
            </div>
          </section>

          {/* 4. Official Founder Website Reference (SINGLE dofollow external link) */}
          <section className="card card-static p-7 sm:p-10">
            <span className="eyebrow">Sitio Web Personal del Propietario</span>
            <h2 className="mt-3 font-display text-2xl font-extrabold text-[#0e241d] sm:text-3xl">
              Dónde consultar la biografía completa del creador de ReptilHabitat.net
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-[#355046] sm:text-base">
              Quienes deseen conocer en mayor profundidad el portafolio de proyectos editoriales,
              marcas propias y experiencia profesional del fundador de este sitio especializado en
              hábitats para reptiles pueden visitar el sitio personal oficial de{" "}
              <a
                href="https://charlielingan.com"
                target="_blank"
                rel="noopener noreferrer"
                className="font-bold text-[#0f5f2e] underline decoration-[#15803d]/60 underline-offset-4 hover:text-[#15803d] transition-colors"
              >
                Charlie Lingan
              </a>
              , donde se centraliza su trayectoria actualizada como emprendedor digital.
            </p>
          </section>

          {/* 5. Direct Official Contact */}
          <section className="rounded-3xl border border-white/10 bg-[#071611] p-7 text-white sm:p-10">
            <span className="inline-flex rounded-full bg-[#84cc16]/20 px-3.5 py-1 font-display text-xs font-bold uppercase tracking-wider text-[#bef264]">
              Contacto Oficial del Propietario
            </span>
            <h2 className="mt-4 font-display text-2xl font-extrabold text-white sm:text-3xl">
              Canal directo para consultas sobre terrarios, correcciones técnicas y acuerdos en ReptilHabitat.net
            </h2>
            <p className="mt-4 text-sm leading-relaxed text-white/80 sm:text-base">
              Si necesitas reportar un parámetro de especie que deba actualizarse, proponer la
              revisión de una lámpara UVB o termostato, o plantear una consulta comercial o legal
              vinculada con <strong>ReptilHabitat.net</strong>, puedes escribir directamente a
              Carlos Eden Lingan Borja en{" "}
              <a
                href="mailto:info@charlielingan.com"
                className="font-bold text-[#bef264] underline decoration-[#84cc16]/70 underline-offset-4 hover:text-white transition-colors"
              >
                info@charlielingan.com
              </a>
              .
            </p>
            <div className="mt-6">
              <a href="mailto:info@charlielingan.com" className="btn btn-lime text-sm">
                Enviar correo a info@charlielingan.com
              </a>
            </div>
          </section>
        </div>
      </main>

      <Footer />
      <ClientEffects />
    </>
  );
}
