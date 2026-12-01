
import { Component, OnInit, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { ActivatedRoute, RouterLink } from '@angular/router';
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
  description: string;
  isVaccinated: boolean;
  isNeutered: boolean;
  isDewormed: boolean;
  photoUrl: string | null;
  status: string;
}

@Component({
  selector: 'app-perfil-animal',
  imports: [RouterLink],
  templateUrl: './perfil-animal.html',
  styleUrl: './perfil-animal.css'
})
export class PerfilAnimal implements OnInit {
  private readonly http = inject(HttpClient);
  private readonly route = inject(ActivatedRoute);

  readonly animal = signal<Animal | null>(null);
  readonly carregando = signal(true);
  readonly erro = signal('');

  ngOnInit(): void {
    const id = this.route.snapshot.paramMap.get('id');

    if (!id) {
      this.erro.set('Animal não encontrado.');
      this.carregando.set(false);
      return;
    }

    this.http.get<Animal[]>('/api/public/animals').subscribe({
      next: (animais) => {
        const encontrado = animais.find(item => item.id === id);

        if (encontrado) {
          this.animal.set(encontrado);
        } else {
          this.erro.set('Animal não encontrado.');
        }

        this.carregando.set(false);
      },
      error: () => {
        this.erro.set('Não foi possível carregar o perfil do animal.');
        this.carregando.set(false);
      }
    });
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
}
