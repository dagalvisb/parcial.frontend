import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, tap, throwError, map } from 'rxjs';
import { Jugadores } from '../interfaces/jugadores.interface';
import { ApiService } from './api.service';

@Injectable({
  providedIn: 'root',
})
export class JugadoresService {
  private jugadoresSubject = new BehaviorSubject<Jugadores[]>([]);
  public jugadores$ = this.jugadoresSubject.asObservable();
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable()
  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.loadJugadores();
  }

  private loadJugadores(): void {
    this.setLoading(true);
    this.setError(null);

    this.apiService.getJugadores().subscribe({
      next: (jugadores) => {
        this.jugadoresSubject.next(jugadores);
        this.setLoading(false);
      },
      error: (error) => {
        this.setError(error.message);
        this.setLoading(false);
        console.log('Error loading jugadores:', error);
      },
    });
  }

  getEquipoNombre(equipoId: number): Observable<string> {
    return this.apiService.getEquiposById(equipoId).pipe(
      map(equipo => equipo.nombre),
      catchError(error => {
        console.error('Error obteniendo equipo:', error);
        return of('Equipo no disponible');
      })
    );
  }

  //obtener todos los jugadores
  getJugadores(): Observable<Jugadores[]> {
    return this.jugadores$;
  }
  
  //obtener jugador por id
  getJugadorById(id: number): Observable<Jugadores> {
    let obtenerJugadores: Observable<Jugadores> = this.apiService.getJugadoresById(id).pipe(
      catchError((error) => {
        this.setError(error.message);
        return throwError(() => error);
      })
    );
    console.log("Variable para obtener jugadores",obtenerJugadores);
    return obtenerJugadores;
  }
  
  // Crear nuevo jugador
  createJugador(jugador: Omit<Jugadores, 'id'>): Observable<Jugadores> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.createJugador(jugador).pipe(
      tap(newJugador => {
        const currentJugadores = this.jugadoresSubject.value;
        this.jugadoresSubject.next([...currentJugadores, newJugador]);
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setError(error.message);
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  // Resto de tus métodos existentes...
  updateJugador(id: number, jugador: Partial<Omit<Jugadores, 'id'>>): Observable<Jugadores> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.updateJugador(id, jugador).pipe(
      tap(updatedJugador => {
        const currentJugadores = this.jugadoresSubject.value;
        const index = currentJugadores.findIndex(e => Number(e.id) === id);
        if (index !== -1) {
          currentJugadores[index] = updatedJugador;
          this.jugadoresSubject.next([...currentJugadores]);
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

  // Eliminar jugador
  deleteJugador(id: number): Observable<boolean> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.deleteJugador(id).pipe(
      tap(() => {
        const currentJugadores = this.jugadoresSubject.value;
        const updatedJugadores = currentJugadores.filter(e => Number(e.id) !== id);
        this.jugadoresSubject.next([...updatedJugadores]);
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setError(error.message);
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  searchJugadores(query: string): Jugadores[] {
    const jugadores = this.jugadoresSubject.value;
    const lowerQuery = query.toLowerCase();

    return jugadores.filter(jugador => 
      jugador.nombre.toLowerCase().includes(lowerQuery) ||
      jugador.posicion.toLowerCase().includes(lowerQuery)
    );
  }
  
  refreshJugadores(): void {
    this.loadJugadores();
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