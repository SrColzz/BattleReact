import type { Direccion, ResultadoDisparo, TableroJuego } from "./tipos";

// Coordenadas válidas de la cuadrícula de seis por seis.
const filas = ["A", "B", "C", "D", "E", "F"];
const columnas = ["1", "2", "3", "4", "5", "6"];

// Calcula las coordenadas de un barco; devuelve [] si se sale del tablero.
export function obtenerCasillasBarco(
  casillaInicial: string,
  tamaño: number,
  direccion: Direccion,
): string[] {
  // Busca el índice de la fila y columna de inicio dentro de la cuadrícula.
  let filaInicial = -1;
  let columnaInicial = -1;

  for (let numero = 0; numero < filas.length; numero += 1) {
    if (filas[numero] === casillaInicial[0]) {
      filaInicial = numero;
    }
  }

  for (let numero = 0; numero < columnas.length; numero += 1) {
    if (columnas[numero] === casillaInicial[1]) {
      columnaInicial = numero;
    }
  }

  // Construye cada casilla avanzando en la orientación solicitada.
  const casillas: string[] = [];

  for (let paso = 0; paso < tamaño; paso += 1) {
    let fila = filaInicial;
    let columna = columnaInicial;

    if (direccion === "vertical") {
      fila = filaInicial + paso;
    } else {
      columna = columnaInicial + paso;
    }

    if (
      fila < 0 ||
      fila >= filas.length ||
      columna < 0 ||
      columna >= columnas.length
    ) {
      return [];
    }

    casillas[paso] = filas[fila] + columnas[columna];
  }

  return casillas;
}

// Comprueba si la coordenada atacada coincide con alguna parte de un barco.
export function obtenerResultadoDisparo(
  tablero: TableroJuego,
  casillaBuscada: string,
): ResultadoDisparo {
  for (
    let numeroBarco = 0;
    numeroBarco < tablero.barcos.length;
    numeroBarco += 1
  ) {
    const barco = tablero.barcos[numeroBarco];

    for (
      let numeroCasilla = 0;
      numeroCasilla < barco.casillas.length;
      numeroCasilla += 1
    ) {
      if (barco.casillas[numeroCasilla] === casillaBuscada) {
        return "acierto";
      }
    }
  }

  return "fallo";
}

// La partida se gana cuando existe al menos un barco y todos sus segmentos
// tienen un disparo acertado.
export function hayGanador(tablero: TableroJuego): boolean {
  let hayBarcos = false;

  for (
    let numeroBarco = 0;
    numeroBarco < tablero.barcos.length;
    numeroBarco += 1
  ) {
    const barco = tablero.barcos[numeroBarco];

    for (
      let numeroCasilla = 0;
      numeroCasilla < barco.casillas.length;
      numeroCasilla += 1
    ) {
      hayBarcos = true;
      const casilla = barco.casillas[numeroCasilla];

      if (tablero.disparos[casilla] !== "acierto") {
        return false;
      }
    }
  }

  return hayBarcos;
}
