import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription, switchMap } from 'rxjs';
import { Partidos } from '../../../interfaces/partidos.interface';
import { PartidosService } from '../../../services/partidos.service';

@Component({
  selector: 'app-detail',
  standalone: true,
  imports: [CommonModule, RouterLink],
  templateUrl: './detail.component.html',
  styleUrl: './detail.component.css'
})
export class DetailComponent implements OnInit, OnDestroy {
  partido: Partidos | null = null;
  loading: boolean = false;
  error: string | null = null;
  equipoLocalNombre: string = 'Cargando...';
  equipoVisitanteNombre: string = 'Cargando...';
  
  private subscription: Subscription = new Subscription();

  constructor(
    private route: ActivatedRoute,
    private router: Router,
    private partidosService: PartidosService
  ) {}

  ngOnInit(): void {
    this.loadPartido();
  }

  loadPartido(): void {
    this.loading = true;
    this.error = null;

    this.subscription.add(
      this.route.params.pipe(
        switchMap(params => {
          const id = +params['id'];
          return this.partidosService.getPartidoById(id);
        })
      ).subscribe({
        next: (partido) => {
          this.partido = partido;
          this.loadNombresEquipos();
          this.loading = false;
        },
        error: (error) => {
          this.error = error.message;
          this.loading = false;
          console.error('Error loading partido:', error);
        }
      })
    );
  }

  loadNombresEquipos(): void {
    if (this.partido) {
      this.subscription.add(
        this.partidosService.getEquipoNombre(this.partido.equipoLocalId)
          .subscribe(nombre => this.equipoLocalNombre = nombre)
      );

      this.subscription.add(
        this.partidosService.getEquipoNombre(this.partido.equipoVisitanteId)
          .subscribe(nombre => this.equipoVisitanteNombre = nombre)
      );
    }
  }

  onDelete(): void {
    if (this.partido && confirm('¿Estás seguro de que quieres eliminar este partido?')) {
      this.partidosService.deletePartido(this.partido.id).subscribe({
        next: () => {
          alert('Partido eliminado correctamente');
          this.router.navigate(['/partidos']);
        },
        error: (error) => {
          alert('Error al eliminar el partido: ' + error.message);
        }
      });
    }
  }

  getResultado(): string {
    if (!this.partido) return '';
    
    if (this.partido.golesLocal > this.partido.golesVisitante) {
      return `Victoria de ${this.equipoLocalNombre}`;
    } else if (this.partido.golesLocal < this.partido.golesVisitante) {
      return `Victoria de ${this.equipoVisitanteNombre}`;
    } else {
      return 'Empate';
    }
  }

  getResultadoClass(): string {
    if (!this.partido) return '';
    
    if (this.partido.golesLocal > this.partido.golesVisitante) {
      return 'text-success';
    } else if (this.partido.golesLocal < this.partido.golesVisitante) {
      return 'text-danger';
    } else {
      return 'text-warning';
    }
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
