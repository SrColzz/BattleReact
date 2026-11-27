import { VistaPartida } from "./VistaPartida";
import { usePartida } from "./usePartida";

// Componente raíz: obtiene la lógica de la partida y la entrega a la vista.
function App() {
  const partida = usePartida();
  return <VistaPartida partida={partida} />;
}

export default App;
