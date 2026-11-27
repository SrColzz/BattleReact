import type { ReactNode, WheelEvent as EventoRueda } from "react";
import type { Barco, PropiedadesTablero } from "./tipos";

const filas = ["A", "B", "C", "D", "E", "F"];
const columnas = ["1", "2", "3", "4", "5", "6"];

// Indica si la coordenada forma parte de alguno de los barcos recibidos.
function hayBarcoEnEstaCasilla(
  barcos: Barco[],
  casillaBuscada: string,
): boolean {
  for (let numeroBarco = 0; numeroBarco < barcos.length; numeroBarco += 1) {
    const barco = barcos[numeroBarco];

    for (
      let numeroCasilla = 0;
      numeroCasilla < barco.casillas.length;
      numeroCasilla += 1
    ) {
      if (barco.casillas[numeroCasilla] === casillaBuscada) {
        return true;
      }
    }
  }

  return false;
}

// Dibuja la cuadrícula y conecta sus casillas con las acciones de la partida.
export function Tablero({
  barcos,
  disparos,
  alPulsarCasilla,
  alMoverRueda,
  mostrarBarcos,
}: PropiedadesTablero) {
  // Prepara los encabezados numerados que aparecen sobre las columnas.
  const encabezadoColumnas: ReactNode[] = [];
  const filasDelTablero: ReactNode[] = [];

  for (
    let numeroColumna = 0;
    numeroColumna < columnas.length;
    numeroColumna += 1
  ) {
    const columna = columnas[numeroColumna];
    encabezadoColumnas[numeroColumna] = (
      <span className="etiqueta-coordenada" key={"columna-" + columna}>
        {columna}
      </span>
    );
  }

  // Genera las seis filas y el botón correspondiente a cada coordenada.
  for (let numeroFila = 0; numeroFila < filas.length; numeroFila += 1) {
    const fila = filas[numeroFila];
    const casillasDeEstaFila: ReactNode[] = [];

    casillasDeEstaFila[0] = (
      <span className="etiqueta-coordenada" key={"fila-" + fila}>
        {fila}
      </span>
    );

    for (
      let numeroColumna = 0;
      numeroColumna < columnas.length;
      numeroColumna += 1
    ) {
      const columna = columnas[numeroColumna];
      const casilla = fila + columna;
      const disparo = disparos[casilla];
      let clase = "casilla-cuadricula";
      let marca = "";
      let textoAccesible = "Casilla " + casilla;

      // Determina la apariencia y el texto accesible según barco y disparo.
      if (mostrarBarcos && hayBarcoEnEstaCasilla(barcos, casilla)) {
        clase = clase + " barco-visible";
      }

      if (disparo === "fallo") {
        clase = clase + " fallo";
        marca = "·";
        textoAccesible = textoAccesible + ", fallo";
      }

      if (disparo === "acierto") {
        clase = clase + " acierto";
        marca = "×";
        textoAccesible = textoAccesible + ", acierto";
      }

      casillasDeEstaFila[numeroColumna + 1] = (
        <button
          aria-label={textoAccesible}
          className={clase}
          key={casilla}
          onClick={() => alPulsarCasilla(casilla)}
          type="button"
        >
          {marca}
        </button>
      );
    }

    filasDelTablero[numeroFila] = (
      <div className="fila-cuadricula" key={fila}>
        {casillasDeEstaFila}
      </div>
    );
  }

  // Durante la colocación, la rueda cambia la orientación y no desplaza la página.
  function manejarRueda(evento: EventoRueda<HTMLDivElement>) {
    if (mostrarBarcos) {
      evento.preventDefault();
      alMoverRueda();
    }
  }

  return (
    <div className="marco-tablero" onWheel={manejarRueda}>
      <div className="cuadricula">
        <div className="esquina-cuadricula" />
        {encabezadoColumnas}
        {filasDelTablero}
      </div>
    </div>
  );
}
