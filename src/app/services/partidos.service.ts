import { Injectable } from '@angular/core';
import { BehaviorSubject, catchError, Observable, of, tap, throwError, map } from 'rxjs';
import { Partidos } from '../interfaces/partidos.interface';
import { ApiService } from './api.service';
import { Equipos } from '../interfaces/equipos.interface';

@Injectable({
  providedIn: 'root',
})
export class PartidosService {
  private partidosSubject = new BehaviorSubject<Partidos[]>([]);
  public partidos$ = this.partidosSubject.asObservable();
  private loadingSubject = new BehaviorSubject<boolean>(false);
  public loading$ = this.loadingSubject.asObservable()
  private errorSubject = new BehaviorSubject<string | null>(null);
  public error$ = this.errorSubject.asObservable();

  constructor(private apiService: ApiService) {
    this.loadPartidos();
  }

  private loadPartidos(): void {
    this.setLoading(true);
    this.setError(null);

    this.apiService.getPartidos().subscribe({
      next: (partidos) => {
        this.partidosSubject.next(partidos);
        this.setLoading(false);
      },
      error: (error) => {
        this.setError(error.message);
        this.setLoading(false);
        console.log('Error loading partidos:', error);
      },
    });
  }

  // Obtener nombre del equipo por ID
  getEquipoNombre(equipoId: number): Observable<string> {
  return this.apiService.getEquiposById(equipoId).pipe(
    map(equipo => equipo.nombre),
    catchError(error => {
      console.error('Error obteniendo equipo:', error);
      return of('Equipo no disponible');
    })
  );
}

  //obtener todos los partidos
  getPartidos(): Observable<Partidos[]> {
    return this.partidos$;
  }
  
  //obtener partido por id
  getPartidoById(id: number): Observable<Partidos> {
    let obtenerPartidos: Observable<Partidos> = this.apiService.getPartidosById(id).pipe(
      catchError((error) => {
        this.setError(error.message);
        return throwError(() => error);
      })
    );
    console.log("Variable para obtener partidos",obtenerPartidos);
    return obtenerPartidos;
  }
  
  // Crear nuevo partido
  createPartido(partido: Omit<Partidos, 'id'>): Observable<Partidos> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.createPartido(partido).pipe(
      tap(newPartido => {
        const currentPartidos = this.partidosSubject.value;
        this.partidosSubject.next([...currentPartidos, newPartido]);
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
  updatePartido(id: number, partido: Partial<Omit<Partidos, 'id'>>): Observable<Partidos> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.updatePartido(id, partido).pipe(
      tap(updatedPartido => {
        const currentPartidos = this.partidosSubject.value;
        const index = currentPartidos.findIndex(e => Number(e.id) === id);
        if (index !== -1) {
          currentPartidos[index] = updatedPartido;
          this.partidosSubject.next([...currentPartidos]);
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

  getEquipos(): Observable<Equipos[]> {
    return this.apiService.getEquipos().pipe(
      catchError(error => {
        console.error('Error obteniendo equipos:', error);
        return of([]);
      })
    );
  }

  // Eliminar partido
  deletePartido(id: number): Observable<boolean> {
    this.setLoading(true);
    this.setError(null);

    return this.apiService.deletePartido(id).pipe(
      tap(() => {
        const currentPartidos = this.partidosSubject.value;
        const updatedPartidos = currentPartidos.filter(e => Number(e.id) !== id);
        this.partidosSubject.next([...updatedPartidos]);
        this.setLoading(false);
      }),
      catchError((error) => {
        this.setError(error.message);
        this.setLoading(false);
        return throwError(() => error);
      })
    );
  }

  searchPartidos(query: string): Partidos[] {
    const partidos = this.partidosSubject.value;
    const lowerQuery = query.toLowerCase();

    return partidos.filter(partido => 
      partido.equipoLocalId.toString().toLowerCase().includes(lowerQuery) ||
      partido.equipoVisitanteId.toString().toLowerCase().includes(lowerQuery)
    );
  }
  
  refreshPartidos(): void {
    this.loadPartidos();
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
