import { TestBed } from '@angular/core/testing';
import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { provideRouter } from '@angular/router';
import { Inicio } from './inicio';

const ANIMAIS_MOCK = [
  {
    id: '1',
    name: 'Luna',
    species: 'Canine',
    sex: 'Female',
    size: 'Medium',
    approximateAgeMonths: 24,
    intakeDate: '2026-11-10',
    description: 'Carinhosa e companheira.',
    isVaccinated: true,
    isNeutered: true,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  },
  {
    id: '2',
    name: 'Amora',
    species: 'Canine',
    sex: 'Female',
    size: 'Small',
    approximateAgeMonths: 5,
    intakeDate: '2026-11-16',
    description: 'Filhote alegre e sociável.',
    isVaccinated: true,
    isNeutered: false,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  },
  {
    id: '3',
    name: 'Frajola',
    species: 'Feline',
    sex: 'Male',
    size: 'Medium',
    approximateAgeMonths: 26,
    intakeDate: '2026-11-02',
    description: 'Gatinho tranquilo.',
    isVaccinated: true,
    isNeutered: true,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  },
  {
    id: '4',
    name: 'Belinha',
    species: 'Canine',
    sex: 'Female',
    size: 'Small',
    approximateAgeMonths: 84,
    intakeDate: '2026-10-20',
    description: 'Senhorinha doce.',
    isVaccinated: true,
    isNeutered: true,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  },
  {
    id: '5',
    name: 'Simba',
    species: 'Feline',
    sex: 'Male',
    size: 'Small',
    approximateAgeMonths: 6,
    intakeDate: '2026-10-22',
    description: 'Filhote curioso.',
    isVaccinated: true,
    isNeutered: false,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  },
  {
    id: '6',
    name: 'Zeca',
    species: 'Canine',
    sex: 'Male',
    size: 'Large',
    approximateAgeMonths: 42,
    intakeDate: '2026-11-05',
    description: 'Protetor e dócil.',
    isVaccinated: true,
    isNeutered: true,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  },
  {
    id: '7',
    name: 'Pandora',
    species: 'Feline',
    sex: 'Female',
    size: 'Small',
    approximateAgeMonths: 10,
    intakeDate: '2026-11-08',
    description: 'Muito esperta.',
    isVaccinated: true,
    isNeutered: true,
    isDewormed: true,
    photoUrl: null,
    status: 'Available'
  }
];

describe('Inicio', () => {
  let httpMock: HttpTestingController;

  beforeEach(async () => {
    sessionStorage.clear();

    await TestBed.configureTestingModule({
      imports: [Inicio],
      providers: [provideRouter([]), provideHttpClient(), provideHttpClientTesting()]
    }).compileComponents();

    httpMock = TestBed.inject(HttpTestingController);
  });

  afterEach(() => {
    httpMock.verify();
  });

  function criarComponente() {
    const fixture = TestBed.createComponent(Inicio);
    fixture.detectChanges();

    httpMock.expectOne('/api/public/animals').flush(ANIMAIS_MOCK);
    httpMock.expectOne('/api/public/animals/summary').flush({
      available: 13,
      adopted: 4,
      inTreatment: 3,
      totalAnimals: 20
    });

    fixture.detectChanges();
    return fixture;
  }

  it('renderiza a landing page com catálogo limitado inicialmente a 6 animais e botão para expandir', () => {
    const fixture = criarComponente();
    const componente = fixture.componentInstance;

    expect(componente.animaisVisiveis().length).toBe(6);
    expect(componente.temMaisAnimais()).toBe(true);
    expect(componente.totalDisponiveis()).toBe(13);

    componente.mostrarTodos();
    expect(componente.animaisVisiveis().length).toBe(7);
    expect(componente.temMaisAnimais()).toBe(false);
  });

  it('filtra por espécie, faixa etária e busca textual', () => {
    const fixture = criarComponente();
    const componente = fixture.componentInstance;

    componente.selecionarEspecie('Feline');
    expect(componente.animaisFiltrados().map(a => a.name)).toEqual(['Frajola', 'Simba', 'Pandora']);

    componente.selecionarIdade('filhote');
    expect(componente.animaisFiltrados().map(a => a.name)).toEqual(['Simba', 'Pandora']);

    componente.atualizarBusca('curioso');
    expect(componente.animaisFiltrados().map(a => a.name)).toEqual(['Simba']);

    componente.limparFiltros();
    expect(componente.filtrosAtivos()).toBe(false);
    expect(componente.animaisVisiveis().length).toBe(6);
  });

  it('alterna perguntas do FAQ e retorna imagem específica por nome/espécie', () => {
    const fixture = criarComponente();
    const componente = fixture.componentInstance;

    expect(componente.faqAberta()).toBe(0);
    componente.alternarFaq(2);
    expect(componente.faqAberta()).toBe(2);
    componente.alternarFaq(2);
    expect(componente.faqAberta()).toBeNull();

    expect(componente.imagemAnimal(ANIMAIS_MOCK[1])).toBe('/assets/images/pets/amora-card.svg');
    expect(componente.imagemAnimal(ANIMAIS_MOCK[0])).toBe('/assets/images/Luna-card.svg');
  });
});
