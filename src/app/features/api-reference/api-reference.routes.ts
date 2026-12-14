import { Routes } from '@angular/router';
import { NAV } from './api-configs';
import { ApiSharedComponent } from './shared/api-shared.component';
import { OverviewComponent } from './overview/overview.component';

// Like Vuka's ApiReferenceRoutingModule: every endpoint route reuses one shared
// component and passes its configKey through route data.
export const API_REFERENCE_ROUTES: Routes = [
  { path: '', component: OverviewComponent },
  ...NAV.flatMap(g => g.items.map(i => ({ path: i.route, component: ApiSharedComponent, data: { configKey: i.key } }))),
];
