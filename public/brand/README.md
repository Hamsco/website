# Assets de marca HAMSCO®

1. **Logotipos oficiales** (respetar proporción `22:6.5` de `DESIGN.md`):
   - Reemplaza `public/brand/hamsco-logo.svg` (versión original a color) y `public/brand/hamsco-logo-negative.svg` (versión negativa blanca), **o** súbelos directamente en PayloadCMS (`/admin` → Configuración del Sitio).
2. **Fuentes tipográficas oficiales**:
   - Coloca `GothamBlack.woff2` y `GothamBook.woff2` en `public/fonts/` y descomenta las reglas `@font-face` al inicio de `src/app/(frontend)/globals.css`.
   - Mientras no estén presentes, el sitio utiliza el fallback oficial de `DESIGN.md`: `Montserrat` (Black) e `Inter` (Book).
3. **Fotografía real de lotes y almacén**:
   - Sube fotos reales de tarimas emplayadas, almacén, piso de venta y unboxings en `/admin` → Multimedia, siempre con texto `alt` descriptivo para SEO.
