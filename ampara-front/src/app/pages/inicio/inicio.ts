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

interface ResumoPublico {
  available: number;
  adopted: number;
  inTreatment: number;
  totalAnimals: number;
}

interface UsuarioSessao {
  id: string;
  fullName: string;
  email: string;
  phone: string;
  role: string;
}

interface PassoAdocao {
  numero: string;
  titulo: string;
  descricao: string;
}

interface HistoriaAdocao {
  pet: string;
  tutor: string;
  cidade: string;
  depoimento: string;
  imagem: string;
}

interface PerguntaFaq {
  pergunta: string;
  resposta: string;
}

const LIMITE_INICIAL = 6;
const INCREMENTO_EXIBICAO = 6;

@Component({
  selector: 'app-inicio',
  imports: [RouterLink],
  templateUrl: './inicio.html',
  styleUrl: './inicio.css'
})
export class Inicio implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly router = inject(Router);

  readonly animais = signal<Animal[]>([]);
  readonly resumo = signal<ResumoPublico | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal('');

  // Filtros do catálogo
  readonly busca = signal('');
  readonly especieFiltro = signal<string>('todas');
  readonly porteFiltro = signal<string>('todos');
  readonly sexoFiltro = signal<string>('todos');
  readonly idadeFiltro = signal<string>('todas');
  readonly limiteExibicao = signal(LIMITE_INICIAL);

  // FAQ interativo
  readonly faqAberta = signal<number | null>(0);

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

  readonly totalDisponiveis = computed(() =>
    this.resumo()?.available ?? this.animais().length
  );

  readonly totalAdotados = computed(() =>
    this.resumo()?.adopted ?? null
  );

  readonly totalEmTratamento = computed(() =>
    this.resumo()?.inTreatment ?? null
  );

  readonly passosAdocao: PassoAdocao[] = [
    {
      numero: '01',
      titulo: 'Escolha seu companheiro',
      descricao:
        'Explore os perfis, filtre por espécie, porte ou idade e conheça a personalidade de cada animal.'
    },
    {
      numero: '02',
      titulo: 'Envie sua solicitação',
      descricao:
        'Conte em poucos minutos sobre sua moradia, rotina e experiência com pets no formulário online.'
    },
    {
      numero: '03',
      titulo: 'Avaliação e conversa',
      descricao:
        'A equipe da ONG analisa o pedido com carinho e entra em contato para alinhar os próximos passos.'
    },
    {
      numero: '04',
      titulo: 'Um novo começo',
      descricao:
        'Com tudo aprovado, você acompanha o status pela sua conta e recebe um amigo para toda a vida.'
    }
  ];

  readonly historias: HistoriaAdocao[] = [
    {
      pet: 'Pipoca',
      tutor: 'Ana Souza',
      cidade: 'Adoção concluída',
      depoimento:
        'O processo foi transparente desde o primeiro clique. Em poucos dias já estávamos com o Pipoca explorando cada cantinho do apartamento.',
      imagem: '/assets/images/pets/simba-card.svg'
    },
    {
      pet: 'Bento',
      tutor: 'Lucas Ferreira',
      cidade: 'Adoção concluída',
      depoimento:
        'A equipe tirou todas as nossas dúvidas sobre adaptação e rotina. O Bento chegou calmo, vacinado e trouxe outra energia para casa.',
      imagem: '/assets/images/pets/belinha-card.svg'
    },
    {
      pet: 'Nina',
      tutor: 'Ana Souza',
      cidade: 'Adoção concluída',
      depoimento:
        'Poder acompanhar cada etapa da solicitação pela plataforma deixou tudo mais leve e seguro para nossa família.',
      imagem: '/assets/images/Nina-card.svg'
    }
  ];

  readonly perguntasFaq: PerguntaFaq[] = [
    {
      pergunta: 'Quais são os requisitos para solicitar uma adoção?',
      resposta:
        'É necessário ter 18 anos ou mais, possuir um ambiente seguro (como telas de proteção em apartamentos ou quintal murado) e disponibilidade para oferecer cuidados diários e acompanhamento veterinário.'
    },
    {
      pergunta: 'Os animais são entregues vacinados e castrados?',
      resposta:
        'A maioria dos animais já sai vacinada, vermifugada e castrada. Filhotes muito jovens podem ter a castração pendente para o momento adequado, informação que fica sempre visível no perfil de cada pet.'
    },
    {
      pergunta: 'O envio do formulário garante a adoção imediata?',
      resposta:
        'Não. O formulário é o primeiro passo para conhecermos o perfil do adotante. Nossa equipe analisa todas as informações e conversa com a família para garantir a melhor combinação possível.'
    },
    {
      pergunta: 'Como acompanho o andamento da minha solicitação?',
      resposta:
        'Após entrar com sua conta de adotante, acesse "Minhas solicitações" no menu superior para visualizar em tempo real se o pedido está em análise, aprovado ou se houve alguma orientação da equipe.'
    }
  ];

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

    this.http.get<ResumoPublico>('/api/public/animals/summary').subscribe({
      next: (dados) => this.resumo.set(dados),
      error: () => {
        // Mantém fallback baseado apenas no catálogo carregado.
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

  recolherCatalogo(): void {
    this.limiteExibicao.set(LIMITE_INICIAL);
  }

  alternarFaq(indice: number): void {
    this.faqAberta.update(atual => (atual === indice ? null : indice));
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
