import { Tablero } from "./Tablero";
import type { PropiedadesVista } from "./tipos";
import "./App.css";

// Presenta la pantalla adecuada según la fase y el estado del turno.
export function VistaPartida({ partida }: PropiedadesVista) {
  // Extrae del estado las propiedades que esta pantalla utiliza.
  const {
    fase,
    estaPreparando,
    jugador,
    jugadorActual,
    mostrarCambioJugador,
    mensaje,
    direccion,
    tablero,
    alPulsarCasilla,
    alMoverRueda,
    continuarPartida,
    reiniciarPartida,
  } = partida;

  // Pantalla de privacidad para pasar el dispositivo al siguiente participante.
  if (mostrarCambioJugador && fase !== "terminada") {
    return (
      <main className="contenedor-juego pantalla-simple">
        <p className="sobrelinea">JUGADOR {jugador}</p>
        <h1>Pasa el dispositivo</h1>
        <p>Jugador {jugador}, prepara tu turno.</p>
        <button className="boton-principal" onClick={continuarPartida}>
          Continuar
        </button>
      </main>
    );
  }

  // Pantalla final con el ganador y la opción de empezar otra partida.
  if (fase === "terminada") {
    return (
      <main className="contenedor-juego pantalla-simple">
        <p className="sobrelinea">PARTIDA TERMINADA</p>
        <h1>Gana el jugador {jugadorActual}</h1>
        <p aria-live="polite">{mensaje}</p>
        <button className="boton-principal" onClick={reiniciarPartida}>
          Jugar de nuevo
        </button>
      </main>
    );
  }

  // Título e indicación cambian según se coloquen barcos o se hagan disparos.
  const titulo = estaPreparando
    ? "Jugador " + jugador + ": coloca tus barcos"
    : "Turno de Jugador " + jugador;
  const instruccion = estaPreparando
    ? "Elige una casilla para colocar el barco. Rueda para cambiar su direccion (" + direccion + ")."
    : "Elige una casilla para disparar.";

  // Vista normal de juego: controles, mensaje y tablero.
  return (
    <main className="contenedor-juego">
      <header className="encabezado">
        <span className="sobrelinea">JUGADOR {jugador}</span>
        <button className="boton-texto" onClick={reiniciarPartida}>
          Reiniciar
        </button>
      </header>
      <section className="partida">
        <h1>{titulo}</h1>
        <p className="instruccion">{instruccion}</p>
        <p className="mensaje" aria-live="polite">{mensaje}</p>
        <Tablero
          barcos={tablero.barcos}
          disparos={tablero.disparos}
          alPulsarCasilla={alPulsarCasilla}
          alMoverRueda={alMoverRueda}
          mostrarBarcos={estaPreparando}
        />
      </section>
    </main>
  );
}
