// Mirrors Vuka's API_CONFIGS: one entry per page, each pointing at a Swagger
// spec and the path (and optionally method) to show from it.
export const SWAGGER_URL = 'swapi-swagger.json';

export interface ApiConfig {
  title: string;
  breadcrumbs: { label: string }[];
  swaggerUrl: string;
  filterPath: string;
  method?: string;
}

export interface NavGroup { label: string; items: { key: string; route: string }[] }

const c = (group: string, title: string, filterPath: string, method?: string): ApiConfig => ({
  title,
  breadcrumbs: [{ label: 'API Reference' }, { label: group }, { label: title }],
  swaggerUrl: SWAGGER_URL,
  filterPath,
  method,
});

export const API_CONFIGS: Record<string, ApiConfig> = {
  // ROOT
  root: c('Root', 'API Root', '/'),
  // PEOPLE
  listPeople: c('People', 'List People', '/people/', 'get'),
  getPeopleById: c('People', 'Get Person by ID', '/people/{id}/', 'get'),
  // PLANETS
  listPlanets: c('Planets', 'List Planets', '/planets/', 'get'),
  getPlanetsById: c('Planets', 'Get Planet by ID', '/planets/{id}/', 'get'),
  // FILMS
  listFilms: c('Films', 'List Films', '/films/', 'get'),
  getFilmsById: c('Films', 'Get Film by ID', '/films/{id}/', 'get'),
  // SPECIES
  listSpecies: c('Species', 'List Species', '/species/', 'get'),
  getSpeciesById: c('Species', 'Get Species by ID', '/species/{id}/', 'get'),
  // VEHICLES
  listVehicles: c('Vehicles', 'List Vehicles', '/vehicles/', 'get'),
  getVehiclesById: c('Vehicles', 'Get Vehicle by ID', '/vehicles/{id}/', 'get'),
  // STARSHIPS
  listStarships: c('Starships', 'List Starships', '/starships/', 'get'),
  getStarshipsById: c('Starships', 'Get Starship by ID', '/starships/{id}/', 'get'),
  // WRITE (simulated — SWAPI is read-only)
  createPeople: c('People', 'Create Person', '/people/', 'post'),
  updatePeople: c('People', 'Update Person', '/people/{id}/', 'put'),
  createPlanets: c('Planets', 'Create Planet', '/planets/', 'post'),
  updatePlanets: c('Planets', 'Update Planet', '/planets/{id}/', 'put'),
  createFilms: c('Films', 'Create Film', '/films/', 'post'),
  updateFilms: c('Films', 'Update Film', '/films/{id}/', 'put'),
  createSpecies: c('Species', 'Create Species', '/species/', 'post'),
  updateSpecies: c('Species', 'Update Species', '/species/{id}/', 'put'),
  createVehicles: c('Vehicles', 'Create Vehicle', '/vehicles/', 'post'),
  updateVehicles: c('Vehicles', 'Update Vehicle', '/vehicles/{id}/', 'put'),
  createStarships: c('Starships', 'Create Starship', '/starships/', 'post'),
  updateStarships: c('Starships', 'Update Starship', '/starships/{id}/', 'put'),
};

export const NAV: NavGroup[] = [
  { label: 'Root', items: [{ key: 'root', route: 'root' }] },
  { label: 'People', items: [{ key: 'listPeople', route: 'people-list' }, { key: 'getPeopleById', route: 'people-get' }, { key: 'createPeople', route: 'people-create' }, { key: 'updatePeople', route: 'people-update' }] },
  { label: 'Planets', items: [{ key: 'listPlanets', route: 'planets-list' }, { key: 'getPlanetsById', route: 'planets-get' }, { key: 'createPlanets', route: 'planets-create' }, { key: 'updatePlanets', route: 'planets-update' }] },
  { label: 'Films', items: [{ key: 'listFilms', route: 'films-list' }, { key: 'getFilmsById', route: 'films-get' }, { key: 'createFilms', route: 'films-create' }, { key: 'updateFilms', route: 'films-update' }] },
  { label: 'Species', items: [{ key: 'listSpecies', route: 'species-list' }, { key: 'getSpeciesById', route: 'species-get' }, { key: 'createSpecies', route: 'species-create' }, { key: 'updateSpecies', route: 'species-update' }] },
  { label: 'Vehicles', items: [{ key: 'listVehicles', route: 'vehicles-list' }, { key: 'getVehiclesById', route: 'vehicles-get' }, { key: 'createVehicles', route: 'vehicles-create' }, { key: 'updateVehicles', route: 'vehicles-update' }] },
  { label: 'Starships', items: [{ key: 'listStarships', route: 'starships-list' }, { key: 'getStarshipsById', route: 'starships-get' }, { key: 'createStarships', route: 'starships-create' }, { key: 'updateStarships', route: 'starships-update' }] },
];