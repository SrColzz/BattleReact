import { useState } from "react";
import {
  obtenerCasillasBarco,
  obtenerResultadoDisparo,
  hayGanador,
} from "./reglas";
import type {
  Barco,
  TableroJuego,
  Direccion,
  Jugador,
  ResultadoDisparo,
  EstadoPartida,
  Fase,
} from "./tipos";

const tamañosBarcos = [5, 4, 3];
const filasTablero = ["A", "B", "C", "D", "E", "F"];
const columnasTablero = ["1", "2", "3", "4", "5", "6"];

function crearTableroVacio(): TableroJuego {
  return { barcos: [], disparos: {} };
}

function crearTableros(): { 1: TableroJuego; 2: TableroJuego } {
  return {
    1: crearTableroVacio(),
    2: crearTableroVacio(),
  };
}

function buscarSiguienteTamaño(tablero: TableroJuego): number | undefined {
  for (
    let numeroTamaño = 0;
    numeroTamaño < tamañosBarcos.length;
    numeroTamaño += 1
  ) {
    const tamaño = tamañosBarcos[numeroTamaño];
    let yaEstaColocado = false;

    for (
      let numeroBarco = 0;
      numeroBarco < tablero.barcos.length;
      numeroBarco += 1
    ) {
      if (tablero.barcos[numeroBarco].tamaño === tamaño) {
        yaEstaColocado = true;
      }
    }

    if (yaEstaColocado === false) {
      return tamaño;
    }
  }

  return undefined;
}

function barcosSeCruzan(
  barcosColocados: Barco[],
  nuevasCasillas: string[],
): boolean {
  for (
    let numeroBarco = 0;
    numeroBarco < barcosColocados.length;
    numeroBarco += 1
  ) {
    const barco = barcosColocados[numeroBarco];

    for (
      let numeroCasilla = 0;
      numeroCasilla < barco.casillas.length;
      numeroCasilla += 1
    ) {
      const casillaBarco = barco.casillas[numeroCasilla];

      for (
        let numeroNueva = 0;
        numeroNueva < nuevasCasillas.length;
        numeroNueva += 1
      ) {
        if (casillaBarco === nuevasCasillas[numeroNueva]) {
          return true;
        }
      }
    }
  }

  return false;
}

function buscarBarcoDestruido(
  tablero: TableroJuego,
  casillaDisparada: string,
): Barco | undefined {
  for (
    let numeroBarco = 0;
    numeroBarco < tablero.barcos.length;
    numeroBarco += 1
  ) {
    const barco = tablero.barcos[numeroBarco];
    let elDisparoTocoElBarco = false;
    let todasLasPartesFueronAlcanzadas = true;

    for (
      let numeroCasilla = 0;
      numeroCasilla < barco.casillas.length;
      numeroCasilla += 1
    ) {
      const casilla = barco.casillas[numeroCasilla];

      if (casilla === casillaDisparada) {
        elDisparoTocoElBarco = true;
      }

      if (tablero.disparos[casilla] !== "acierto") {
        todasLasPartesFueronAlcanzadas = false;
      }
    }

    if (elDisparoTocoElBarco && todasLasPartesFueronAlcanzadas) {
      return barco;
    }
  }

  return undefined;
}

