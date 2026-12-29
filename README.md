# Nuestro viaje

Página para planear un viaje de a dos: cada persona vota, los acuerdos se cierran solos y, cuando todo está decidido, se abre la ruta paso a paso. Funciona sin internet y se instala en el teléfono.

**Los datos del viaje están cifrados** (AES-256-GCM). Sin la clave solo se ve una cortina.

## Usarla

1. Abran el enlace con la clave en Chrome.
2. Toquen su mitad de la cortina.
3. Menú de Chrome, «Agregar a la pantalla principal». Con eso queda disponible sin conexión.
4. En Ajustes, «Conectar» une los dos teléfonos.

## Cambiar algo

```sh
npm install
sh herramientas/letras.sh
node herramientas/caja.mjs abrir CLAVE   # crea privado/, que nunca se sube
# editar privado/*.mjs o src/
node build.mjs                           # vuelve a armar index.html y sw.js
node herramientas/caja.mjs cerrar        # vuelve a cifrar los datos
```

| Archivo | Qué es |
| --- | --- |
| `index.html` | La página completa en un solo archivo |
| `sw.js`, `manifest.webmanifest`, `iconos/` | Uso sin internet e instalación |
| `src/` | Código: acuerdos, planificador de rutas, mapa, sincronización, ilustraciones |
| `fuente.cifrada` | Datos editables del viaje, cifrados |

## Créditos

Estaciones y líneas: [station_database](https://github.com/Seo-4d696b75/station_database) (CC BY-SA 4.0). Costas y ríos: 国土数値情報 (MLIT), vía [JapanCityGeoJson](https://github.com/niiyz/JapanCityGeoJson). Letras: Dela Gothic One, M PLUS Rounded 1c y DotGothic16 (OFL 1.1). Mapa en línea: © colaboradores de OpenStreetMap. Bibliotecas: Preact, Leaflet, noble-curves y qrcode-generator. Ilustraciones propias.
