import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, tap, throwError } from 'rxjs';
import { Equipos } from '../interfaces/equipos.interface';
import { ApiService } from './api.service';
import { Jugadores } from '../interfaces/jugadores.interface';

@Injectable({
  providedIn: 'root',
})
export class EquiposService {
  private equiposSubject = new BehaviorSubject<Equipos[]>([]);
  public equipos$ = this.equiposSubject.asObservable();
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable()
  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.loadEquipos();
  }

  private loadEquipos(): void {
    this.setLoading(true);
    this.setError(null);

    this.apiService.getEquipos().subscribe({
      next: (equipos) => {
        this.equiposSubject.next(equipos);
        this.setLoading(false);
      },
      error: (error) => {
        this.setError(error.message);
        this.setLoading(false);
        console.log('Error loading equipos:', error);
      },
    });
  }
  //obtener todos los equipos
  getEquipos(): Observable<Equipos[]> {
    return this.equipos$;
  }
  //obtener equipo por id
  getEquipoById(id: number): Observable<Equipos> {
    let obtenerEquipos: Observable<Equipos> = this.apiService.getEquiposById(id).pipe(
      catchError((error) => {
        this.setError(error.message);
        return throwError(() => error);
      })
    );
    console.log("Variable para obtener equipos",obtenerEquipos);
    return obtenerEquipos;
  }
  getJugadoresByEquipoId(equipoId: number): Observable<Jugadores[]> {
    return this.apiService.getJugadoresByEquipoId(equipoId).pipe(
      catchError((error) => {
        this.setError(error.message);
        return throwError(() => error);
      })
    );
  }
  // Crear nuevo equipo
  createEquipo(equipo: Omit<Equipos, 'id'>): Observable<Equipos> {
    // Lógica para crear un nuevo equipo (a implementar)
    this.setLoading(true);
    this.setError(null);

    return this.apiService.createEquipo(equipo).pipe(
      tap(newEquipo => {
        const currentEquipos = this.equiposSubject.value;
        this.equiposSubject.next([...currentEquipos, newEquipo]);
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setError(error.message);
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }
  // Actualizar equipo
  updateEquipo(id: number, equipo: Partial<Omit<Equipos, 'id'>>): Observable<Equipos> {
   
    this.setLoading(true);
    this.setError(null);

    return this.apiService.updateEquipo(id, equipo).pipe(
      tap(updatedEquipo => {
        const currentEquipos = this.equiposSubject.value;
        const index = currentEquipos.findIndex(e => Number(e.id) === id);
        if (index !== -1) {
          currentEquipos[index] = updatedEquipo;
          this.equiposSubject.next([...currentEquipos]);
        }
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setError(error.message);
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }
  // Eliminar equipo
  deleteEquipo(id: number): Observable<boolean> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.deleteEquipo(id).pipe(
      tap(() => {
        const currentEquipos = this.equiposSubject.value;
        const updatedEquipos = currentEquipos.filter(e => Number(e.id) !== id);
        this.equiposSubject.next([...updatedEquipos]);
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setError(error.message);
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  searchEquipos(query: string): Equipos[] {
    const equipos = this.equiposSubject.value;
    const lowerQuery = query.toLowerCase();

    return equipos.filter(equipo => 
      equipo.nombre.toLowerCase().includes(lowerQuery) ||
      equipo.ciudad.toLowerCase().includes(lowerQuery) ||
      equipo.estadio.toLowerCase().includes(lowerQuery)
    );
  }
  
  refreshEquipos(): void {
    this.loadEquipos();
  }

  isLoading(): boolean {
    return this.loadingSubject.value;
  }

  getLastError(): string | null {
    return this.errorSubject.value;
  }

  clearError(): void {
    this.setError(null);
  }

  private setLoading(loading: boolean): void {
    this.loadingSubject.next(loading);
  }

  private setError(error: string | null): void {
    this.errorSubject.next(error);
  }
}
