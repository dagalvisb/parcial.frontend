import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ReactiveFormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { FormComponent } from './form.component';
import { EquiposService } from '../../../services/equipos.service';
import { JugadoresService } from '../../../services/jugadores.service';
import { ActivatedRoute } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { Jugadores } from '../../../interfaces/jugadores.interface';
import { Equipos } from '../../../interfaces/equipos.interface';

describe('FormComponent', () => {
  let component: FormComponent;
  let fixture: ComponentFixture<FormComponent>;
  let jugadoresService: jasmine.SpyObj<JugadoresService>;
  let equiposService: jasmine.SpyObj<EquiposService>;
  let activatedRoute: jasmine.SpyObj<ActivatedRoute>;
  let router: jasmine.SpyObj<Router>;
  let httpClient: jasmine.SpyObj<HttpClient>;

  const mockJugador: Jugadores = {
    id: 1,
    nombre: "jugador1",
    posicion: "Delantero",
    edad: 23,
    equipoId: 2
  };

  const mockEquipos: Equipos[] = [
    {
      id: 1,
      nombre: "tapitas",
      ciudad: "marruecos",
      estadio: "colino",
      fundacion: 1993
    },
    {
      id: 2,
      nombre: "equipo2",
      ciudad: "ciudad2",
      estadio: "estadio2",
      fundacion: 2000
    }
  ];

  beforeEach(async () => {
    const jugadoresServiceSpy = jasmine.createSpyObj('JugadoresService', [
      'getJugadorById', 
      'updateJugador', 
      'createJugador'
    ]);
    
    const equiposServiceSpy = jasmine.createSpyObj('EquiposService', ['getEquipos']);
    const paramMapSpy = jasmine.createSpyObj('ParamMap', ['get']);
    const activatedRouteSpy = jasmine.createSpyObj('ActivatedRoute', [], {
      snapshot: {
        paramMap: paramMapSpy
      }
    });
    const routerSpy = jasmine.createSpyObj('Router', ['navigate']);
    const httpClientSpy = jasmine.createSpyObj('HttpClient', ['get', 'post', 'put', 'delete']);

    await TestBed.configureTestingModule({
      imports: [FormComponent, ReactiveFormsModule],
      providers: [
        { provide: JugadoresService, useValue: jugadoresServiceSpy },
        { provide: EquiposService, useValue: equiposServiceSpy },
        { provide: ActivatedRoute, useValue: activatedRouteSpy },
        { provide: Router, useValue: routerSpy },
        { provide: HttpClient, useValue: httpClientSpy }
      ]
    }).compileComponents();

    fixture = TestBed.createComponent(FormComponent);
    component = fixture.componentInstance;
    jugadoresService = TestBed.inject(JugadoresService) as jasmine.SpyObj<JugadoresService>;
    equiposService = TestBed.inject(EquiposService) as jasmine.SpyObj<EquiposService>;
    activatedRoute = TestBed.inject(ActivatedRoute) as jasmine.SpyObj<ActivatedRoute>;
    router = TestBed.inject(Router) as jasmine.SpyObj<Router>;
    httpClient = TestBed.inject(HttpClient) as jasmine.SpyObj<HttpClient>;

    // Configurar valores por defecto
    equiposService.getEquipos.and.returnValue(of(mockEquipos));
    (activatedRoute.snapshot.paramMap.get as jasmine.Spy).and.returnValue(null);
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  describe('ngOnInit', () => {
    it('should load equipos on initialization', () => {
      // Act
      component.ngOnInit();

      // Assert
      expect(equiposService.getEquipos).toHaveBeenCalled();
      expect(component.equipos).toEqual(mockEquipos);
    });

    it('should set edit mode and load jugador when id is present in route', () => {
      // Arrange
      (activatedRoute.snapshot.paramMap.get as jasmine.Spy).and.returnValue('1');
      jugadoresService.getJugadorById.and.returnValue(of(mockJugador));

      // Act
      component.ngOnInit();

      // Assert
      expect(component.isEditMode).toBeTrue();
      expect(component.jugadorId).toBe(1);
      expect(jugadoresService.getJugadorById).toHaveBeenCalledWith(1);
    });

    it('should not load jugador when no id is present in route', () => {
      // Arrange
      (activatedRoute.snapshot.paramMap.get as jasmine.Spy).and.returnValue(null);

      // Act
      component.ngOnInit();

      // Assert
      expect(component.isEditMode).toBeFalse();
      expect(component.jugadorId).toBeNull();
      expect(jugadoresService.getJugadorById).not.toHaveBeenCalled();
    });
  });

  describe('Form Initialization', () => {
    it('should initialize form with empty values', () => {
      // Act
      component.ngOnInit();

      // Assert
      expect(component.jugadorForm.get('nombre')?.value).toBe('');
      expect(component.jugadorForm.get('posicion')?.value).toBe('');
      expect(component.jugadorForm.get('edad')?.value).toBe('');
      expect(component.jugadorForm.get('equipoId')?.value).toBe('');
    });

    it('should have required validators on all fields', () => {
      // Act
      component.ngOnInit();

      // Assert
      const nombreControl = component.jugadorForm.get('nombre');
      const posicionControl = component.jugadorForm.get('posicion');
      const edadControl = component.jugadorForm.get('edad');
      const equipoIdControl = component.jugadorForm.get('equipoId');

      nombreControl?.setValue('');
      posicionControl?.setValue('');
      edadControl?.setValue('');
      equipoIdControl?.setValue('');

      expect(nombreControl?.valid).toBeFalse();
      expect(posicionControl?.valid).toBeFalse();
      expect(edadControl?.valid).toBeFalse();
      expect(equipoIdControl?.valid).toBeFalse();
    });
  });

  describe('Form Validation', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should validate form as valid when all fields are filled', () => {
      // Arrange
      component.jugadorForm.patchValue({
        nombre: 'Test Player',
        posicion: 'Delantero',
        edad: 25,
        equipoId: 1
      });

      // Assert
      expect(component.jugadorForm.valid).toBeTrue();
    });

    it('should validate form as invalid when any field is empty', () => {
      // Arrange
      component.jugadorForm.patchValue({
        nombre: '',
        posicion: 'Delantero',
        edad: 25,
        equipoId: 1
      });

      // Assert
      expect(component.jugadorForm.valid).toBeFalse();
    });
  });

  describe('onSubmit', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should not submit when form is invalid', () => {
      // Arrange
      component.jugadorForm.patchValue({
        nombre: '',
        posicion: 'Delantero',
        edad: 25,
        equipoId: 1
      });
      const markFormGroupTouchedSpy = spyOn(component as any, 'markFormGroupTouched');
      const alertSpy = spyOn(window, 'alert');

      // Act
      component.onSubmit();

      // Assert
      expect(markFormGroupTouchedSpy).toHaveBeenCalled();
      expect(alertSpy).toHaveBeenCalledWith('Por favor, complete todos los campos requeridos.');
      expect(jugadoresService.createJugador).not.toHaveBeenCalled();
      expect(jugadoresService.updateJugador).not.toHaveBeenCalled();
    });

    it('should create jugador when in create mode and form is valid', () => {
      // Arrange
      component.isEditMode = false;
      component.jugadorForm.patchValue({
        nombre: 'New Player',
        posicion: 'Mediocampista',
        edad: 22,
        equipoId: 1
      });
      jugadoresService.createJugador.and.returnValue(of(mockJugador));
      const alertSpy = spyOn(window, 'alert');

      // Act
      component.onSubmit();

      // Assert
      expect(jugadoresService.createJugador).toHaveBeenCalledWith({
        nombre: 'New Player',
        posicion: 'Mediocampista',
        edad: 22,
        equipoId: 1
      });
      expect(alertSpy).toHaveBeenCalledWith('Jugador creado con éxito');
      expect(router.navigate).toHaveBeenCalledWith(['/jugadores']);
    });

    it('should update jugador when in edit mode and form is valid', () => {
      // Arrange
      component.isEditMode = true;
      component.jugadorId = 1;
      component.jugadorForm.patchValue({
        nombre: 'Updated Player',
        posicion: 'Defensa',
        edad: 26,
        equipoId: 2
      });
      jugadoresService.updateJugador.and.returnValue(of(mockJugador));

      // Act
      component.onSubmit();

      // Assert
      expect(jugadoresService.updateJugador).toHaveBeenCalledWith(1, {
        nombre: 'Updated Player',
        posicion: 'Defensa',
        edad: 26,
        equipoId: 2
      });
      expect(router.navigate).toHaveBeenCalledWith(['/jugadores']);
    });

    it('should handle error when creating jugador fails', () => {
      // Arrange
      component.isEditMode = false;
      component.jugadorForm.patchValue({
        nombre: 'New Player',
        posicion: 'Mediocampista',
        edad: 22,
        equipoId: 1
      });
      const error = new Error('Creation failed');
      jugadoresService.createJugador.and.returnValue(throwError(() => error));
      const consoleSpy = spyOn(console, 'error');

      // Act
      component.onSubmit();

      // Assert
      expect(component.error).toBe('Creation failed');
      expect(component.loading).toBeFalse();
      expect(consoleSpy).toHaveBeenCalledWith('Error al crear el jugador: Creation failed');
    });

    it('should handle error when updating jugador fails', () => {
      // Arrange
      component.isEditMode = true;
      component.jugadorId = 1;
      component.jugadorForm.patchValue({
        nombre: 'Updated Player',
        posicion: 'Defensa',
        edad: 26,
        equipoId: 2
      });
      const error = new Error('Update failed');
      jugadoresService.updateJugador.and.returnValue(throwError(() => error));
      const consoleSpy = spyOn(console, 'error');

      // Act
      component.onSubmit();

      // Assert
      expect(component.error).toBe('Update failed');
      expect(component.loading).toBeFalse();
      expect(consoleSpy).toHaveBeenCalledWith('Error al actualizar el jugador: Update failed');
    });
  });

  describe('Error Handling', () => {
    it('should handle error when loading equipos fails', () => {
      // Arrange
      const error = new Error('Equipos load failed');
      equiposService.getEquipos.and.returnValue(throwError(() => error));
      const consoleSpy = spyOn(console, 'error');

      // Act
      component.ngOnInit();

      // Assert
      expect(component.error).toBe('Error al cargar la lista de equipos');
      expect(consoleSpy).toHaveBeenCalledWith('Error cargando equipos:', error);
    });

    it('should handle error when loading jugador fails', () => {
      // Arrange
      (activatedRoute.snapshot.paramMap.get as jasmine.Spy).and.returnValue('1');
      const error = new Error('Jugador load failed');
      jugadoresService.getJugadorById.and.returnValue(throwError(() => error));
      const consoleSpy = spyOn(console, 'error');

      // Act
      component.ngOnInit();

      // Assert
      expect(component.error).toBe('Error loading jugador data');
      expect(component.loading).toBeFalse();
      expect(consoleSpy).toHaveBeenCalledWith('Error loading jugador:', error);
    });
  });

  describe('Helper Methods', () => {
    beforeEach(() => {
      component.ngOnInit();
    });

    it('should return field error message when field is invalid and touched', () => {
      // Arrange
      const nombreControl = component.jugadorForm.get('nombre');
      nombreControl?.setValue('');
      nombreControl?.markAsTouched();

      // Act
      const error = component.getFieldError('nombre');

      // Assert
      expect(error).toBe('Nombre es requerido');
    });

    it('should return empty string when field is valid', () => {
      // Arrange
      const nombreControl = component.jugadorForm.get('nombre');
      nombreControl?.setValue('Test Player');
      nombreControl?.markAsTouched();

      // Act
      const error = component.getFieldError('nombre');

      // Assert
      expect(error).toBe('');
    });

    it('should check if field is invalid', () => {
      // Arrange
      const nombreControl = component.jugadorForm.get('nombre');
      nombreControl?.setValue('');
      nombreControl?.markAsTouched();

      // Act & Assert
      expect(component.isFieldInvalid('nombre')).toBeTrue();
    });

    it('should clear error when onClearError is called', () => {
      // Arrange
      component.error = 'Some error';

      // Act
      component.onClearError();

      // Assert
      expect(component.error).toBeNull();
    });
  });

  describe('Navigation', () => {
    it('should navigate to jugadores list when onCancel is called', () => {
      // Act
      component.onCancel();

      // Assert
      expect(router.navigate).toHaveBeenCalledWith(['/jugadores']);
    });
  });

  describe('Component Lifecycle', () => {
    it('should unsubscribe from subscriptions on destroy', () => {
      // Arrange
      component.ngOnInit();
      const unsubscribeSpy = spyOn(component['subscription'], 'unsubscribe');

      // Act
      component.ngOnDestroy();

      // Assert
      expect(unsubscribeSpy).toHaveBeenCalled();
    });
  });

  describe('Position Options', () => {
    it('should have correct position options', () => {
      // Assert
      expect(component.posicionOptions).toEqual([
        'Portero',
        'Defensa',
        'Mediocampista',
        'Delantero'
      ]);
    });
  });

  describe('Form Population in Edit Mode', () => {
    it('should populate form with jugador data when loading jugador', () => {
      // Arrange
      (activatedRoute.snapshot.paramMap.get as jasmine.Spy).and.returnValue('1');
      jugadoresService.getJugadorById.and.returnValue(of(mockJugador));

      // Act
      component.ngOnInit();

      // Assert
      expect(component.jugadorForm.get('nombre')?.value).toBe('jugador1');
      expect(component.jugadorForm.get('posicion')?.value).toBe('Delantero');
      expect(component.jugadorForm.get('edad')?.value).toBe(23);
      expect(component.jugadorForm.get('equipoId')?.value).toBe(2);
    });
  });
});