# Arqueterra · by Altaterra Bienes Raíces

Plataforma inmobiliaria profesional **SEO-first** y **100% autogestionable desde el celular**, desarrollada con **Next.js (App Router) + React + Tailwind CSS + Node.js API (AJAX/REST)**.

> **Identidad de marca:**
> - **Marca:** Arqueterra · Bienes Raíces
> - **Slogan:** *Desarrollamos el futuro, potenciamos valor.*
> - **Verticales:** Residencial · Campos y chacras · Industrial · Logística
> - **Valores:** Innovación · Sustentabilidad · Conectividad
> - **Zonas foco:** Quilmes, Santa Teresita (Partido de La Costa) y Provincia de Buenos Aires
> - **Paleta oficial:** Verde Altaterra (`#1E4D3F` / `#0B3330`), Cobre (`#B8733A` / `#D09A62`), Arena (`#EFE6D6`), Grafito (`#2F3336`), Blanco cálido (`#FFFCF6`)

---

## 1. Objetivos clave del proyecto

1. **Posicionamiento #1 en Google (SEO Técnico + SEO Local):**
   - Renderizado del lado del servidor (**SSR**) en Next.js para que Google indexe cada propiedad al instante.
   - URLs semánticas por propiedad (`/propiedades/casa-y-2-deptos-en-block-calle-34-619-santa-teresita`).
   - Metadatos dinámicos (`generateMetadata`), OpenGraph para WhatsApp/Instagram/Facebook, `sitemap.xml` automático y `robots.txt`.
   - Datos estructurados **JSON-LD** (`RealEstateAgent` y `RealEstateListing`) para resultados enriquecidos en Google.
   - Velocidad y Core Web Vitals optimizados (Tailwind CSS v4, lazy loading en galería, cero dependencias pesadas).
2. **Panel Admin Autogestionable Mobile-First (subventanas paso a paso):**
   - Pensado 100% para que el dueño cargue propiedades, fotos y reservas **desde el celular sin perderse**.
   - Formulario dividido en **7 subventanas cortas** con barra de progreso, botones grandes tocables con el pulgar y barra inferior fija (`Anterior` / `Siguiente` / `Guardar`).
   - Basado directamente en la **Planilla de Tasación Inmobiliaria de Altaterra** (`public/assets/planilla-altaterra.png`).
   - Datos internos de propietario y tasación guardados en privado (nunca visibles en la web pública).
   - Comunicación **AJAX** (`fetch` JSON y `multipart/form-data` para subida directa de fotos desde la galería/cámara del teléfono).

---

## 2. Stack Tecnológico

- **Frontend:** Next.js 15 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · Lucide Icons
- **Backend / API (AJAX):** Node.js Route Handlers (`src/app/api/*`)
- **Persistencia inicial:** Archivo JSON estructurado en servidor (`data/db.json`) con capa de repositorio en `src/lib/db.ts` lista para migrar a PostgreSQL / MySQL / Prisma o Supabase sin tocar el frontend.
- **Carga de imágenes:** Endpoint `/api/upload` con guardado en `public/uploads/` (listo para conectar a Cloudinary / S3 en producción).

---

## 3. Estructura del Proyecto

```text
Arqueterra/
├── data/
│   └── db.json                        # Base de datos inicial generada automáticamente desde seed.ts
├── public/
│   ├── assets/
│   │   └── planilla-altaterra.png     # Referencia visual de marca y planilla del cliente
│   └── uploads/                       # Fotos subidas desde el panel Admin móvil
├── src/
│   ├── app/
│   │   ├── layout.tsx                 # Layout global, SEO base, JSON-LD RealEstateAgent
│   │   ├── globals.css                # Tailwind v4 + tokens de marca Arqueterra/Altaterra
│   │   ├── page.tsx                   # Home SSR con catálogo filtrable y CTA WhatsApp
│   │   ├── sitemap.ts                 # Sitemap XML dinámico para Google Search Console
│   │   ├── robots.ts                  # Reglas de indexación (bloquea /admin y /api)
│   │   ├── propiedades/[slug]/
│   │   │   └── page.tsx               # Ficha SSR con generateMetadata + JSON-LD + calendario
│   │   ├── admin/
│   │   │   └── page.tsx               # Panel autogestionable (login PIN, listado, configuración)
│   │   └── api/                       # Endpoints REST / AJAX (Node.js)
│   │       ├── auth/route.ts          # POST verificación de PIN
│   │       ├── settings/route.ts      # GET / PUT WhatsApp, email y PIN
│   │       ├── upload/route.ts        # POST subida de fotos desde celular
│   │       └── properties/
│   │           ├── route.ts           # GET listado / POST crear propiedad
│   │           └── [id]/
│   │               ├── route.ts       # GET / PUT / DELETE propiedad
│   │               └── availability/route.ts # PATCH marcar/liberar fecha al instante
│   ├── components/
│   │   ├── PropertyCatalog.tsx        # Filtros por categoría y operación + grilla de cards
│   │   ├── PropertyGallery.tsx        # Galería con contador y miniaturas con scroll horizontal
│   │   ├── AvailabilityCalendar.tsx   # Calendario interactivo + cálculo de noches + WhatsApp
│   │   └── admin/
│   │       └── PropertyWizard.tsx     # Asistente mobile-first de 7 pasos (subventanas)
│   ├── lib/
│   │   ├── db.ts                      # Repositorio de datos (Node fs)
│   │   ├── seed.ts                    # Propiedades iniciales + disponibilidad del cuaderno
│   │   ├── api-client.ts              # Cliente AJAX centralizado
│   │   └── format.ts                  # Moneda, fechas, noches y links WhatsApp
│   └── types/
│       └── property.ts                # Tipos TypeScript (inmueble, servicios, legal, tasación)
├── next.config.mjs
├── postcss.config.mjs
├── package.json
└── README.md
```

