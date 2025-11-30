export interface Aeronave {
  id: string;
  codigo: string;
  modelo: string;
  tipo: "COMERCIAL" | "MILITAR";
  capacidade: number;
  alcance: number;
}
