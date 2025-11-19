import { CommonModule } from '@angular/common';
import { HttpClientModule } from '@angular/common/http';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { ActivatedRoute, Router } from '@angular/router';
import { EquiposService } from '../../../services/equipos.service';

@Component({
  selector: 'app-form.component',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule, RouterLink, HttpClientModule],
  templateUrl: './form.component.html',
  styleUrl: './form.component.css',
})
export class FormComponent implements OnInit {
  equipoForm: FormGroup;
  isEditMode = false;
  loading = false;
  error: string | null = null;
  equipoId: number | null = null;

  constructor(
    private fb: FormBuilder,
    private equipoService: EquiposService,
    private route: ActivatedRoute,
    private router: Router
  ) {
    this.equipoForm = this.crateForm();
  }
  
  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.isEditMode = true;
      this.equipoId = +id;
      this.loadEquipo();
    }
  }

  private crateForm(): FormGroup {
    return this.fb.group({
      nombre: ['', Validators.required],
      ciudad: ['', Validators.required],
      estadio: ['', Validators.required],
      fundacion: ['', Validators.required],
    });
  }

  private loadEquipo(): void {
    if (this.equipoId){
      this.loading = true;
      this.error = null;

      this.equipoService.getEquipoById(this.equipoId).subscribe({
        next: (equipo) => {
          this.equipoForm.patchValue({
            id: equipo.id,
            nombre: equipo.nombre,
            ciudad: equipo.ciudad,
            estadio: equipo.estadio,
            fundacion: equipo.fundacion,

          });
          this.loading = false;
        },
        error: (error) => {
          this.error = 'Error loading equipo data';
          this.loading = false;
          console.error('Error loading equipo:', error);
        },
      });
    }
  }
  
  onSubmit(): void {
    if (this.equipoForm.valid && !this.loading) {
      this.loading = true;
      this.error = null;

      if (this.isEditMode && this.equipoId) {
        this.equipoService.updateEquipo(this.equipoId, this.equipoForm.value).subscribe({
          next: () => {
            this.loading = false;
            this.router.navigate(['/equipos']);
          },
          error: (error) => {
            this.error = error.message;
            this.loading = false;
            console.error(`Error al actualizar el equipo: ${error.message}`);
          }
        });
      } else {
        this.equipoService.createEquipo(this.equipoForm.value).subscribe({
          next: () => {
            alert('Equipo creado con éxito');
            this.router.navigate(['/equipos']);
          },
          error: (error) => {
            this.error = error.message;
            this.loading = false;
            console.error(`Error al crear el equipo: ${error.message}`);
          }
        });
      }
    } else {
      this.markFormGroupTouched();
      alert('Por favor, complete todos los campos requeridos.');
    }
  }

  private markFormGroupTouched(): void {
    Object.keys(this.equipoForm.controls).forEach(key => {
      const control = this.equipoForm.get(key);
      control?.markAsTouched();
    });
  }

  onCancel(): void {
    this.router.navigate(['/equipos']);
  }

  getFieldError(fieldName: string): string {
    const field = this.equipoForm.get(fieldName);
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
    const field = this.equipoForm.get(fieldName);
    return !!(field?.invalid && field?.touched);
  }

  onClearError(): void {
    this.error = null;
  }
}
