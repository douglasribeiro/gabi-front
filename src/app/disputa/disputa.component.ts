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
import { KeycloakService } from 'keycloak-angular';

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
  private readonly disputasFiltradasApi = signal<Disputa[] | null>(null);
  private readonly disputaService = inject(DisputaService);
  private keycloak = inject(KeycloakService);

  // Signals de controle do modal
  //modalSenhaAberto = signal(false);
  //itemSelecionado = signal<Disputa | null>(null);
  //senhaDigitada = signal('');
  //erroSenha = signal('');
  //carregando = signal(false);

  private readonly carregar$ = new Subject<void>();
  readonly view = signal<'LISTA' | 'EDICAO'>('LISTA');
  situacao = signal<'INCLUSÃO' | 'ALTERAÇÃO' | 'NEUTRO'>('NEUTRO');
  termoBusca = signal('');
  paginaAtual = signal(1);
  itensPorPagina = signal(5);
  //totalRegistros = signal(0);
  colunaOrdem = signal<string>('dataCompra');
  direcaoOrdem = signal<'ASC' | 'DESC'>('DESC');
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
  modalSenhaAberto = signal(false);
  itemSelecionadoK = signal<any>(null);
  senhaDigitada = signal('');
  erroSenha = signal('');

  itemSelecionado: Partial<Disputa> = {}
  compDisputa = DisputaComponent;
  //keycloak: any;
  meuForm!: FormGroup;
  colunasExibidas: string[] = [];
  todasColunas: ColunaConfig[] = [
    { id: 'dataCompra', label: 'Data Compra', visivel: true },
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
    dataCompra: '',
    transacao: '',
    valor: 0,
    nomeVendedor: '',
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

  hasRole(role: string): boolean {
    const roleUpper = role.toUpperCase();
    return (
      this.keycloak.isUserInRole(roleUpper, 'angular-client') ||
      this.keycloak.isUserInRole(roleUpper)
    );
  }

  readonly disputas = toSignal(
    this.carregar$.pipe(
      tap(() => this.carregando.set(true)),
      switchMap(() => 
        this.disputaService.getListOrder(this.colunaOrdem(), this.direcaoOrdem()).pipe(
          tap({
            next: () => this.carregando.set(false),
            error: () => this.carregando.set(false)
          })
        )
      )
    ),
    { initialValue: [] as Disputa[] }
  );

  ordenarPor(campo: string) {
    if (this.colunaOrdem() === campo) {
      // Se já está ordenado por essa coluna, inverte a direção
      this.direcaoOrdem.update(dir => dir === 'ASC' ? 'DESC' : 'ASC');
    } else {
      // Se clicou em uma nova coluna, define ela e começa por ASC
      this.colunaOrdem.set(campo);
      this.direcaoOrdem.set('ASC');
    }
    
    // Dispara a nova busca no backend (ajuste conforme o tipo do seu carregar$)
    this.carregar$.next(); 
  }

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
  
  // Usa o retorno do filtro da API se existir; caso contrário, usa a lista original
  const listaBase = this.disputasFiltradasApi() ?? this.disputas() ?? [];

  if (!termo) {
    return listaBase;
  }

  return listaBase.filter((disputa) => {
    const comprador = disputa.nomeComprador?.toLowerCase() ?? '';
    const vendedor = disputa.nomeVendedor?.toLowerCase() ?? '';
    return comprador.includes(termo) || vendedor.includes(termo);
  });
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
    debugger
    const dadosParaSalvar = this.itemSelecionado as Disputa;
    if (this.situacao() === 'INCLUSÃO') {
      this.disputaService.salvarDisputa(dadosParaSalvar).subscribe({
        next: (res) => {
          this.finalizarOperacao(); // Chama a limpeza após o sucesso
        },
        error: (err) => {
          let msgFinal = 'Erro desconhecido no servidor.';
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

  alterarStatus(m: Disputa){
    console.log("Altera status " + m.status)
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

  aplicarFiltro() {
  const filtrosProntos = this.valoresFiltro();

  console.log('Filtros que serão enviados para a API:', filtrosProntos);
  this.disputaService.gotoFiltro(filtrosProntos).subscribe({
    next: (res) => {
      console.log(res);
      // Grava a resposta no signal auxiliar (dispara o recálculo de listaFiltrada e itensPaginados)
      this.disputasFiltradasApi.set(res); 
    },
    error: (err) => {
      console.error('Erro ao filtrar:', err);
    },
  });

  this.fecharModal();
}

limparCampos(): void {
  this.valoresFiltro.update(atual => ({
    ...atual, // Mantém os outros 10 campos (nicVendedor, emaVendedor, etc.) sem precisar digitá-los
    status: 'TODOS',
    transacao: '',
    valor: 0,
    dataCompra: '',
    dtPrimComent: '',
    dtUltComent: '',
    nomeVendedor: ''
  }));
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

  carregaArquivo(){

  }

  onFileSelected(event: Event): void {
  const input = event.target as HTMLInputElement;
  
  if (input.files && input.files.length > 0) {
    const file = input.files[0];
    this.carregando.set(true);
    console.log("Carrega arquivo.....")
    this.disputaService.uploadCsv(file).subscribe({
      next: (dadosImportados) => {
        console.log('CSV importado com sucesso:', dadosImportados);
        this.carregando.set(false);
        this.carregar$.next(); // Recarrega a lista da tabela automaticamente
        input.value = ''; // Limpa o input para permitir enviar o mesmo arquivo novamente se precisar
      },
      error: (err) => {
        console.error('Erro ao enviar CSV:', err);
        this.carregando.set(false);
        input.value = '';
      }
    });
  }
}


  abrirModalSenha(item: any): void {
    console.log(item);
    this.itemSelecionadoK.set(item);
    this.senhaDigitada.set('');
    this.erroSenha.set('');
    this.modalSenhaAberto.set(true);
  }

  fecharModalSenha(): void {
    this.modalSenhaAberto.set(false);
    this.itemSelecionadoK.set(null);
    this.senhaDigitada.set('');
  }

  confirmarAlteracaoStatus(): void {
    const senha = this.senhaDigitada();
    const item = this.itemSelecionadoK();

    if (!senha) {
      this.erroSenha.set('Informe sua senha do Keycloak.');
      return;
    }

    const novoStatus = item.status === 'ABERTO' ? 'FECHADO' : 'ABERTO';

    this.disputaService.alterarStatusComSenha(item.id, novoStatus, senha).subscribe({
      next: () => {
        item.status = novoStatus;
        this.fecharModalSenha();
      },
      error: (err) => {
        this.erroSenha.set(err.status === 401 ? 'Senha incorreta.' : 'Erro ao validar senha.');
      }
    });
  }



}
