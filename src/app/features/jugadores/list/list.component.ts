

import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Subscription, forkJoin } from 'rxjs';
import { map } from 'rxjs/operators';
import { Jugadores } from '../../../interfaces/jugadores.interface';
import { JugadoresService } from '../../../services/jugadores.service';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './list.component.html',
  styleUrl: './list.component.css',
})
export class ListComponent implements OnInit, OnDestroy {
  jugadores: Jugadores[] = [];
  filteredJugadores: Jugadores[] = [];
  equipoNombres: { [key: number]: string } = {}; // Diccionario para nombres de equipos
  searchQuery: string = '';
  searchTipoJugador: string = '';
  loading = false;
  error: string | null = null;
  private subscription: Subscription = new Subscription();

  constructor(private jugadoresService: JugadoresService) {}

  ngOnInit(): void {
    // Suscribirse a los jugadores
    this.subscription.add(
      this.jugadoresService.getJugadores().subscribe(jugadores => {
        this.jugadores = jugadores;
        this.filteredJugadores = jugadores;
        this.cargarNombresEquipos(jugadores); 
      })
    );

    // Suscribirse al estado de carga
    this.subscription.add(
      this.jugadoresService.loading$.subscribe(loading => {
        this.loading = loading;
      })
    );

    // Suscribirse a los errores
    this.subscription.add(
      this.jugadoresService.error$.subscribe(error => {
        this.error = error;
      })
    );
  }

  getBadgeClass(posicion: string): string {
  const posicionLower = posicion.toLowerCase();
  
    if (posicionLower.includes('portero') || posicionLower.includes('arquero')) {
      return 'bg-danger';
    } else if (posicionLower.includes('defensa')) {
      return 'bg-primary';
    } else if (posicionLower.includes('mediocampista') || posicionLower.includes('centrocampista')) {
      return 'bg-success';
    } else if (posicionLower.includes('delantero')) {
      return 'bg-warning text-dark';
    } else {
      return 'bg-secondary';
    }
  }

  public cargarNombresEquipos(jugadores: Jugadores[]): void {
    const equipoIds = [...new Set(jugadores.map(j => j.equipoId))]; // IDs únicos
    
    if (equipoIds.length === 0) return;

    const requests = equipoIds.map(equipoId => 
      this.jugadoresService.getEquipoNombre(equipoId).pipe(
        map(nombre => ({ equipoId, nombre }))
      )
    );

    forkJoin(requests).subscribe({
      next: (resultados) => {
        resultados.forEach(resultado => {
          this.equipoNombres[resultado.equipoId] = resultado.nombre;
        });
      },
      error: (error) => {
        console.error('Error cargando nombres de equipos:', error);
      }
    });
  }


  // Método para obtener el nombre del equipo desde el diccionario
  getEquipoNombre(equipoId: number): string {
    return this.equipoNombres[equipoId] || 'Cargando...';
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.filteredJugadores = this.jugadoresService.searchJugadores(this.searchQuery);
    } else {
      this.filteredJugadores = this.jugadores;
    }
  }

  onClearSearch(): void {
    this.searchQuery = '';
    this.searchTipoJugador = '';
    this.filteredJugadores = this.jugadores;
  }

  onDeleteJugador(id: number): void {
    if (confirm('¿Está seguro de que desea eliminar este jugador?')) {
      this.jugadoresService.deleteJugador(id).subscribe({
        next: () => {
          alert('Jugador eliminado exitosamente');
        },
        error: (error) => {
          alert(`Error al eliminar el producto: ${error.message}`);
        }
      });
    }
  }

  onRefresh(): void {
    this.jugadoresService.refreshJugadores();
   
  }

  onClearError(): void {
    this.jugadoresService.clearError();
  }
}
