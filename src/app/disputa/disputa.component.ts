import { DisputaService } from './disputa.service';
import { CommonModule } from '@angular/common';
import { computed, inject, OnInit, signal } from '@angular/core';
import { Component } from '@angular/core';
import { FormBuilder, FormGroup, FormsModule, Validators } from '@angular/forms';
import { Disputa } from './disputa';
import { MatListModule, MatListOption } from '@angular/material/list';
import { MatTableModule } from '@angular/material/table';
import { MatExpansionModule } from '@angular/material/expansion';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input'; // Geralmente usado junto
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatIconModule } from '@angular/material/icon';
import { Subject, switchMap, tap } from 'rxjs';
import { toSignal } from '@angular/core/rxjs-interop';
import { FiltroEstrutura } from './filtroEstrutura';

interface ColunaConfig {
  id: string;
  label: string;
  visivel: boolean;
}


@Component({
  selector: 'app-disputa',
  standalone: true,
  imports: [CommonModule,
            FormsModule,
            MatListModule,
            MatTableModule,
            MatExpansionModule,
            MatFormFieldModule,
            MatInputModule,
            MatSelectModule,
            MatIconModule
          ],
  templateUrl: './disputa.component.html',
  styleUrl: './disputa.component.css'
})
export class DisputaComponent implements OnInit  {
  private readonly disputaService = inject(DisputaService);
  private readonly carregar$ = new Subject<void>();
  readonly view = signal<'LISTA' | 'EDICAO'>('LISTA');
  situacao = signal<'INCLUSÃO' | 'ALTERAÇÃO' | 'NEUTRO'>('NEUTRO');
  termoBusca = signal('');
  paginaAtual = signal(1);
  itensPorPagina = signal(5);
  //totalRegistros = signal(0);
  readonly totalRegistros = computed(() => this.disputas().length);
  showModalExcluir = signal(false);
  showModalFiltro = signal(false);
  //public disputas = signal<Disputa[]>([]);
  readonly carregando = signal<boolean>(true);
  showModalSucesso = signal(false);
  showModalErro = signal(false);
  showModalStd = signal(false);
  mensagemErro = signal('');
  mensagemStd = signal('');
  mensagemHeadStd = signal('');
  itemParaExcluir = signal<Disputa | null>(null);
  itemSelecionado: Partial<Disputa> = {}
  compDisputa = DisputaComponent;
  keycloak: any;
  meuForm!: FormGroup;
  colunasExibidas: string[] = [];
  todasColunas: ColunaConfig[] = [
    { id: 'dtCompra', label: 'Data Compra', visivel: true },
    { id: 'transacao', label: 'Transação', visivel: true },
    { id: 'Valor', label: 'Valor', visivel: true },
    { id: 'nomVendedor', label: 'Nome Vendedor', visivel: false },
    { id: 'nicVendedor', label: 'Nick Vendedor', visivel: false },
    { id: 'emaVendedor', label: 'E-Mail Vendedor', visivel: false },
    { id: 'nomComprador', label: 'Nome Comprador', visivel: false },
    { id: 'nicComprador', label: 'Nick Comprador', visivel: false },
    { id: 'emaComprador', label: 'E-Mail Comprador', visivel: false },
    { id: 'dtPrimComent', label: 'Data Primeiro Coment', visivel: true },
    { id: 'nomPrimComent', label: 'Nome Primeiro Coment', visivel: false },
    { id: 'nicPrimComent', label: 'Nick Primeiro Coment', visivel: true },
    { id: 'dtUltComent', label: 'Data Ult Coment', visivel: true },
    { id: 'nomUltComent', label: 'Nome Ult Coment', visivel: false },
    { id: 'nicUltComent', label: 'Nick Ult Coment', visivel: true },
    { id: 'codigoRastreio', label: 'Código Rastreio', visivel: false},
  ];

