// Valores permitidos para identificar a los dos participantes.
export type Jugador = 1 | 2;
// Orientación usada al colocar un barco sobre la cuadrícula.
export type Direccion = "horizontal" | "vertical";
// Resultado que se guarda para cada casilla atacada.
export type ResultadoDisparo = "acierto" | "fallo";
// Etapas por las que pasa una partida.
export type Fase = "preparacion" | "partida" | "terminada";

// Un barco se representa por su longitud y las coordenadas que ocupa.
export type Barco = {
  tamaño: number;
  casillas: string[];
};

// Datos del tablero de un participante: barcos propios y ataques recibidos.
export type TableroJuego = {
  barcos: Barco[];
  disparos: { [casilla: string]: ResultadoDisparo | undefined };
};

// Estado y acciones que el hook entrega a la interfaz.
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

// Propiedades que recibe la pantalla principal del juego.
export type PropiedadesVista = {
  partida: EstadoPartida;
};

// Datos y eventos que necesita el componente que dibuja la cuadrícula.
export type PropiedadesTablero = {
  barcos: Barco[];
  disparos: { [casilla: string]: ResultadoDisparo | undefined };
  alPulsarCasilla: (casilla: string) => void;
  alMoverRueda: () => void;
  mostrarBarcos: boolean;
};
