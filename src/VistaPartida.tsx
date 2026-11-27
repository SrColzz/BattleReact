import { Tablero } from "./Tablero";
import type { PropiedadesVista } from "./tipos";
import "./App.css";

export function VistaPartida({ partida }: PropiedadesVista) {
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

  const titulo = estaPreparando
    ? "Jugador " + jugador + ": coloca tus barcos"
    : "Turno de Jugador " + jugador;
  const instruccion = estaPreparando
    ? "Elige una casilla para colocar el barco. Rueda para cambiar su direccion (" + direccion + ")."
    : "Elige una casilla para disparar.";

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
