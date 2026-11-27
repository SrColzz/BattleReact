import { createRoot } from "react-dom/client";
import "./index.css";
import App from "./App.tsx";

// Busca el elemento raíz de index.html y monta en él la aplicación React.
createRoot(document.getElementById("root")!).render(<App />);
