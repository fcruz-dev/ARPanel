# Conectar el panel AR con Instagram (gratis)

El panel muestra foto, nombre y los 6 posts con más likes de la cuenta que escribas en la app.
Usa la API oficial de Instagram (Business Discovery) y un Cloudflare Worker gratuito que guarda tu token.

**Límite de Instagram:** solo se pueden consultar cuentas **Business o Creador** (las personales no salen).

## 1. Tu cuenta de Instagram (una vez)
1. En la app de Instagram: Configuración → Tipo de cuenta → cambia a **Profesional** (Creador o Empresa).
2. Vincúlala a una **Página de Facebook** (Centro de cuentas → o desde la Página: Configuración → Cuentas vinculadas).

## 2. App de Meta (gratis)
1. Entra a https://developers.facebook.com/apps → **Crear app** → tipo **Empresa / Business**.
2. Agrega el producto **Instagram** → "API setup with Facebook login".
3. Abre el **Graph API Explorer** (Herramientas), elige tu app y marca los permisos:
   `instagram_basic`, `pages_show_list`, `pages_read_engagement`, `business_management` → **Generate Access Token**.
4. En el **Access Token Debugger** pega ese token y pulsa **Extend Access Token** (token largo).
5. En el Explorer, con el token largo, consulta `me/accounts`: copia el `access_token` de tu Página (este no vence) y su `id`.
6. Consulta `ID_DE_LA_PAGINA?fields=instagram_business_account`: el número que sale es tu **IG_ID**.

## 3. Cloudflare Worker (gratis, 100.000 consultas al día)
1. Crea cuenta en https://dash.cloudflare.com → **Workers & Pages** → **Create** → **Worker** → Deploy.
2. **Edit code**: borra todo, pega el contenido de `worker.js` y pulsa **Deploy**.
3. En el Worker: **Settings → Variables and Secrets**:
   - `IG_ID` (Text) = el número del paso 2.6
   - `TOKEN` (Secret) = el token de la Página del paso 2.5
4. Prueba en el navegador: `https://TU-WORKER.workers.dev/?u=akuario__` debe mostrar un JSON.

## 4. Conectar el sitio
En `index.html` cambia la línea `const API='';` por `const API='https://TU-WORKER.workers.dev/';`
y haz commit + push. Listo: escribe cualquier usuario arriba en la app y el panel cambia.
También puedes abrir directo `https://fcruz-dev.github.io/ARPanel/?u=usuario`.
