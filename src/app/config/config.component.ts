import { CommonModule } from '@angular/common';
import { Component } from '@angular/core';
import { MatListModule, MatListOption } from '@angular/material/list';
import { MatTableModule } from '@angular/material/table';
import { MatExpansionModule } from '@angular/material/expansion';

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
export class ConfigComponent {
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
