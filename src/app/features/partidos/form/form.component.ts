import { CommonModule } from '@angular/common';
import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormBuilder, FormGroup, Validators, ReactiveFormsModule } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';
import { Subscription } from 'rxjs';
import { Partidos } from '../../../interfaces/partidos.interface';
import { PartidosService } from '../../../services/partidos.service';

@Component({
  selector: 'app-form',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink],
  templateUrl: './form.component.html',
  styleUrl: './form.component.css'
})
export class FormComponent implements OnInit, OnDestroy {
  partidoForm: FormGroup;
  isEditMode: boolean = false;
  loading: boolean = false;
  error: string | null = null;
  partidoId: number | null = null;
  equipos: any[] = [];
  loadingEquipos: boolean = false;
  
  private subscription: Subscription = new Subscription();

  constructor(
    private fb: FormBuilder,
    private route: ActivatedRoute,
    private router: Router,
    private partidosService: PartidosService
  ) {
    this.partidoForm = this.createForm();
  }

  ngOnInit(): void {
    this.loadEquipos();
    this.checkEditMode();
  }

  createForm(): FormGroup {
    return this.fb.group({
      fecha: ['', [Validators.required]],
      equipoLocalId: ['', [Validators.required, Validators.min(1)]],
      equipoVisitanteId: ['', [Validators.required, Validators.min(1)]],
      golesLocal: [0, [Validators.required, Validators.min(0)]],
      golesVisitante: [0, [Validators.required, Validators.min(0)]]
    }, { validators: this.equiposDiferentesValidator });
  }

  // Validador personalizado para asegurar que los equipos sean diferentes
  equiposDiferentesValidator(form: FormGroup) {
    const equipoLocalId = form.get('equipoLocalId')?.value;
    const equipoVisitanteId = form.get('equipoVisitanteId')?.value;
    
    if (equipoLocalId && equipoVisitanteId && equipoLocalId === equipoVisitanteId) {
      return { mismosEquipos: true };
    }
    return null;
  }

  loadEquipos(): void {
    this.loadingEquipos = true;
    this.subscription.add(
      this.partidosService.getEquipos().subscribe({
        next: (equipos) => {
          this.equipos = equipos;
          this.loadingEquipos = false;
        },
        error: (error) => {
          this.error = 'Error al cargar la lista de equipos';
          this.loadingEquipos = false;
          console.error('Error loading equipos:', error);
        }
      })
    );
  }

  checkEditMode(): void {
    this.subscription.add(
      this.route.params.subscribe(params => {
        const id = params['id'];
        if (id) {
          this.isEditMode = true;
          this.partidoId = +id;
          this.loadPartidoForEdit();
        }
      })
    );
  }

  loadPartidoForEdit(): void {
    if (this.partidoId) {
      this.loading = true;
      this.subscription.add(
        this.partidosService.getPartidoById(this.partidoId).subscribe({
          next: (partido) => {
            this.patchFormValues(partido);
            this.loading = false;
          },
          error: (error) => {
            this.error = error.message;
            this.loading = false;
          }
        })
      );
    }
  }

  patchFormValues(partido: Partidos): void {
    // Formatear fecha para el input datetime-local
    const fecha = new Date(partido.fecha);
    const fechaFormateada = fecha.toISOString().slice(0, 16);
    
    this.partidoForm.patchValue({
      fecha: fechaFormateada,
      equipoLocalId: partido.equipoLocalId,
      equipoVisitanteId: partido.equipoVisitanteId,
      golesLocal: partido.golesLocal,
      golesVisitante: partido.golesVisitante
    });
  }

  onSubmit(): void {
    if (this.partidoForm.valid) {
      this.loading = true;
      this.error = null;

      const partidoData = this.partidoForm.value;
      
      // Convertir fecha string a Date object
      partidoData.fecha = new Date(partidoData.fecha);

      const operation = this.isEditMode && this.partidoId
        ? this.partidosService.updatePartido(this.partidoId, partidoData)
        : this.partidosService.createPartido(partidoData);

      this.subscription.add(
        operation.subscribe({
          next: (partido) => {
            this.loading = false;
            const message = this.isEditMode 
              ? 'Partido actualizado correctamente' 
              : 'Partido creado correctamente';
            alert(message);
            this.router.navigate(['/partidos']);
          },
          error: (error) => {
            this.loading = false;
            this.error = error.message;
          }
        })
      );
    } else {
      this.markFormGroupTouched();
    }
  }

  markFormGroupTouched(): void {
    Object.keys(this.partidoForm.controls).forEach(key => {
      const control = this.partidoForm.get(key);
      control?.markAsTouched();
    });
  }

  onReset(): void {
    if (this.isEditMode && this.partidoId) {
      this.loadPartidoForEdit();
    } else {
      this.partidoForm.reset({
        golesLocal: 0,
        golesVisitante: 0
      });
    }
  }

  isFieldInvalid(fieldName: string): boolean {
    const field = this.partidoForm.get(fieldName);
    return !!(field && field.invalid && (field.dirty || field.touched));
  }

  getFieldError(fieldName: string): string {
    const field = this.partidoForm.get(fieldName);
    if (field?.errors) {
      if (field.errors['required']) return 'Este campo es requerido';
      if (field.errors['min']) return `El valor mínimo es ${field.errors['min'].min}`;
    }
    return '';
  }

  getMismosEquiposError(): boolean {
    return this.partidoForm.errors?.['mismosEquipos'] && 
           this.partidoForm.get('equipoLocalId')?.touched && 
           this.partidoForm.get('equipoVisitanteId')?.touched;
  }

  // Método para deshabilitar equipos en el select opuesto
  isEquipoDisabled(equipoId: number, field: string): boolean {
    const otroField = field === 'equipoLocalId' ? 'equipoVisitanteId' : 'equipoLocalId';
    const otroValor = this.partidoForm.get(otroField)?.value;
    return equipoId === otroValor;
  }

  ngOnDestroy(): void {
    this.subscription.unsubscribe();
  }
}
