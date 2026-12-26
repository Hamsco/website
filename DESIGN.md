# DESIGN.md — Hamsco Store México (`hamsco.mx`)

Este documento define las reglas oficiales de diseño, tokens visuales y lineamientos de interfaz para **HAMSCO® (Hamsco Store México)**, alineados con el *Manual de Identidad* y orientados a una experiencia web rápida, confiable y enfocada en conversión para mayoreo, menudeo y clientes institucionales.

---

## 1. Principios de Marca y UX

* **Personalidad:** *Friendly Industrial Retail* — combina la cercanía y energía del isotipo (hámster con carrito) con la solidez comercial y claridad que exige la venta de pallets, saldos y liquidaciones.
* **Pilares comunicacionales:** Calidad, buen precio, entrega puntual y atención posventa.
* **Prioridad de usabilidad:** Los lineamientos gráficos deben seguirse al pie de la letra, salvo cuando se vea comprometida la legibilidad o la usabilidad centrada en las personas.
* **Transparencia operativa:** La interfaz debe destacar siempre el origen del lote (Costco, Amazon, Walmart), fotos reales, condiciones de compra y cotización directa por WhatsApp.

---

## 2. Sistema de Color (Tokens Oficiales)

### 2.1 Paleta Corporativa
| Token CSS | Nombre / Rol UI | HEX | RGB | Pantone / CMYK |
| :--- | :--- | :--- | :--- | :--- |
| `--hamsco-amber` | **Ámbar corporativo** (Acento primario, etiquetas de lote, focos) | `#FBA904` | `251, 169, 4` *(en manual impreso: R:25)* | `130 C` (`C:0 M:30 Y:100 K:0`) |
| `--hamsco-amber-soft` | **Amarillo suave** (Superficie secundaria, banners de apoyo, *badges*) | `#FCD478` | `252, 212, 120` | `2005 C` (`C:1 M:212 Y:63 K:0`) |
| `--hamsco-amber-deep` | **Terracota / Ámbar oscuro** (Bordes activos, *hover* cálido, avisos) | `#B45404` | `180, 84, 4` | `2020 C` (`C:22 M:75 Y:100 K:12`) |
| `--hamsco-blue-slate` | **Azul acero** (Soporte, enlaces, indicadores de logística/envío) | `#587CB4` | `88, 124, 180` | `4150 C` (`C:70 M:48 Y:6 K:0`) |
| `--hamsco-sand` | **Arena / Rubor neutro** (Separadores, bordes suaves, fondos de tarjeta) | `#D9C2BC` | `215, 196, 183` | `4755 C` (`C:14 M:25 Y:21 K:0`) |

### 2.2 Superficies y Contraste
* **Fondo base de lectura:** `#FFFFFF` (blanco puro) y `#FFFDF9` (blanco cálido) para secciones editoriales, FAQs y fichas.
* **Texto principal (Ink):** `#3E3A36` / `#2E2B28` (gris carbón del wordmark, mayor contraste y calidez que `#000000`).
* **Texto secundario:** `#5F5A54` para metadatos, micro-copy y pies de foto.
* **Bloques oscuros / Negativo:** Degradado azul marino corporativo (`#005A8D` → `#162044`) reservado únicamente para banners de cierre o cabeceras donde aplique el logotipo en versión negativa (blanco).
* **Acción WhatsApp (Conversión):** Puede usar el contraste de marca (`--hamsco-blue-slate` / `--hamsco-amber-deep`) o `#25D366` / `#128C7E` exclusivamente en el botón flotante o CTA directo de mensajería para reconocimiento inmediato.

---

## 3. Tipografía y Jerarquía

* **Titulares y énfasis (`--font-display`):** `Gotham Black`
  * Fallback web: `"Gotham Black", "Montserrat", "Inter", system-ui, sans-serif`
  * Uso: `H1`, `H2`, `H3`, botones principales, cifras destacadas y etiquetas cortas.
* **Cuerpo y lectura (`--font-body`):** `Gotham Book`
  * Fallback web: `"Gotham Book", "Inter", "DM Sans", system-ui, sans-serif`
  * Uso: Párrafos, listas, FAQs, formularios y páginas legales.
* **Números y métricas:** Activar `font-variant-numeric: tabular-nums;` en rangos de precio, cantidades de piezas, códigos postales y pasos numerados.

### Escala Sugerida (Responsive)
| Elemento | Desktop | Mobile | Peso / Interlineado |
| :--- | :--- | :--- | :--- |
| `H1` (solo 1 por página) | `44px – 52px` | `30px – 34px` | Black / `1.1` |
| `H2` | `32px – 36px` | `24px – 28px` | Black / `1.2` |
| `H3` | `20px – 22px` | `18px – 20px` | Black / `1.3` |
| Body | `16px – 17px` | `15px – 16px` | Book / `1.6` |
| Micro-copy / Badges | `12px – 13px` | `12px` | Black/Book / `1.4` |

---

## 4. Reglas del Logotipo, Isotipo y Zona Segura

* **Retícula y proporción:** El imagotipo horizontal responde a una retícula de `22x` (ancho) × `6.5x` (alto). Mantener siempre `aspect-ratio: 22 / 6.5` o `height: auto`.
* **Zona segura (`M`):** Dejar un margen libre alrededor del logotipo equivalente como mínimo a la altura de la letra **"M"** del wordmark `HAMSCO`. Ningún botón, icono, contador o borde de tarjeta debe invadir esta área.
* **Tamaño mínimo permitido:**
  * Digital: No menor a `72px` de altura/escala de referencia especificada en el manual (en barras de navegación móviles, garantizar legibilidad nítida usando SVG).
  * Impreso / descargables: Mínimo `3.6 cm` de ancho × `1 cm` de alto.
