import { Component, OnDestroy, OnInit } from '@angular/core';
import { Router, RouterLink } from '@angular/router';
import { Equipos } from '../../interfaces/equipos.interface';
import { Subscription } from 'rxjs';
import { EquiposService } from '../../services/equipos.service';
import { Jugadores } from '../../interfaces/jugadores.interface';
import { JugadoresService } from '../../services/jugadores.service';
import { Partidos } from '../../interfaces/partidos.interface';
import { PartidosService } from '../../services/partidos.service';

@Component({
  selector: 'app-home',
  imports: [RouterLink],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent implements OnInit, OnDestroy {
  
  searchQuery: string = '';
  equipos: Equipos[] = [];
  jugadores: Jugadores[] = [];
  partidos: Partidos[] = [];
  filteredPartidos: Partidos[] = [];
  filteredEquipos: Equipos[] = [];
  filteredJugadores: Jugadores[] = [];
  loading: boolean = false;
  errors: string | null = null;
  private subscription: Subscription = new Subscription();
  constructor(
    private EquiposService: EquiposService,
    private JugadoresService: JugadoresService,
    private PartidosService: PartidosService
  ) {}
  
  
  ngOnInit(): void {
      // Lógica de inicialización si es necesario
      // Suscribirse a los observables del servicio
    this.subscription.add(
      this.EquiposService.equipos$.subscribe(equipos => {
        this.equipos = equipos;
        this.filteredEquipos = equipos;
      })
    );

    this.subscription.add(
      this.JugadoresService.jugadores$.subscribe(jugadores => {
        this.jugadores = jugadores;
        this.filteredJugadores = jugadores;
      })
    );

    this.subscription.add(
      this.PartidosService.partidos$.subscribe(partidos => {
        this.partidos = partidos;
        this.filteredPartidos = partidos;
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
}