---

## 4. Flujo del Panel Admin Mobile-First (7 Subventanas)

Acceso: `/admin` · PIN por defecto: **`1234`** (editable desde la pestaña *Configuración*).

Al crear o editar una propiedad, el dueño recorre 7 pantallas cortas y claras:

1. **Básicos:** Título, categoría, tipo de inmueble, operación (`Venta`, `Alquiler temporario` o `Alquiler y venta`), etiqueta *Oportunidad inversor* y visibilidad pública.
2. **Precios:** Precio y moneda de venta (`USD`/`ARS`), precio y unidad de alquiler (`día`, `semana`, `quincena`, `mes`) y capacidad de huéspedes.
3. **Ubicación y medidas:** Dirección, localidad, provincia, m² totales y cubiertos, ambientes, dormitorios, baños, cocheras, estado general y orientación.
4. **Servicios y comodidades:** Botones grandes Sí/No (Agua, Gas, Electricidad, Cloacas, Internet, Pavimento, Alumbrado público), chips rápidos de comodidades y descripción pública.
5. **Legal y Tasación (Planilla Altaterra — Interno):** Escritura, plano aprobado, reglamento, apto crédito, hipoteca, embargos, sucesión + datos del propietario y valores de tasación (*privados, no se muestran en la web pública*).
6. **Fotos y videos:** Subida directa desde el celular vía AJAX (`/api/upload`), pegado de URLs y links de YouTube/MP4.
7. **Calendario de reservas:** Tocar cada día alterna entre **Disponible** y **Reservado**.

---

## 5. Propiedades y Disponibilidad Precargadas (del material del cliente)

### 1) Casa + 2 Deptos en block · Calle 34 N° 619 (Santa Teresita)
- **Operación:** Alquiler y venta
- **Precio de venta Arqueterra:** **USD 60.000**
- **Alquiler:** A consultar (calendario activo)
- **Datos:** 110 m² totales / 93 m² cubiertos · Casa PB (2 dorm., cocina comedor, baño, patio c/ parrilla, lavadero, espacio vehicular) + 2 deptos de 2 amb. (PB y 1° piso) + terraza + guardado ~8 m² · Gas natural, cloacas, apto crédito · 24 fotos cargadas.
- **Disponibilidad transcripta (temporada 2026/2027):**
  - Libre del **6 de diciembre al 8 de enero**
  - Libre del **21 al 30 de enero**
  - Libre desde el **6 de febrero (10 hs) y todo febrero**

### 2) Calle 8 N° 565 (Santa Teresita)
- **Operación:** Alquiler temporario
- **Precio:** **$ 80.000 / día**
- **Disponibilidad transcripta (temporada 2026/2027):**
  - Libre del **9 al 27 de diciembre**
  - Libre del **4 al 8 de enero**
  - Libre del **17 al 30 de enero**
  - Libre desde el **6 de febrero (10 hs) y todo febrero**

---

## 6. Cómo ejecutar el proyecto en local

En PowerShell (Windows):

```powershell
# Instalar dependencias
npm.cmd install

# Levantar entorno de desarrollo (http://localhost:3000)
npm.cmd run dev

# Compilar para producción
npm.cmd run build
npm.cmd run start
```

> **Variable de entorno recomendada en producción (`.env.local`):**
> `NEXT_PUBLIC_SITE_URL=https://tudominio.com.ar`

---

## 7. Roadmap de Próximos Pasos

- [ ] Cargar el número de WhatsApp real del cliente en `/admin` → *Configuración* y definir PIN definitivo.
- [ ] Subir fotos propias de **Calle 8 N° 565** y completar sus m²/comodidades desde `/admin`.
- [ ] Agregar logo oficial SVG/PNG de **Arqueterra / Altaterra** en el header y favicon.
- [ ] Conectar base de datos administrada (PostgreSQL / Supabase) + almacenamiento de imágenes (Cloudinary / S3) para deploy en Vercel o VPS Node.
- [ ] Dar de alta el dominio en **Google Search Console** y enviar `/sitemap.xml` + crear ficha en **Google Business Profile** (clave para SEO #1 local).
- [ ] Sumar páginas de aterrizaje SEO por zona y vertical (ej. `/santa-teresita`, `/quilmes`, `/industrial-y-logistica`) y módulo de exportación a PDF de la Planilla de Tasación.
