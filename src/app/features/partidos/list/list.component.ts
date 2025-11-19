
import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Partidos } from '../../../interfaces/partidos.interface';
import { PartidosService } from '../../../services/partidos.service';
import { Subscription, Observable } from 'rxjs';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './list.component.html',
  styleUrl: './list.component.css',
})
export class ListComponent implements OnInit, OnDestroy {
  searchQuery: string = '';
  partidos: Partidos[] = [];
  filteredPartidos: Partidos[] = [];
  loading: boolean = false;
  errors: string | null = null;
  equiposNombres: Map<number, string> = new Map();
  
  private subscription: Subscription = new Subscription();
  
  constructor(public partidosService: PartidosService) {}

  ngOnInit(): void {
    this.subscription.add(
      this.partidosService.partidos$.subscribe(partidos => {
        this.partidos = partidos;
        this.filteredPartidos = partidos;
        // Cargar nombres de equipos para todos los partidos
        this.cargarNombresEquipos(partidos);
      })
    );

    this.subscription.add(
      this.partidosService.loading$.subscribe(loading => {
        this.loading = loading;
      })
    );

    this.subscription.add(
      this.partidosService.error$.subscribe(error => {
        this.errors = error;
      })
    );
  }

  // Método para cargar todos los nombres de equipos
  private cargarNombresEquipos(partidos: Partidos[]): void {
    const equiposIds = new Set<number>();
    
    // Recolectar todos los IDs únicos de equipos
    partidos.forEach(partido => {
      equiposIds.add(partido.equipoLocalId);
      equiposIds.add(partido.equipoVisitanteId);
    });

    // Obtener nombres para cada equipo
    equiposIds.forEach(equipoId => {
      if (!this.equiposNombres.has(equipoId)) {
        this.partidosService.getEquipoNombre(equipoId).subscribe(nombre => {
          this.equiposNombres.set(equipoId, nombre);
        });
      }
    });
  }

  // Métodos para obtener nombres desde el mapa
  getNombreLocal(equipoId: number): string {
    return this.equiposNombres.get(equipoId) || 'Cargando...';
  }

  getNombreVisitante(equipoId: number): string {
    return this.equiposNombres.get(equipoId) || 'Cargando...';
  }

  ngOnDestroy(): void {
    this.subscription?.unsubscribe();
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.filteredPartidos = this.partidosService.searchPartidos(this.searchQuery);
    } else {
      this.filteredPartidos = this.partidos;
    }
  }

  onClearSearch(): void {
    this.searchQuery = '';
    this.filteredPartidos = this.partidos;
  }

  onDeletePartido(id: number): void {
    this.partidosService.deletePartido(id).subscribe({
      next: () => {
        alert(`Partido eliminado correctamente.`);
      },
      error: (error) => {
        console.error(`Error al eliminar el partido: ${error.message}`);
      }
    });
  }
}