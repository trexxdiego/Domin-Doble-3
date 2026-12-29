# Doble Tres — Beta 14

## Archivos
- `index.html`: tablero, reglas y lógica principal.
- `online.js`: salas Firebase, presencia y reconexión.
- `beta14.js`: IA (fácil, media y difícil), perfiles, sonido, estadísticas e historial.

## Publicación
Sube los tres archivos a la raíz del repositorio de GitHub Pages. Mantén `index.html` como página de entrada.

## Firebase
El juego usa Firebase Realtime Database. Las reglas de la base de datos deben permitir lectura/escritura a los clientes según la configuración de tu proyecto. Para producción se recomienda activar Firebase Authentication y reglas que validen la pertenencia a la sala; no publiques permisos abiertos de escritura.

## Comportamiento de salas
Los puestos se conservan al salir y el mismo dispositivo puede volver con el mismo código e identificador local. La sala no se borra al salir un jugador. Una partida en curso conserva el estado para que el jugador pueda reconectarse.

## Nota de prueba
La sintaxis JavaScript se ha comprobado localmente. La conexión real entre varios dispositivos debe probarse en GitHub Pages con tu proyecto Firebase y sus reglas actuales.
