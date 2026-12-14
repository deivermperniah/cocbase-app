# cocbase · App móvil

App móvil para compartir y descubrir bases de Clash of Clans: sube fotos, guarda tus favoritas y administra el catálogo con roles (usuario / admin).

🔗 Demo: https://cocbase.vercel.app/descargar

## Qué se puede hacer

- **Explorar el catálogo** de bases por nivel de ayuntamiento y tipo, con su imagen, diseñador y fecha.
- **Guardar favoritos** en tu cuenta (requiere iniciar sesión).
- **Aportar bases** subiendo una foto para que el equipo las revise.
- **Administrar** desde el panel (rol admin): crear bases, revisar aportes y gestionar imágenes.

## Stack

- React Native + Expo (~54), JavaScript.
- React Navigation (tabs + stack).
- Supabase (auth, base de datos y storage) desde el cliente.

## Estructura

```text
App.js                  # Navegadores y providers
src/
├── screens/            # Pantallas (Bases, Favoritos, Contribuir, Panel, Ajustes…)
├── components/         # Componentes reutilizables
│   └── ui/             # Primitivos (StateMessage, InfoBadge, ImageZoomModal)
├── features/           # auth/AuthContext y favorites/FavoritesContext
├── constants/          # Tema (colores, tipografía, medidas)
└── lib/                # Supabase, constantes y utilidades
assets/                 # Fuentes, iconos e imágenes
```

## Puesta en marcha

1. Instala dependencias:

   ```sh
   npm install
   ```

2. Crea `.env` a partir de `.env.example`:

   ```sh
   EXPO_PUBLIC_SUPABASE_URL=https://<proyecto>.supabase.co
   EXPO_PUBLIC_SUPABASE_ANON_KEY=<anon key>
   ```

3. Inicia la app:

   ```sh
   npm start
   ```

## Comandos

| Comando | Acción |
| :-- | :-- |
| `npm start` | Servidor de desarrollo de Expo |
| `npm run android` | Abre la app en Android |
| `npm run ios` | Abre la app en iOS |
| `npm run web` | Abre la app en el navegador |
