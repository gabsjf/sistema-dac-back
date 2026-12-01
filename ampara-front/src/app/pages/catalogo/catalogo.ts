import { Component, OnInit, computed, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Router, RouterLink } from '@angular/router';
import {
  formatarIdade,
  imagemAnimalPublico,
  rotuloEspeciePublico,
  rotuloPorte,
  rotuloSexo
} from '../../core/rotulos';

interface Animal {
  id: string;
  name: string;
  species: string;
  sex: string;
  size: string;
  approximateAgeMonths: number;
  intakeDate: string;
  description: string | null;
  isVaccinated: boolean;
  isNeutered: boolean;
  isDewormed: boolean;
  photoUrl: string | null;
  status: string;
}

interface UsuarioSessao {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

const LIMITE_INICIAL = 6;
const INCREMENTO_EXIBICAO = 6;

@Component({
  selector: 'app-catalogo',
  imports: [RouterLink],
  templateUrl: './catalogo.html',
  styleUrl: './catalogo.css'
})
export class Catalogo implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly animais = signal<Animal[]>([]);
  readonly carregando = signal(true);
  readonly erro = signal('');

  readonly busca = signal('');
  readonly especieFiltro = signal<string>('todas');
  readonly porteFiltro = signal<string>('todos');
  readonly sexoFiltro = signal<string>('todos');
  readonly idadeFiltro = signal<string>('todas');
  readonly limiteExibicao = signal(LIMITE_INICIAL);

  readonly usuarioLogado = signal<UsuarioSessao | null>(this.lerUsuario());

  readonly ehEquipe = computed(() => {
    const papel = this.usuarioLogado()?.role;
    return papel === 'Admin' || papel === 'SuperAdmin';
  });

  readonly contagemEspecies = computed(() => {
    const lista = this.animais();
    return {
      todas: lista.length,
      Canine: lista.filter(a => a.species === 'Canine').length,
      Feline: lista.filter(a => a.species === 'Feline').length,
      Other: lista.filter(a => a.species === 'Other').length
    };
  });

  readonly filtrosAtivos = computed(() =>
    this.busca().trim().length > 0 ||
    this.especieFiltro() !== 'todas' ||
    this.porteFiltro() !== 'todos' ||
    this.sexoFiltro() !== 'todos' ||
    this.idadeFiltro() !== 'todas'
  );

  readonly animaisFiltrados = computed(() => {
    const termo = this.busca().trim().toLowerCase();
    const especie = this.especieFiltro();
    const porte = this.porteFiltro();
    const sexo = this.sexoFiltro();
    const faixaEtaria = this.idadeFiltro();

    return this.animais().filter(animal => {
      if (especie !== 'todas' && animal.species !== especie) {
        return false;
      }

      if (porte !== 'todos' && animal.size !== porte) {
        return false;
      }

      if (sexo !== 'todos' && animal.sex !== sexo) {
        return false;
      }

      if (faixaEtaria === 'filhote' && animal.approximateAgeMonths > 12) {
        return false;
      }

      if (
        faixaEtaria === 'adulto' &&
        (animal.approximateAgeMonths <= 12 || animal.approximateAgeMonths >= 72)
      ) {
        return false;
      }

      if (faixaEtaria === 'senior' && animal.approximateAgeMonths < 72) {
        return false;
      }

      if (termo) {
        const texto = `${animal.name} ${animal.description ?? ''}`.toLowerCase();
        if (!texto.includes(termo)) {
          return false;
        }
      }

      return true;
    });
  });

  readonly animaisVisiveis = computed(() => {
    const filtrados = this.animaisFiltrados();
    if (this.filtrosAtivos()) {
      return filtrados;
    }
    return filtrados.slice(0, this.limiteExibicao());
  });

  readonly temMaisAnimais = computed(() =>
    !this.filtrosAtivos() && this.animaisFiltrados().length > this.limiteExibicao()
  );

  readonly restantes = computed(() =>
    Math.max(0, this.animaisFiltrados().length - this.limiteExibicao())
  );

  ngOnInit(): void {
    this.carregarDados();
  }

  carregarDados(): void {
    this.carregando.set(true);
    this.erro.set('');

    this.http.get<Animal[]>('/api/public/animals').subscribe({
      next: (dados) => {
        this.animais.set(dados);
        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar os animais disponíveis no momento.');
        this.carregando.set(false);
      }
    });
  }

  atualizarBusca(valor: string): void {
    this.busca.set(valor);
  }

  selecionarEspecie(especie: string): void {
    this.especieFiltro.set(especie);
  }

  selecionarPorte(porte: string): void {
    this.porteFiltro.set(porte);
  }

  selecionarSexo(sexo: string): void {
    this.sexoFiltro.set(sexo);
  }

  selecionarIdade(faixa: string): void {
    this.idadeFiltro.set(faixa);
  }

  limparFiltros(): void {
    this.busca.set('');
    this.especieFiltro.set('todas');
    this.porteFiltro.set('todos');
    this.sexoFiltro.set('todos');
    this.idadeFiltro.set('todas');
    this.limiteExibicao.set(LIMITE_INICIAL);
  }

  mostrarMais(): void {
    this.limiteExibicao.update(atual => atual + INCREMENTO_EXIBICAO);
  }

  mostrarTodos(): void {
    this.limiteExibicao.set(this.animaisFiltrados().length);
  }

  sair(): void {
    sessionStorage.removeItem('ampara_token');
    sessionStorage.removeItem('ampara_usuario');
    sessionStorage.removeItem('ampara_expiracao');

    this.usuarioLogado.set(null);
    this.router.navigateByUrl('/');
  }

  imagemAnimal(animal: Animal): string {
    return imagemAnimalPublico(animal);
  }

  especie(animal: Animal): string {
    return rotuloEspeciePublico(animal.species);
  }

  sexo(animal: Animal): string {
    return rotuloSexo(animal.sex);
  }

  porte(animal: Animal): string {
    return rotuloPorte(animal.size);
  }

  idade(animal: Animal): string {
    return formatarIdade(animal.approximateAgeMonths);
  }

  private lerUsuario(): UsuarioSessao | null {
    const usuario = sessionStorage.getItem('ampara_usuario');

    if (!usuario) {
      return null;
    }

    try {
      return JSON.parse(usuario) as UsuarioSessao;
    } catch {
      sessionStorage.removeItem('ampara_usuario');
      return null;
    }
  }
}
