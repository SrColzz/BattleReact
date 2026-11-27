export type Jugador = 1 | 2;
export type Direccion = "horizontal" | "vertical";
export type ResultadoDisparo = "acierto" | "fallo";
export type Fase = "preparacion" | "partida" | "terminada";

export type Barco = {
  tamaño: number;
  casillas: string[];
};

export type TableroJuego = {
  barcos: Barco[];
  disparos: { [casilla: string]: ResultadoDisparo | undefined };
};

export type EstadoPartida = {
  fase: Fase;
  estaPreparando: boolean;
  jugador: Jugador;
  jugadorActual: Jugador;
  jugadorRival: Jugador;
  mostrarCambioJugador: boolean;
  mensaje: string;
  siguienteTamaño: number | undefined;
  direccion: Direccion;
  tablero: TableroJuego;
  barcosPropios: Barco[];
  tamañosBarcos: number[];
  alPulsarCasilla: (casilla: string) => void;
  alMoverRueda: () => void;
  continuarPartida: () => void;
  reiniciarPartida: () => void;
};

export type PropiedadesVista = {
  partida: EstadoPartida;
};

export type PropiedadesTablero = {
  barcos: Barco[];
  disparos: { [casilla: string]: ResultadoDisparo | undefined };
  alPulsarCasilla: (casilla: string) => void;
  alMoverRueda: () => void;
  mostrarBarcos: boolean;
};
