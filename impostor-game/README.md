# El Impostor 🎭

Juego multijugador para grupos — despliega en Vercel en ~10 minutos.

---

## Despliegue en Vercel (gratis)

### Paso 1 — Sube el código a GitHub

1. Ve a **github.com** → inicia sesión (o crea cuenta gratis)
2. Haz clic en **"New repository"**
3. Nómbralo `impostor-game` → clic en **"Create repository"**
4. En la página del repositorio vacío, haz clic en **"uploading an existing file"**
5. Sube **todos** los archivos de esta carpeta manteniendo la estructura:
   ```
   index.html
   package.json
   vite.config.js
   src/
     main.jsx
     App.jsx
     firebase.js
   ```
6. Haz clic en **"Commit changes"**

### Paso 2 — Despliega en Vercel

1. Ve a **vercel.com** → inicia sesión con tu cuenta de GitHub
2. Haz clic en **"Add New Project"**
3. Selecciona tu repositorio `impostor-game`
4. Vercel detecta Vite automáticamente — no cambies nada
5. Haz clic en **"Deploy"**
6. En ~1 minuto tendrás una URL como `impostor-game.vercel.app` ✅

### Paso 3 — Configura Firebase (reglas)

En la consola de Firebase → Realtime Database → Reglas:
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```
Publica los cambios.

---

## Cómo jugar

1. El anfitrión abre la app → **"Crear sala"**
2. Muestra el código QR o el código de sala
3. Cada jugador abre la URL en su celular → **"Unirse con código"**
4. El anfitrión toca **"Iniciar"** cuando todos estén listos
5. Cada jugador toca la pantalla para ver su rol en privado
6. ¡A debatir! El anfitrión revela al impostor al final

---

## Desarrollo local

```bash
npm install
npm run dev
```
Abre http://localhost:5173
