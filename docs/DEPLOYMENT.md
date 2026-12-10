# PDH Project Intelligence — Instalación, Despliegue en Cloudflare y Escalabilidad

## 1. Requisitos previos
- Node.js 22+
- Cuenta en Cloudflare con acceso a **Workers & Pages**, **D1** y **R2** (opcional para archivo de evidencia fotográfica de alta resolución).
- Wrangler CLI (`npx wrangler --version`).

## 2. Variables de entorno
Documentadas en `.env.example`:
- `GEMINI_API_KEY`: Opcional si en futuras fases se habilita asistencia de análisis documental en servidor.
- `APP_URL`: URL pública del despliegue.

## 3. Instalación local
```bash
npm install
npm run dev
```
El servidor local se ejecuta en `http://localhost:3000` (Express + Vite middlewares + almacenamiento persistente en `data/pdh-store.json`).

## 4. Verificación de calidad antes de desplegar
```bash
npm run lint
npm run build
npx tsx --test tests/pdh.test.ts
```

## 5. Despliegue reproducible en Cloudflare (Pages + Workers + D1)

### Paso A: Crear base de datos D1 y aplicar migraciones
```bash
npx wrangler d1 create pdh_intelligence_db
# Copiar el database_id generado en wrangler.jsonc
npx wrangler d1 migrations apply pdh_intelligence_db --remote
```

### Paso B: Crear bucket R2 para evidencias (opcional)
```bash
npx wrangler r2 bucket create pdh-bordado-evidence
```

### Paso C: Compilar frontend y desplegar Worker + Assets
```bash
npm run build
npx wrangler deploy
```

### Paso D: Despliegue alternativo exclusivo en Cloudflare Pages
1. Conectar el repositorio Git en **Cloudflare Dashboard → Workers & Pages → Create**.
2. Build command: `npm run build`
3. Build output directory: `dist`

## 6. Dominios personalizados
En **Cloudflare Dashboard → Workers & Pages → Custom Domains**, vincular el subdominio institucional (ej. `inteligencia.patrimoniozapoteco.org`) con TLS automático (Strict).

## 7. Mantenimiento y Escalabilidad
- **Paginación y consultas D1**: Los índices `idx_designs_community`, `idx_alerts_verification` e `idx_audit_timestamp` soportan crecimiento superior a 10,000 diseños y alertas.
- **Procesamiento asíncrono**: Para lotes masivos de imágenes (>1,000 registros) o rastreo continuo en `IA-WATCH`, habilitar **Cloudflare Queues** para desacoplar la ingesta de imágenes y verificación de hash temporal.
- **Respaldos**: Ejecutar exportación periódica con `wrangler d1 export pdh_intelligence_db --remote --output=backup.sql` y descargar respaldos JSON desde el módulo **14. System Administration**.
