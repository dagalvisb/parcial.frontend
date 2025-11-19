import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpErrorResponse } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError, map } from 'rxjs';
import { Equipos } from '../interfaces/equipos.interface';
import { Jugadores } from '../interfaces/jugadores.interface';
import { Partidos } from '../interfaces/partidos.interface';
import { API_CONFIG } from './api.config';

@Injectable({
  providedIn: 'root',
})
export class ApiService {
  private baseUrl = API_CONFIG.baseUrl;
  private httpOptions = {
    headers: new HttpHeaders(API_CONFIG.headers)
  };

  constructor(private http: HttpClient) {}
  //Get api equipos
  getEquipos(): Observable<Equipos[]> {
    return this.http.get<Equipos[]>(`${this.baseUrl}/Equipo/ListaEquipos`, this.httpOptions)
      .pipe(
        map(Equipos => Equipos.map(Equipos => ({...Equipos}))),
        catchError(this.handleError)
      );
  }
  //Get api jugadores
  getJugadores(): Observable<Jugadores[]> {
    return this.http.get<Jugadores[]>(`${this.baseUrl}/Jugador/ListaJugadores`, this.httpOptions)
      .pipe(
        map(Jugadores => Jugadores.map(Jugadores => ({...Jugadores}))),
        catchError(this.handleError)
      );
  }

  //Get api jugadores by equipo id
  getJugadoresByEquipoId(equipoId: number): Observable<Jugadores[]> {
    return this.http.get<Jugadores[]>(`${this.baseUrl}/Equipo/jugadoresEquipo/${equipoId}`, this.httpOptions)
      .pipe(
        catchError(this.handleError)
      );
  }
  //Get api partidos
  getPartidos(): Observable<Partidos[]> {
    return this.http.get<Partidos[]>(`${this.baseUrl}/Partido/ListaPartidos`, this.httpOptions)
      .pipe(
        map(Partidos => Partidos.map(Partidos => ({...Partidos}))),
        catchError(this.handleError)
      );
  }
  //Get api equipos by id
  getEquiposById(id: number): Observable<Equipos> {
    return this.http.get<Equipos>(`${this.baseUrl}/Equipo/verEquipos?id=${id}`, this.httpOptions)
      .pipe(
        map(Equipo => ({...Equipo})),
        catchError(this.handleError)
      );
  }
  //Get api jugadores by id
  getJugadoresById(id: number): Observable<Jugadores> {
    return this.http.get<Jugadores>(`${this.baseUrl}/Jugador/verJugadores?id=${id}`, this.httpOptions)
      .pipe(
        map(Jugador => ({...Jugador})),
        catchError(this.handleError)
      );
  }
  //Get api partidos by id
  getPartidosById(id: number): Observable<Partidos> {
    return this.http.get<Partidos>(`${this.baseUrl}/Partido/verPartidos?id=${id}`, this.httpOptions)
      .pipe(
        map(Partido => ({...Partido})),
        catchError(this.handleError)
      );
  }
  //Create api equipo
  createEquipo(equipo: Omit<Equipos, 'id'>): Observable<Equipos> {
    const EquipoToSend = {
      ...equipo,
      id: 0
    };
    console.log('Datos enviados para crear equipo:', EquipoToSend);
    return this.http.post<Equipos>(`${this.baseUrl}/Equipo/CrearEquipo`, EquipoToSend, this.httpOptions)
      .pipe(
        map(newEquipo => ({...newEquipo})),
        catchError(this.handleError)
      );
  }
  //Create api jugador
  createJugador(jugador: Omit<Jugadores, 'id'>): Observable<Jugadores> {
    const JugadorToSend = {
      ...jugador,
      id: 0
    };
    console.log('Datos enviados para crear jugador:', JugadorToSend);
    return this.http.post<Jugadores>(`${this.baseUrl}/Jugador/CrearJugador`, JugadorToSend, this.httpOptions)
      .pipe(
        map(newJugador => ({...newJugador})),
        catchError(this.handleError)
      );
  }
  //Create api partido
  createPartido(partido: Omit<Partidos, 'id'>): Observable<Partidos> {
    const PartidoToSend = {
      ...partido,
      id: 0
    };
    console.log('Datos enviados para crear partido:', PartidoToSend);
    return this.http.post<Partidos>(`${this.baseUrl}/Partido/CrearPartido`, PartidoToSend, this.httpOptions)
      .pipe(
        map(newPartido => ({...newPartido})),
        catchError(this.handleError)
      );
  }
  //Update api equipo
  updateEquipo(id: number, equipo: Partial<Omit<Equipos, 'id'>>): Observable<Equipos> {
    const EquipoToSend = {
      ...equipo,
      id: id
    };
    console.log('Datos enviados para actualizar equipo:', EquipoToSend);
    return this.http.put<Equipos>(`${this.baseUrl}/Equipo/EditarEquipo?id=${id}`, EquipoToSend, this.httpOptions)
      .pipe(
        map(updatedEquipo => ({...updatedEquipo})),
        catchError(this.handleError)
      );
  }
  //Update api jugador
  updateJugador(id: number, jugador: Partial<Omit<Jugadores, 'id'>>): Observable<Jugadores> {
    const JugadorToSend = {
      ...jugador,
      id: id
    };
    console.log('Datos enviados para actualizar jugador:', JugadorToSend);
    return this.http.put<Jugadores>(`${this.baseUrl}/Jugador/EditarJugador?id=${id}`, JugadorToSend, this.httpOptions)
      .pipe(
        map(updatedJugador => ({...updatedJugador})),
        catchError(this.handleError)
      );
  }
  //Update api partido
  updatePartido(id: number, partido: Partial<Omit<Partidos, 'id'>>): Observable<Partidos> {
    const PartidoToSend = { 
      ...partido,
      id: id
    };
    console.log('Datos enviados para actualizar partido:', PartidoToSend);
    return this.http.put<Partidos>(`${this.baseUrl}/Partido/EditarPartido?id=${id}`, PartidoToSend, this.httpOptions)
      .pipe(
        map(updatedPartido => ({...updatedPartido})),
        catchError(this.handleError)
      );
  }
  //Delete api equipo
  deleteEquipo(id: number): Observable<boolean> {
    return this.http.delete(`${this.baseUrl}/Equipo/EliminarEquipo?id=${id}`, this.httpOptions)
      .pipe(
        map(() => true),
        catchError(this.handleError)
      );
  }
  //Delete api jugador
  deleteJugador(id: number): Observable<boolean> {
    return this.http.delete(`${this.baseUrl}/Jugador/EliminarJugador?id=${id}`, this.httpOptions)
      .pipe(
        map(() => true),
        catchError(this.handleError)
      );
  }
  //Delete api partido
  deletePartido(id: number): Observable<boolean> {
    return this.http.delete(`${this.baseUrl}/Partido/EliminarPartido?id=${id}`, this.httpOptions)
      .pipe(
        map(() => true),
        catchError(this.handleError)
      );
  }

