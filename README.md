# ☠ PROYECTO OMEGA

> Simulación de lanzamiento orbital y defensa contra misiles. Acceso NIVEL 9 — SOLO DEMOSTRACIÓN

## 🎯 Descripción

Simulación puramente visual de un **sistema de lanzamiento orbital** con trayectorias globales, cuenta regresiva en tiempo real y sistema de interceptación con héroe (¡SÍ, CON CAPA!). Nada de backend ni bases de datos reales — es arte interactivo.

## 🌍 Características

- **Mapa mundial interactivo** con continentes proyectados en espacio lat/lon
- **9 ciudades objetivo**: Nueva York, Londres, Tokio, Moscú, Sídney, CDMX, Dubái, São Paulo
- **Base secreta**: Isla Vulcano a mitad del Atlántico (25.0°S, 80.0°O)
- **Física realista**: Distancia Haversine para rutas globales, altitud arco sinusoidal
- **Cuenta regresiva en vivo** con barra de progreso visual
- **Indicador Mach** calculado contra velocidad del sonido (340 km/s)
- **"Cháchara" malvada** durante el vuelo: monólogo del villano
- **Interceptor**: héroe entra en escena 5s antes del impacto y destruye la ojiva
- **Estelas, anillos de impacto**, efectos CRT/scanlines para estética retro

## 🎮 Controles

1. Selecciona una ciudad objetivo desde el panel lateral
2. Presiona `▶ INICIAR LANZAMIENTO`
3. Observa la cuenta regresiva y telemetría en tiempo real
4. Si sale **SUPERMAN**: ¡interceptación exitosa! Cero víctimas.
5. Botón `ABORTAR` para cancelar el lanzamiento

## 🎨 Estilo Visual

Estética futurista/retro con:

- Fondo espacial con estrellas y brillo oceánico
- Grid de calibración sobre el mapa
- Líneas de barrido CRT para efecto monitor antiguo
- Paleta de colores neón (cian, rojo, verde, ámbar)
- Animaciones fluidas para trayectoria del misil y héroe

## 📐 Constantes Clave

| Parámetro                    | Valor     | Descripción                  |
| ---------------------------- | --------- | ---------------------------- |
| `MISSILE_DURATION_BASE_MS`   | 10s       | Tiempo mínimo de vuelo       |
| `MISSILE_DURATION_PER_KM_MS` | 1.2 ms/km | Extra por kilómetro          |
| `HERO_SPEED_PX_S`            | 260 px/s  | Velocidad del héroe          |
| `SPEED_OF_SOUND_KMS`         | 340 km/h  | Para cálculo Mach            |
| `MAX_ALTITUDE_KM`            | 1200 km   | Altura máxima de trayectoria |

## 💻 Stack

- **HTML5 Canvas** para rendering del mapa y animaciones
- **Vanilla JS (ES6+)** — sin dependencias, sin bundler
- **CSS Grid/Flexbox** con variables CSS y temas oscuros/claros
- **Haversine formula** para distancia esférica

## 🚀 Ejecución

**Opción rápida (sin instalación):**

```bash
# Abrir directamente en tu navegador
open index.html
```

**Con servidor local:**

```bash
# Usando npx serve (no requiere npm install)
npx serve .

# Alternativas:
python3 -m http.server 8000
# luego abre http://localhost:8000

# O con Node built-in:
node -e "const fs=require('fs');const p=require('http');p.createServer((r,s)=>{s.end(fs.readFileSync('index.html','utf-8'))}).listen(8000);"
```

No requiere instalación previa. Funciona offline 100%.

## ⚠️ Disclaimer

> **SISTEMA DE LANZAMIENTO ORBITAL — ACCESO NIVEL 9**  
> Este software es una demostración puramente visual con fines educativos. No está diseñado para lanzar objetos reales al espacio ni atacar objetivos específicos. Simulación de trayectorias en tiempo real. Nada real. Malicia al 110%.

---

_Esta documentación fue generada automáticamente por el análisis del código._
_Git user: **Juan Delgado** | Fecha: 25 de agosto de 2026_
