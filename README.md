# Trabajo 2 IA - Gestor de Polizas

## Requisitos

- Node.js instalado
- PowerShell o terminal equivalente

## 1) Instalar dependencias

Ejecuta en la carpeta del proyecto:

```bash
corepack pnpm install --force
```

## 2) Arrancar servicios en desarrollo

Este proyecto usa dos servicios:

- Frontend React (Vite) en `http://localhost:3000`
- Backend Express en `http://localhost:3001`

### Opcion A: un solo comando

```bash
npm run dev:all
```

### Opcion B: dos terminales

Abre **dos terminales** en la carpeta del proyecto y ejecuta:

Terminal 1 (frontend):

```bash
npm run dev
```

Terminal 2 (backend):

```bash
npm run dev:server
```

## 3) Comprobacion rapida

- Si frontend esta arriba, abre: `http://localhost:3000`
- Si backend esta arriba, prueba: `http://localhost:3001/polizas`

## Puertos: obligatorio o no

- **Frontend (`3000`)**: no es obligatorio. Si esta ocupado, Vite usa otro puerto automaticamente.
- **Backend (`3001`)**: en esta configuracion si conviene mantenerlo en `3001`, porque el frontend tiene proxy de `/polizas` apuntando a ese puerto.
- Si quieres cambiar el puerto del backend, debes ajustar ambos:
  - variable `PORT` (o valor por defecto) del servidor
  - `proxy` en `vite.config.ts`

## 4) Apagar servicios

En cada terminal pulsa:

```bash
Ctrl + C
```

## 5) Reinicio limpio (si hay puertos ocupados)

Si `3000` o `3001` estan en uso, cierra procesos Node y vuelve a arrancar:

```powershell
taskkill /F /IM node.exe
```

Luego repite los comandos de arranque del punto 2.
