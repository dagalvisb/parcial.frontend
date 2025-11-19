import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { JugadoresService } from '../../../services/jugadores.service';
import { EquiposService } from '../../../services/equipos.service';
import { Equipos } from '../../../interfaces/equipos.interface';
import { Subscription } from 'rxjs';

@Component({
  selector: 'app-form.component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, HttpClientModule],
  templateUrl: './form.component.html',
  styleUrl: './form.component.css',
})
export class FormComponent implements OnInit {
  posicionOptions: string[] = ['Portero', 'Defensa', 'Mediocampista', 'Delantero'];
  jugadorForm: FormGroup;
  isEditMode = false;
  loading = false;
  error: string | null = null;
  jugadorId: number | null = null;
  equipos: Equipos[] = [];
  private subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private jugadorService: JugadoresService,
    private equiposService: EquiposService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.jugadorForm = this.crateForm();
  }
  
  ngOnInit(): void {
    this.loadEquipos();
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.jugadorId = +id;
      this.loadJugador();
    }
  }

  private crateForm(): FormGroup {
    return this.fb.group({
      nombre: ['', Validators.required],
      posicion: ['', Validators.required],
      edad: ['', Validators.required],
      equipoId: ['', Validators.required],
    });
  }

   private loadEquipos(): void {
    this.subscription.add(
      this.equiposService.getEquipos().subscribe({
        next: (equipos) => {
          this.equipos = equipos;
        },
        error: (error) => {
          console.error('Error cargando equipos:', error);
          this.error = 'Error al cargar la lista de equipos';
        }
      })
    );
  }

  private loadJugador(): void {
    if (this.jugadorId){
      this.loading = true;
      this.error = null;

      this.jugadorService.getJugadorById(this.jugadorId).subscribe({
        next: (jugador) => {
          this.jugadorForm.patchValue({
            id: jugador.id,
            nombre: jugador.nombre,
            posicion: jugador.posicion,
            edad: jugador.edad,
            equipoId: jugador.equipoId,

          });
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Error loading jugador data';
          this.loading = false;
          console.error('Error loading jugador:', error);
        },
      });
    }
  }
  
  onSubmit(): void {
    if (this.jugadorForm.valid && !this.loading) {
      this.loading = true;
      this.error = null;

      if (this.isEditMode && this.jugadorId) {
        this.jugadorService.updateJugador(this.jugadorId, this.jugadorForm.value).subscribe({
          next: () => {
            this.loading = false;
            this.router.navigate(['/jugadores']);
          },
          error: (error) => {
            this.error = error.message;
            this.loading = false;
            console.error(`Error al actualizar el jugador: ${error.message}`);
          }
        });
      } else {
        this.jugadorService.createJugador(this.jugadorForm.value).subscribe({
          next: () => {
            alert('Jugador creado con éxito');
            this.router.navigate(['/jugadores']);
          },
          error: (error) => {
            this.error = error.message;
            this.loading = false;
            console.error(`Error al crear el jugador: ${error.message}`);
          }
        });
      }
    } else {
      this.markFormGroupTouched();
      alert('Por favor, complete todos los campos requeridos.');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.jugadorForm.controls).forEach(key => {
      const control = this.jugadorForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.router.navigate(['/jugadores']);
  }

  getFieldError(fieldName: string): string {
    const field = this.jugadorForm.get(fieldName);
    if(field?.errors && field.touched) {
      if (field.errors['required']) {
        return `${this.getFieldLabel(fieldName)} es requerido`;
      }
      if (field.errors['minlength']) {
        return `${this.getFieldLabel(fieldName)} debe tener al menos ${field.errors['minlength'].requiredLength} caracteres`;
      }
      if (field.errors['min']) {
        return `${this.getFieldLabel(fieldName)} debe ser mayor a ${field.errors['min'].min}`;
      }
    }
    return '';
  }

  private getFieldLabel(fieldName: string): string {
    const labels: {[key: string]: string} = {
      nombre: 'Nombre',
      ciudad: 'Ciudad',
      estadio: 'Estadio',
      fundacion: 'Fundación',
    };
    return labels[fieldName] || fieldName;
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.jugadorForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }

  onClearError(): void {
    this.error = null;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
