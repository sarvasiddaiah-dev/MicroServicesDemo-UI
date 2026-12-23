import { useContext } from "react";
import { AuthContext } from "./AuthContext";
// Custom Hook - ప్రతి చోటా "useContext(AuthContext)" అని పొడవుగా రాయకుండా
export default function useAuth(){
  return useContext(AuthContext);
}
