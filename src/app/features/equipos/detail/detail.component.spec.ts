import { ComponentFixture, TestBed, fakeAsync, tick } from '@angular/core/testing';
import { DetailComponent } from './detail.component';
import { EquiposService } from '../../../services/equipos.service';
import { JugadoresService } from '../../../services/jugadores.service';
import { ActivatedRoute, Router } from '@angular/router';
import { of, throwError } from 'rxjs';
import { RouterTestingModule } from '@angular/router/testing';

// Mocks para las interfaces
const mockEquipo = {
  id: 1,
  nombre: 'Tapitas Fc',
  ciudad: 'cajamarca',
  estadio: 'Maturana',
  fundacion: 1234
};

const mockJugadores = [
  {
    id: 1,
    nombre: 'Jugador 1',
    posicion: 'Delantero',
    edad: 35,
    equipoId: 1
  }
];

// Mock para ActivatedRoute
const mockActivatedRoute = {
  snapshot: {
    paramMap: {
      get: (key: string) => key === 'id' ? '1' : null
    }
  }
};

describe('DetailComponent', () => {
  let component: DetailComponent;
  let fixture: ComponentFixture<DetailComponent>;
  let equipoService: jasmine.SpyObj<EquiposService>;
  let jugadoresService: jasmine.SpyObj<JugadoresService>;
  let router: Router;

  beforeEach(async () => {
    // Crear spies
    const equipoServiceSpy = jasmine.createSpyObj('EquiposService', [
      'getEquipoById',
      'getJugadoresByEquipoId',
      'deleteEquipo'
    ]);

    const jugadoresServiceSpy = jasmine.createSpyObj('JugadoresService', [
      'deleteJugador'
    ]);

    await TestBed.configureTestingModule({
      imports: [
        DetailComponent,
        RouterTestingModule
      ],
      providers: [
        { provide: EquiposService, useValue: equipoServiceSpy },
        { provide: JugadoresService, useValue: jugadoresServiceSpy },
        { provide: ActivatedRoute, useValue: mockActivatedRoute }
      ]
    }).compileComponents();

    // Obtener las instancias de los servicios PRIMERO
    equipoService = TestBed.inject(EquiposService) as jasmine.SpyObj<EquiposService>;
    jugadoresService = TestBed.inject(JugadoresService) as jasmine.SpyObj<JugadoresService>;
    router = TestBed.inject(Router);

    // Configurar mocks por defecto
    equipoService.getEquipoById.and.returnValue(of(mockEquipo));
    equipoService.getJugadoresByEquipoId.and.returnValue(of(mockJugadores));
    equipoService.deleteEquipo.and.returnValue(of({} as any));
    jugadoresService.deleteJugador.and.returnValue(of({} as any));

    // Crear el componente DESPUÉS de configurar los mocks
    fixture = TestBed.createComponent(DetailComponent);
    component = fixture.componentInstance;
  });

  it('should create the component', () => {
    expect(component).toBeTruthy();
  });

  it('should have equipoId set from route after ngOnInit', () => {
    component.ngOnInit();
    expect(component.equipoId).toBe(1);
  });

  it('should call loadEquipoYJugadores on init', () => {
    spyOn(component, 'loadEquipoYJugadores');
    component.ngOnInit();
    expect(component.loadEquipoYJugadores).toHaveBeenCalled();
  });

  describe('getBadgeClass', () => {
    it('should return correct badge class for porteros', () => {
      expect(component.getBadgeClass('Portero')).toBe('bg-danger');
      expect(component.getBadgeClass('Arquero')).toBe('bg-danger');
    });

    it('should return correct badge class for defensas', () => {
      expect(component.getBadgeClass('Defensa')).toBe('bg-primary');
    });

    it('should return correct badge class for mediocampistas', () => {
      expect(component.getBadgeClass('Mediocampista')).toBe('bg-success');
    });

    it('should return correct badge class for delanteros', () => {
      expect(component.getBadgeClass('Delantero')).toBe('bg-warning text-dark');
    });

    it('should return default badge class for unknown positions', () => {
      expect(component.getBadgeClass('Entrenador')).toBe('bg-secondary');
    });
  });

  describe('loadEquipoYJugadores', () => {
    it('should load equipo and jugadores successfully', fakeAsync(() => {
      // Resetear estado para test específico
      component.Equipo = null;
      component.jugadores = [];
      component.loading = false;
      component.error = null;

      // Act
      component.loadEquipoYJugadores();
      
      // Assert - Verificar que se llamó al servicio
      expect(equipoService.getEquipoById).toHaveBeenCalledWith(1);
      
      // Simular el paso del tiempo para las llamadas asíncronas
      tick();
      
      // Verificar resultados finales
      expect(component.Equipo as any).toEqual(mockEquipo);
      expect(component.jugadores as any).toEqual(mockJugadores);
      expect(component.loading).toBeFalse();
      expect(component.error).toBeNull();
    }));

    it('should handle error when loading equipo fails', fakeAsync(() => {
      // Arrange
      const errorMessage = 'Error loading equipo';
      
      // Resetear el spy antes de configurar el error
      equipoService.getEquipoById.calls.reset();
      equipoService.getJugadoresByEquipoId.calls.reset();
      
      equipoService.getEquipoById.and.returnValue(throwError(() => ({ message: errorMessage })));

      // Resetear estado
      component.loading = false;
      component.error = null;

      // Act
      component.loadEquipoYJugadores();
      tick();

      // Assert
      expect(component.loading).toBeFalse();
      expect(equipoService.getJugadoresByEquipoId).not.toHaveBeenCalled();
    }));

    it('should handle error when loading jugadores fails', fakeAsync(() => {
      // Arrange
      // Resetear los spies
      equipoService.getEquipoById.calls.reset();
      equipoService.getJugadoresByEquipoId.calls.reset();
      
      // Configurar éxito para equipo pero error para jugadores
      equipoService.getEquipoById.and.returnValue(of(mockEquipo));
      equipoService.getJugadoresByEquipoId.and.returnValue(
        throwError(() => ({ message: 'Error loading jugadores' }))
      );

      // Resetear estado
      component.loading = false;
      component.error = null;

      // Act
      component.loadEquipoYJugadores();
      tick();

      // Assert
      expect(component.loading).toBeFalse();
      expect(equipoService.getEquipoById).toHaveBeenCalledWith(1);
      expect(equipoService.getJugadoresByEquipoId).toHaveBeenCalledWith(1);
    }));
  });

  describe('onDeleteJugador', () => {
    beforeEach(() => {
      spyOn(window, 'confirm').and.returnValue(true);
    });

    it('should delete jugador when confirmed', () => {
      component.onDeleteJugador(1);
      expect(jugadoresService.deleteJugador).toHaveBeenCalledWith(1);
    });

    it('should not delete jugador when not confirmed', () => {
      (window.confirm as jasmine.Spy).and.returnValue(false);
      component.onDeleteJugador(1);
      expect(jugadoresService.deleteJugador).not.toHaveBeenCalled();
    });
  });

  describe('onDeleteEquipo', () => {
    beforeEach(() => {
      component.Equipo = mockEquipo;
      spyOn(window, 'confirm').and.returnValue(true);
      spyOn(router, 'navigate');
    });

    it('should delete equipo when confirmed', fakeAsync(() => {
      component.onDeleteEquipo();
      tick();
      
      expect(equipoService.deleteEquipo).toHaveBeenCalledWith(1);
    }));

    it('should not delete equipo when not confirmed', () => {
      (window.confirm as jasmine.Spy).and.returnValue(false);
      component.onDeleteEquipo();
      expect(equipoService.deleteEquipo).not.toHaveBeenCalled();
    });

    it('should not delete equipo when Equipo is null', () => {
      component.Equipo = null;
      component.onDeleteEquipo();
      expect(equipoService.deleteEquipo).not.toHaveBeenCalled();
    });
  });

  describe('Navigation methods', () => {
    it('should navigate to edit page on onEdit', () => {
      spyOn(router, 'navigate');
      component.onEdit();
      expect(router.navigate).toHaveBeenCalledWith(['/equipos/editar', 1]);
    });

    it('should navigate back to equipos list on onBack', () => {
      spyOn(router, 'navigate');
      component.onBack();
      expect(router.navigate).toHaveBeenCalledWith(['/equipos']);
    });
  });

  describe('Error handling', () => {
    it('should clear error on onClearError', () => {
      component.error = 'Some error';
      component.onClearError();
      expect(component.error).toBeNull();
    });
  });
});