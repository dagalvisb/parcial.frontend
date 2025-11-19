import { Component, OnInit } from '@angular/core';
import { Equipos } from '../../../interfaces/equipos.interface';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { EquiposService } from '../../../services/equipos.service';
import { CommonModule } from '@angular/common';
import { Jugadores } from '../../../interfaces/jugadores.interface';
import { JugadoresService } from '../../../services/jugadores.service';

@Component({
  selector: 'app-detail',
  imports: [CommonModule, RouterLink],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.css',
})
export class DetailComponent implements OnInit {
  Equipo: Equipos | null = null;
  jugadores: Jugadores[] = [];
  loading = false;
  error: string | null = null;
  equipoId: number;

  constructor(
    private route: ActivatedRoute,
    private equipoService: EquiposService,
    private jugadoresService: JugadoresService,
    private router: Router
  ) {
    this.equipoId = Number(this.route.snapshot.paramMap.get('id'));
  }

  ngOnInit(): void {
    this.loadEquipoYJugadores();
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

  loadEquipoYJugadores(): void {
    this.loading = true;
    this.error = null;

    // Cargar datos del equipo
    this.equipoService.getEquipoById(this.equipoId).subscribe({
      next: (equipo) => {
        this.Equipo = equipo;
        // Ahora cargar los jugadores del equipo
        this.loadJugadores();
      },
      error: (error) => {
        this.error = 'Error cargando datos del equipo';
        this.loading = false;
        console.error('Error:', error);
      }
    });
  }

  loadJugadores(): void {
    this.equipoService.getJugadoresByEquipoId(this.equipoId).subscribe({
      next: (jugadores) => {
        this.jugadores = jugadores;
        this.loading = false;
      },
      error: (error) => {
        this.error = 'Error cargando jugadores del equipo';
        this.loading = false;
        console.error('Error:', error);
      }
    });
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

  onDeleteEquipo(): void {
    if (this.Equipo && confirm('¿Estás seguro de que deseas eliminar este equipo?')) {
      this.loading = true;
      this.error = null;

      this.equipoService.deleteEquipo(this.Equipo.id).subscribe({
        next: () => {
          alert('Equipo eliminado exitosamente.');
          this.router.navigate(['/equipos']);
        },
        error: (error) => {
          this.error = error.message;
          this.loading = false;
          console.log(`Error eliminando equipo: ${error.message}`);
        },
      });
    }
  }

  onClearError(): void {
    this.error = null;
  }

  onEdit(): void {
    this.router.navigate(['/equipos/editar', this.equipoId]);
  }

  onBack(): void {
    this.router.navigate(['/equipos']);
  }
}


