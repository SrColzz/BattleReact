import { VistaPartida } from "./VistaPartida";
import { usePartida } from "./usePartida";

function App() {
  const partida = usePartida();
  return <VistaPartida partida={partida} />;
}

export default App;