  protected valoresFiltro = signal<FiltroEstrutura>({
    status: '',
    dtCompra: '',
    transacao: '',
    valor: 0,
    nomVendedor: '',
    nicVendedor: '',
    emaVendedor: '',
    nomComprador: '',
    nicComprador: '',
    emaComprador: '',
    dtPrimComent: '',
    nomPrimComent: '',
    nicPrimComent: '',
    dtUltComent: '',
    nomUltComent: '',
    nicUltComent: '',
    codigoRastreio: '',
  });

  ngOnInit(): void {
    this.carregarDisputas();
  }

  constructor(private fb: FormBuilder){
    this.meuForm = this.fb.group({
      nomenomVendedor: ['',Validators.required]
    })

  }

  readonly disputas = toSignal(
    this.carregar$.pipe(
      tap(() => this.carregando.set(true)),
      switchMap(() => this.disputaService.getList().pipe(
        tap({
          next: () => this.carregando.set(false),
          error: () => this.carregando.set(false)
        })
      ))
    ),
    { initialValue: [] as Disputa[] } // Valor inicial seguro e tipado
  );

  atualizarColunas(opcoesSelecionadas: MatListOption[]) {
    const idsSelecionados = opcoesSelecionadas.map(opcao => opcao.value);

    this.todasColunas.forEach(col => {
      col.visivel = idsSelecionados.includes(col.id);
    });

    this.filtrarColunasAtivas();
    this.filtrar;
  }

  private filtrarColunasAtivas() {
    this.colunasExibidas = this.todasColunas
      .filter(col => col.visivel)
      .map(col => col.id);
  }

  listaFiltrada = computed(() => {
    const termo = (this.termoBusca() ?? '').toLowerCase().trim();
    if (!termo) {
      return this.disputas();
    }
    return this.disputas().filter(disputa => {
    // 2. Use o operador "?" antes do toLowerCase para evitar ler propriedades indefinidas
    // Substitua "nome" ou "descricao" pelo campo real que você está filtrando no seu objeto
    return disputa.nomeComprador?.toLowerCase().includes(termo) ||
           disputa.nomeVendedor?.toLowerCase().includes(termo);
  });
    /*
    const busca = this.termoBusca().toLowerCase();
    return this.disputas().filter(
      (m) =>
        m.nomComprador.toLowerCase().includes(busca) ||
        m.nomVendedor.toLowerCase().includes(busca),
    );
    */
  });

  totalPaginas = computed(
    () => Math.ceil(this.listaFiltrada().length / this.itensPorPagina()) || 1,
  );

  itensPaginados = computed(() => {
    const inicio = (this.paginaAtual() - 1) * this.itensPorPagina();
    return this.listaFiltrada().slice(inicio, inicio + this.itensPorPagina());
  });

  filtrar(v: string) {
    this.termoBusca.set(v);
    this.paginaAtual.set(1);
  }

  editar(m: Disputa) {
    this.itemSelecionado = { ...m };
    this.view.set('EDICAO');
    this.situacao.set('ALTERAÇÃO');
  }

  salvar() {
    const dadosParaSalvar = this.itemSelecionado as Disputa;
    if (this.situacao() === 'INCLUSÃO') {
      this.disputaService.salvarDisputa(dadosParaSalvar).subscribe({
        next: (res) => {
          console.log(res);
          this.finalizarOperacao(); // Chama a limpeza após o sucesso
        },
        error: (err) => {
          let msgFinal = 'Erro desconhecido no servidor.';
          console.log(err);
          const corpo = err.error;

          if (corpo) {
            if (Array.isArray(corpo)) {
              msgFinal = corpo.join('\n');
              this.mensagemErro.set(msgFinal);
              this.showModalErro.set(true);
            } else {
              msgFinal =
                corpo.message || (typeof corpo === 'string' ? corpo : msgFinal);
            }
          }
          if ( corpo.errors && Array.isArray(corpo.errors)) {
            corpo.errors.forEach((msg: any, i: number) => {
              console.log(`Erro ${i + 1}:`, msg);
            });
            msgFinal = corpo.errors[0]; // Pega o primeiro para exibir na UI
            this.mensagemErro.set(msgFinal);
            this.showModalErro.set(true);
          }
        },
      });
    } else {
      this.disputaService.salvarDisputa(dadosParaSalvar).subscribe({
        next: (res) => {
          this.finalizarOperacao(); // Chama a limpeza após o sucesso
        },
        error: (err) => console.error('Erro ao editar:', err),
      });
    }
  }

