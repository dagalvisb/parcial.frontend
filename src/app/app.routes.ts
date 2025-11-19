// src/app/app.routes.ts
import { Routes } from '@angular/router';

export const routes: Routes = [
    { path: '', redirectTo: 'home', pathMatch: 'full' },

    {
        path: 'home',
        loadComponent: () =>
            import('./pages/home/home.component').then(c => c.HomeComponent),
    },

    {
        path: 'equipos',
        loadChildren: () =>
            import('./features/equipos/equipos.routes').then(m => m.EQUIPOS_ROUTES),
    },

    {
        path: 'jugadores',
        loadChildren: () =>
            import('./features/jugadores/jugadores.routes').then(m => m.JUGADORES_ROUTES),
    },

    {
        path: 'partidos',
        loadChildren: () =>
            import('./features/partidos/partidos.routes').then(m => m.PARTIDOS_ROUTES),
    },

    // 404 standalone
    {
        path: '**',
        loadComponent: () =>
        import('./pages/not-found/not-found.component').then(m => m.NotFoundComponent),
    }

];
