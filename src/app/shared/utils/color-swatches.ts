/** Color de muestra (hex) por nombre de color. Añadir aquí los nombres nuevos que aparezcan en `colorNames`. */
export const COLOR_SWATCHES: Record<string, string> = {
  Arena: '#c9b48a',
  Beige: '#d9c79a',
  Azul: '#2f3fb0',
  Camuflado: '#5b6350',
  Crema: '#efe9da',
  Gris: '#8d9094',
  Negro: '#111113',
  Café: '#3b2a22',
  'Verde oscuro': '#1f4a2a',
  Blanco: '#f4f2ec',
  Naranja: '#ff5f00',
  'Azul marino': '#1f3556',
};

export function swatchFor(name: string): string {
  return COLOR_SWATCHES[name] ?? '#737a85';
}