  private handleError(error: HttpErrorResponse): Observable<never> {
    let errorMessage = 'Ha ocurrido un error desconocido';
    
    if (error.error instanceof ErrorEvent) {
      // Error del lado del cliente
      errorMessage = `Error: ${error.error.message}`;
    } else {
      // Error del lado del servidor
      switch (error.status) {
        case 400:
          errorMessage = 'Solicitud incorrecta. Verifique los datos enviados.';
          break;
        case 401:
          errorMessage = 'No autorizado. Inicie sesión nuevamente.';
          break;
        case 403:
          errorMessage = 'Acceso denegado. No tiene permisos para realizar esta acción.';
          break;
        case 404:
          errorMessage = 'Recurso no encontrado.';
          break;
        case 409:
          errorMessage = 'Conflicto. El recurso ya existe o está en uso.';
          break;
        case 422:
          errorMessage = 'Datos de entrada inválidos.';
          break;
        case 500:
          errorMessage = 'Error interno del servidor. Intente nuevamente más tarde.';
          break;
        case 0:
          errorMessage = 'No se pudo conectar con el servidor. Verifique su conexión a internet.';
          break;
        default:
          errorMessage = `Error del servidor: ${error.status} - ${error.statusText}`;
      }
    }

    console.error('Error en API:', error);
    return throwError(() => new Error(errorMessage));
  }
}
