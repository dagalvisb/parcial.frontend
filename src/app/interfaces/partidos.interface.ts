export interface Partidos {
  id: number;
  fecha: Date; // ISO date string
  equipoLocalId: number;
  equipoVisitanteId: number;
  golesLocal: number;
  golesVisitante: number;
}