import { CommonModule } from '@angular/common';
import { Component, OnDestroy, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { Equipos } from '../../../interfaces/equipos.interface';
import { EquiposService } from '../../../services/equipos.service';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-list',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink],
  templateUrl: './list.component.html',
  styleUrl: './list.component.css',
})
export class ListComponent implements OnInit, OnDestroy {
  searchQuery: string = '';
  equipos: Equipos[] = [];
  filteredEquipos: Equipos[] = [];
  loading: boolean = false;
  errors: string | null = null;
  private subscription: Subscription = new Subscription();
  constructor(private EquiposService: EquiposService) {}

  ngOnInit(): void {
    // Lógica de inicialización si es necesario
    // Suscribirse a los observables del servicio
    this.subscription.add(
      this.EquiposService.equipos$.subscribe(equipos => {
        this.equipos = equipos;
        this.filteredEquipos = equipos;
      })
    );
    // Suscribirse al estado de carga y errores
    this.subscription.add(
      this.EquiposService.loading$.subscribe(loading => {
        this.loading = loading;
      })
    );

    this.subscription.add(
      this.EquiposService.error$.subscribe(error => {
        this.errors = error;
      })
    );
  }

  ngOnDestroy(): void {
    // Lógica de limpieza si es necesario
    this.subscription.unsubscribe();
  }

  onSearch(): void {
    if (this.searchQuery.trim()) {
      this.filteredEquipos = this.EquiposService.searchEquipos(this.searchQuery);
    } else {
      this.filteredEquipos = this.equipos;
    }
  }

  onClearSearch(): void {
    this.searchQuery = '';
    this.filteredEquipos = this.equipos;
  }

  onDeleteEquipo(id: number): void {
    // Lógica para eliminar un equipo
    this.EquiposService.deleteEquipo(id).subscribe({
      next: () => {
        alert(`Equipo eliminado correctamente.`);
      },
      error: (error) => {
        console.error(`Error al eliminar el equipo: ${error.message}`);
      }
    });
  }

}
