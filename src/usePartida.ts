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

// Longitudes de los barcos que cada participante debe colocar.
const tamañosBarcos = [5, 4, 3];
// Coordenadas disponibles para registrar ataques.
const filasTablero = ["A", "B", "C", "D", "E", "F"];
const columnasTablero = ["1", "2", "3", "4", "5", "6"];

// Crea un tablero sin barcos ni disparos.
function crearTableroVacio(): TableroJuego {
  return { barcos: [], disparos: {} };
}

// Crea el par de tableros, uno asociado a cada participante.
function crearTableros(): { 1: TableroJuego; 2: TableroJuego } {
  return {
    1: crearTableroVacio(),
    2: crearTableroVacio(),
  };
}

// Devuelve la primera longitud de barco que todavía no se colocó.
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

// Detecta si alguna casilla propuesta ya pertenece a un barco colocado.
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

// Devuelve el barco recién destruido, si el disparo completó todos sus aciertos.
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

// Hook que concentra el estado y las reglas de una partida.
export function usePartida(): EstadoPartida {
  // useState conserva estos valores entre renderizados y actualiza la vista al cambiarlos.
  const [tableros, setTableros] = useState(crearTableros);
  const [fase, setFase] = useState<Fase>("preparacion");
  const [jugadorColocando, setJugadorColocando] = useState<Jugador>(1);
  const [jugadorActual, setJugadorActual] = useState<Jugador>(1);
  const [direccion, setDireccion] = useState<Direccion>("horizontal");
  const [mostrarCambioJugador, setMostrarCambioJugador] = useState(false);
  const [mensaje, setMensaje] = useState(
    "Elige un barco y una casilla para colocarlo.",
  );

  // Valores derivados que indican el participante y tablero visibles ahora.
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

  // Valida y registra el barco del participante que está en preparación.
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

    // Copia la lista anterior y añade el nuevo barco sin mutar el estado existente.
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

  // Registra un ataque contra el tablero del rival y resuelve sus consecuencias.
  function disparar(casilla: string) {
    if (tableroRival.disparos[casilla] !== undefined) {
      setMensaje("Esa casilla ya fue atacada. Elige otra.");
      return;
    }

    const resultado = obtenerResultadoDisparo(tableroRival, casilla);
    // Copia los ataques previos y añade el resultado de este disparo.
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

  // El clic coloca barcos durante la preparación y dispara durante la partida.
  function alPulsarCasilla(casilla: string) {
    if (estaPreparando) {
      colocarBarco(casilla);
    } else {
      disparar(casilla);
    }
  }

  // Cierra el aviso de cambio de participante y muestra la instrucción del turno.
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

  // Vuelve todos los datos de la partida a su estado inicial.
  function reiniciarPartida() {
    setTableros(crearTableros());
    setFase("preparacion");
    setJugadorColocando(1);
    setJugadorActual(1);
    setDireccion("horizontal");
    setMostrarCambioJugador(false);
    setMensaje("Elige un barco y una casilla para colocarlo.");
  }

  // Alterna entre orientación horizontal y vertical.
  function cambiarDireccion() {
    if (direccion === "horizontal") {
      setDireccion("vertical");
    } else {
      setDireccion("horizontal");
    }
  }

  // La rueda del ratón cambia orientación solo durante la preparación.
  function alMoverRueda() {
    if (estaPreparando) {
      cambiarDireccion();
    }
  }

  // Expone a la pantalla solo los datos y acciones que necesita.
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
