import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Jugadores } from '../../../interfaces/jugadores.interface';
import { JugadoresService } from '../../../services/jugadores.service';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.css',
})
export class DetailComponent implements OnInit, OnDestroy {
  Jugador: Jugadores | undefined;
  equipoNombre: string = 'Cargando...';
  id: number = 0;
  loading = false;
  error: string | null = null;
  private subscription: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private jugadoresService: JugadoresService,
    private router: Router
  ) {}

  ngOnInit(): void {
    const idParam = this.route.snapshot.paramMap.get('id');
    if (idParam) {
      this.id = +idParam;
      this.loadJugador();
    }
  }

  getBadgeClass(posicion: string): string {
    const posicionLower = posicion.toLowerCase();
    
    if (posicionLower.includes('portero') || posicionLower.includes('arquero')) {
      return 'bg-danger text-white m-2';
    } else if (posicionLower.includes('defensa')) {
      return 'bg-primary text-white m-2';
    } else if (posicionLower.includes('mediocampista') || posicionLower.includes('centrocampista')) {
      return 'bg-success text-white m-2';
    } else if (posicionLower.includes('delantero')) {
      return 'bg-warning text-dark m-2';
    } else {
      return 'bg-secondary text-white m-2';
    }
  }

  private loadJugador(): void {
    this.loading = true;
    this.error = null;
    
    this.jugadoresService.getJugadorById(this.id).subscribe({
      next: (jugador) => {
        this.Jugador = jugador;
        this.loading = false;
        // Cargar el nombre del equipo
        this.loadEquipoNombre(jugador.equipoId);
      },
      error: (error) => {
        this.error = error.message;
        this.loading = false;
        console.error('Error cargando jugador:', error);
      }
    });
  }

  private loadEquipoNombre(equipoId: number): void {
    this.subscription.add(
      this.jugadoresService.getEquipoNombre(equipoId).subscribe({
        next: (nombre) => {
          this.equipoNombre = nombre;
        },
        error: (error) => {
          console.error('Error cargando nombre del equipo:', error);
          this.equipoNombre = 'Equipo no disponible';
        }
      })
    );
  }

  onDeleteJugador(): void {
    if (this.Jugador && confirm('¿Está seguro de que desea eliminar este jugador?')) {
      this.loading = true;
      this.error = null;
      
      this.jugadoresService.deleteJugador(this.Jugador.id).subscribe({
        next: () => {
          alert('Jugador eliminado exitosamente');
          this.router.navigate(['/jugadores']);
        },
        error: (error) => {
          this.error = error.message;
          this.loading = false;
          alert(`Error al eliminar el jugador: ${error.message}`);
        }
      });
    }
  }

  onClearError(): void {
    this.error = null;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}