export function usePartida(): EstadoPartida {
  const [tableros, setTableros] = useState(crearTableros);
  const [fase, setFase] = useState<Fase>("preparacion");
  const [jugadorColocando, setJugadorColocando] = useState<Jugador>(1);
  const [jugadorActual, setJugadorActual] = useState<Jugador>(1);
  const [direccion, setDireccion] = useState<Direccion>("horizontal");
  const [mostrarCambioJugador, setMostrarCambioJugador] = useState(false);
  const [mensaje, setMensaje] = useState(
    "Elige un barco y una casilla para colocarlo.",
  );

  const estaPreparando = fase === "preparacion";
  const tableroPropio = tableros[jugadorColocando];

  let jugadorRival: Jugador;
  if (jugadorActual === 1) {
    jugadorRival = 2;
  } else {
    jugadorRival = 1;
  }

  const tableroRival = tableros[jugadorRival];
  let tableroVisible = tableroRival;

  if (estaPreparando) {
    tableroVisible = tableroPropio;
  }

  const siguienteTamaño = buscarSiguienteTamaño(tableroPropio);

  function colocarBarco(casilla: string) {
    if (siguienteTamaño === undefined) {
      return;
    }

    const casillasNuevas = obtenerCasillasBarco(
      casilla,
      siguienteTamaño,
      direccion,
    );

    if (casillasNuevas.length !== siguienteTamaño) {
      setMensaje("Ese barco se sale del tablero. Prueba otra casilla.");
      return;
    }

    if (barcosSeCruzan(tableroPropio.barcos, casillasNuevas)) {
      setMensaje("Los barcos no pueden ocupar las mismas casillas.");
      return;
    }

    const barcosNuevos: Barco[] = [];
    for (let numero = 0; numero < tableroPropio.barcos.length; numero += 1) {
      barcosNuevos[numero] = tableroPropio.barcos[numero];
    }

    barcosNuevos[barcosNuevos.length] = {
      tamaño: siguienteTamaño,
      casillas: casillasNuevas,
    };

    const tableroNuevo: TableroJuego = {
      barcos: barcosNuevos,
      disparos: tableroPropio.disparos,
    };

    if (jugadorColocando === 1) {
      setTableros({ 1: tableroNuevo, 2: tableros[2] });
    } else {
      setTableros({ 1: tableros[1], 2: tableroNuevo });
    }

    if (barcosNuevos.length < tamañosBarcos.length) {
      setMensaje("Barco colocado. Ahora coloca el siguiente.");
    } else if (jugadorColocando === 1) {
      setJugadorColocando(2);
      setMostrarCambioJugador(true);
      setMensaje("Jugador 1 terminó de colocar sus barcos.");
    } else {
      setFase("partida");
      setJugadorActual(1);
      setMostrarCambioJugador(true);
      setMensaje("Los dos jugadores ya colocaron sus barcos.");
    }
  }

  function disparar(casilla: string) {
    if (tableroRival.disparos[casilla] !== undefined) {
      setMensaje("Esa casilla ya fue atacada. Elige otra.");
      return;
    }

    const resultado = obtenerResultadoDisparo(tableroRival, casilla);
    const disparosNuevos: { [casilla: string]: ResultadoDisparo | undefined } =
      {};

    for (
      let numeroFila = 0;
      numeroFila < filasTablero.length;
      numeroFila += 1
    ) {
      for (
        let numeroColumna = 0;
        numeroColumna < columnasTablero.length;
        numeroColumna += 1
      ) {
        const casillaGuardada =
          filasTablero[numeroFila] + columnasTablero[numeroColumna];

        if (tableroRival.disparos[casillaGuardada] !== undefined) {
          disparosNuevos[casillaGuardada] =
            tableroRival.disparos[casillaGuardada];
        }
      }
    }

    disparosNuevos[casilla] = resultado;

    const tableroNuevo: TableroJuego = {
      barcos: tableroRival.barcos,
      disparos: disparosNuevos,
    };

    if (jugadorRival === 1) {
      setTableros({ 1: tableroNuevo, 2: tableros[2] });
    } else {
      setTableros({ 1: tableros[1], 2: tableroNuevo });
    }

    let barcoDestruido: Barco | undefined;
    if (resultado === "acierto") {
      barcoDestruido = buscarBarcoDestruido(tableroNuevo, casilla);
    }

    if (hayGanador(tableroNuevo)) {
      setFase("terminada");
      setMostrarCambioJugador(false);

      if (barcoDestruido !== undefined) {
        setMensaje(
          "¡Barco de " +
            barcoDestruido.tamaño +
            " casillas destruido! ¡Jugador " +
            jugadorActual +
            " ganó!",
        );
      } else {
        setMensaje("¡Jugador " + jugadorActual + " ganó!");
      }
    } else if (resultado === "acierto") {
      if (barcoDestruido !== undefined) {
        setMensaje(
          "¡Barco de " +
            barcoDestruido.tamaño +
            " casillas destruido! Jugador " +
            jugadorActual +
            " vuelve a disparar.",
        );
      } else {
        setMensaje(
          "¡Acierto! Jugador " + jugadorActual + " vuelve a disparar.",
        );
      }
    } else {
      setJugadorActual(jugadorRival);
      setMostrarCambioJugador(true);
      setMensaje(
        "Jugador " +
          jugadorActual +
          " falló. Ahora juega el otro participante.",
      );
    }
  }

  function alPulsarCasilla(casilla: string) {
    if (estaPreparando) {
      colocarBarco(casilla);
    } else {
      disparar(casilla);
    }
  }

  function continuarPartida() {
    setMostrarCambioJugador(false);

    if (estaPreparando) {
      setMensaje("Elige un barco y una casilla para colocarlo.");
    } else {
      setMensaje(
        "Jugador " + jugadorActual + ", elige una casilla para disparar.",
      );
    }
  }

  function reiniciarPartida() {
    setTableros(crearTableros());
    setFase("preparacion");
    setJugadorColocando(1);
    setJugadorActual(1);
    setDireccion("horizontal");
    setMostrarCambioJugador(false);
    setMensaje("Elige un barco y una casilla para colocarlo.");
  }

  function cambiarDireccion() {
    if (direccion === "horizontal") {
      setDireccion("vertical");
    } else {
      setDireccion("horizontal");
    }
  }

  function alMoverRueda() {
    if (estaPreparando) {
      cambiarDireccion();
    }
  }

  return {
    fase,
    estaPreparando,
    jugador: estaPreparando ? jugadorColocando : jugadorActual,
    jugadorActual,
    jugadorRival,
    mostrarCambioJugador,
    mensaje,
    siguienteTamaño,
    direccion,
    tablero: tableroVisible,
    barcosPropios: tableroPropio.barcos,
    tamañosBarcos,
    alPulsarCasilla,
    alMoverRueda,
    continuarPartida,
    reiniciarPartida,
  };
}