* **Variantes aprobadas:**
  1. **Original a color:** Uso principal sobre fondos blancos o claros.
  2. **Sobre color secundario:** Permitida sobre `--hamsco-amber-soft` (`#FCD478`).
  3. **Negativo (blanco):** Exclusiva para el degradado azul oscuro corporativo o fondos oscuros sólidos.
  4. **Escala de grises:** Solo para impresos monocromáticos o sellos de agua discretos.
* **Usos estrictamente prohibidos:**
  * No alargar, deformar, contraer, rotar ni inclinar el logotipo o isotipo.
  * No modificar los colores corporativos ni cambiar la tipografía del wordmark `HAMSCO`.
  * No reordenar las posiciones entre el isotipo y el texto fuera de las variantes horizontal/vertical aprobadas.
  * No colocar el logotipo sobre fotografías de alto ruido visual, saturación extrema o bajo contraste sin un velo sólido.

---

## 5. Layout, Espaciado y Retícula Web

* **Contenedor máximo:** `1200px` (`max-width: 75rem`) centrado con `padding-inline: 1rem` (móvil) y `2rem` (desktop).
* **Ritmo vertical de secciones:**
  * Desktop: `padding-block: 4.5rem – 6rem`.
  * Mobile: `padding-block: 3rem – 3.5rem`.
* **Radios de borde:**
  * Tarjetas y contenedores de foto: `12px – 16px`.
  * Botones y campos de formulario: `8px – 10px`.
  * Píldoras / *Badges* de categoría: `9999px`.
* **Sombras:** Sutiles y cálidas (ej. `0 4px 20px rgba(62, 58, 54, 0.06)`), evitando sombras negras pesadas o efectos *glassmorphism*.

---

## 6. Componentes Base

### 6.1 Botones (CTA)
* **Primario (Conversión / WhatsApp):** Texto en `Gotham Black`, alto contraste, padding `14px 24px`, con mensaje prellenado contextual según la sección (categoría, presupuesto o código postal).
* **Secundario:** Fondo `--hamsco-amber` (`#FBA904`) con texto carbón (`#2E2B28`), o contorno `2px solid --hamsco-amber-deep`.
* **Terciario / Enlace:** Texto en `--hamsco-blue-slate` (`#587CB4`) con flecha `→` y subrayado en *hover*.

### 6.2 Tarjetas de Servicios y Lotes
* Fondo `#FFFFFF`, borde `1px solid --hamsco-sand` (`#D9C2BC`), `border-radius: 14px`.
* Altura uniforme en cuadrículas (`display: flex; flex-direction: column;`) alineando el enlace/CTA al borde inferior.
* Incluir etiqueta superior discreta en `--hamsco-amber-soft` para tipo de lote o categoría.

### 6.3 Fotografía y Prueba Social
* Priorizar fotos reales de tarimas emplayadas, almacén, piso de venta y *unboxings*.
* Todas las imágenes deben incluir `alt` descriptivo optimizado para SEO (ej. `alt="Pallet de liquidación de hogar y cocina en Hamsco Store México"`).
* En videos o fotos con texto superpuesto, aplicar un degradado oscuro (`rgba(46, 43, 40, 0.72)` → transparente) para garantizar contraste WCAG AA.

### 6.4 Formularios y Acordeón FAQ
* **Inputs:** Borde `1px solid #D9C2BC`, foco visible `outline: 2px solid --hamsco-blue-slate`.
* **Privacidad:** Casilla de aceptación de *Política de Privacidad* siempre desmarcada por defecto.
* **FAQ:** Acordeón limpio con bordes inferiores `#D9C2BC`; primera pregunta abierta por defecto en desktop para facilitar escaneo rápido y compatible con marcado `FAQPage` (JSON-LD).

---

## 7. Referencia de Tokens CSS (`:root`)

```css
:root {
  /* Colores corporativos */
  --hamsco-amber: #FBA904;
  --hamsco-amber-soft: #FCD478;
  --hamsco-amber-deep: #B45404;
  --hamsco-blue-slate: #587CB4;
  --hamsco-sand: #D9C2BC;

  /* Superficies y texto */
  --hamsco-surface: #FFFFFF;
  --hamsco-surface-warm: #FFFDF9;
  --hamsco-ink: #3E3A36;
  --hamsco-ink-strong: #2E2B28;
  --hamsco-ink-muted: #5F5A54;
  --hamsco-navy-grad: linear-gradient(135deg, #005A8D 0%, #162044 100%);

  /* Tipografía */
  --font-display: "Gotham Black", "Montserrat", "Inter", system-ui, sans-serif;
  --font-body: "Gotham Book", "Inter", "DM Sans", system-ui, sans-serif;

  /* Layout y radios */
  --container-max: 75rem;
  --radius-sm: 0.5rem;
  --radius-md: 0.875rem;
  --radius-pill: 9999px;
  --shadow-soft: 0 4px 20px rgba(62, 58, 54, 0.06);

  /* Reglas de logo */
  --logo-min-h: 72px;
  --logo-ratio: 22 / 6.5;
}
```