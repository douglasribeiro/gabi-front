import { CommonModule } from '@angular/common';
import { Component, inject, Inject, Injector, OnInit, signal } from '@angular/core';
import { MatListModule, MatListOption } from '@angular/material/list';
import { MatTableModule } from '@angular/material/table';
import { MatExpansionModule } from '@angular/material/expansion';
import { ConfigService } from './config.service';

interface ColunaConfig {
  id: string;
  label: string;
  visivel: boolean;
}

@Component({
  selector: 'app-config',
  imports: [ CommonModule, MatListModule, MatTableModule, MatExpansionModule  ],
  templateUrl: './config.component.html',
  styleUrl: './config.component.css'
})
export class ConfigComponent implements OnInit{

  private readonly configService = inject(ConfigService)
  usuario = signal<any>(null); // ou tipado com sua interface, ex: signal<User | null>(null)
  erro = signal<string | null>(null);
// Lista completa de opções que o usuário pode escolher
  todasColunas: ColunaConfig[] = [
    { id: 'id', label: 'ID', visivel: true },
    { id: 'nome', label: 'Nome do Produto', visivel: true },
    { id: 'categoria', label: 'Categoria', visivel: true },
    { id: 'preco', label: 'Preço', visivel: false },
    { id: 'estoque', label: 'Estoque', visivel: false }
  ];

  // Array contendo apenas os IDs das colunas que a MatTable vai renderizar
  colunasExibidas: string[] = [];
  // Dados fictícios para preencher a grid
  dados = [
    { id: 1, nome: 'Notebook', categoria: 'Eletrônicos', preco: 'R$ 4.500', estoque: 15 },
    { id: 2, nome: 'Cadeira Gamer', categoria: 'Móveis', preco: 'R$ 1.200', estoque: 8 },
    { id: 3, nome: 'Teclado Mecânico', categoria: 'Acessórios', preco: 'R$ 350', estoque: 22 },
  ];

  constructor() {
    this.filtrarColunasAtivas();    
  }
  ngOnInit(): void {
    this.configService.getUser().subscribe({
      next: (res: any) => {
        console.log(res);
        this.usuario.set(res);
      },
      error: (err: any) => {
        console.error('Erro ao buscar usuário:', err);
        this.erro.set('Não foi possível carregar os dados do usuário.');
      }
    });
  }

  // Atualiza as colunas da grid baseado no evento de seleção do Angular Material
  atualizarColunas(opcoesSelecionadas: MatListOption[]) {
    const idsSelecionados = opcoesSelecionadas.map(opcao => opcao.value);

    this.todasColunas.forEach(col => {
      col.visivel = idsSelecionados.includes(col.id);
    });

    this.filtrarColunasAtivas();
  }

  // Filtra apenas os IDs das colunas marcadas como visíveis
  private filtrarColunasAtivas() {
    this.colunasExibidas = this.todasColunas
      .filter(col => col.visivel)
      .map(col => col.id);
  }
}