  private finalizarOperacao() {
    this.showModalSucesso.set(true);
    this.situacao.set('NEUTRO');
    this.carregarDisputas();
  }

  prepararExclusao(m: Disputa) {
    this.itemParaExcluir.set(m);
    this.showModalExcluir.set(true);
  }

  modalfiltro(){
    this.showModalFiltro.set(true);
  }

  confirmarExclusao() {
    /*
    this.disputas.update((l) =>
      l.filter((i) => i.id !== this.itemParaExcluir()?.id),
    );
    if (this.itensPaginados().length === 0 && this.paginaAtual() > 1)
      this.paginaAtual.update((p) => p - 1);
    this.disputaService.excluir(this.itemParaExcluir()?.id ?? 0).subscribe({
      next: (res) => {
        this.mensagemHeadStd.set('Excluir registro');
        this.mensagemStd.set('Registro excluido com sucesso');
        this.showModalStd.set(true);
        //console.log('Excluido com sucesso!', res);
      },
      error: (err) => {
        console.error('Erro ao excluir:', err);
      },
    });
    */
    this.fecharModal();
  }

  fecharModal() {
    this.showModalExcluir.set(false);
    this.itemParaExcluir.set(null);
    this.showModalFiltro.set(false);
  }

  aplicarFiltro(){
    const filtrosProntos = this.valoresFiltro();

    console.log('Filtros que serão enviados para a API:', filtrosProntos);
    this.disputaService.gotoFiltro(filtrosProntos).subscribe({
        next: (res) => {
          console.log(res);

        },
        error: (err) => {
        console.error('Erro ao excluir:', err);
      },
    })

    this.fecharModal();
  }

  carregarDisputas(): void {
    /*
    this.view.set('LISTA');
    this.disputaService.getList().subscribe({
      next: (dados: any) => {
        this.totalRegistros.set(dados.length);
        this.disputas.set(dados);
        this.carregando.set(false);
      },
      error: (err) => {
        this.carregando.set(false);
      },
    });
    */
    this.view.set('LISTA');
    this.carregar$.next(); // Dispara a requisição HTTP de forma segura
  }

  cancelar() {
    this.view.set('LISTA');
    this.situacao.set('NEUTRO');
    this.carregarDisputas();
  }

  mudarPagina(delta: number) {
    this.irParaPagina(this.paginaAtual() + delta);
  }

  mudarLimite(novoLimite: any) {
    this.itensPorPagina.set(Number(novoLimite));
    this.paginaAtual.set(1);
  }

  irParaPagina(pagina: number) {
    if (pagina >= 1 && pagina <= this.totalPaginas()) {
      this.paginaAtual.set(pagina);
    }
  }

  primeiroRegistro = computed(() => {
    if (this.totalRegistros() === 0) return 0;
    return (this.paginaAtual() - 1) * this.itensPorPagina() + 1;
  });

  ultimoRegistro = computed(() => {
    const limite = this.paginaAtual() * this.itensPorPagina();
    return Math.min(limite, this.totalRegistros());
  });

  fecharSucesso() {
    this.showModalSucesso.set(false);
    this.situacao.set('NEUTRO');
  }

  fecharErro() {
    console.log("fecharErro");
  }

  fecharStd() {
    this.showModalStd.set(false);
  }

  exibirColuna(key: string): boolean {
  // Procura a coluna pelo 'id' e verifica se ela está marcada como 'visivel'
  const coluna = this.todasColunas.find(c => c.id === key);
  return coluna ? coluna.visivel : false;
}

atualizarCampo(campo: keyof FiltroEstrutura, valor: string): void {
    this.valoresFiltro.update(filtrosAtuais => ({
      ...filtrosAtuais,
      [campo]: valor
    }));
  }

}
