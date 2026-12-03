import { HttpClient, HttpErrorResponse, HttpParams } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { catchError, Observable, throwError } from 'rxjs';
import { Disputa } from './disputa';
import { FiltroEstrutura } from './filtroEstrutura';

class Filtro {
  dtCompra: string = "";
  transacao: Number = 0;
  valor: Number = 0;
  nmVendedor: string = "";
  nckVendedor: string = "";
  eMailVendedor: string = "";
  nmComprador: string = "";
  nckComprador: string = "";
  eMailComprador: string = "";
  dtPrimeiroComent?: Date;
  dtUltComent?: Date;
  nmUltComent?: string = "";
  nckUltComent?: string = "";
  codigoRastreio?: string = "";


  constructor(dtCompra: string, transacao: Number, valor: Number, nmVendedor: string,
  nckVendedor: string, eMailVendedor: string, nmComprador: string, nckComprador: string,
  eMailComprador: string, dtPrimeiroComent?: Date, dtUltComent?: Date, nmUltComent?: string,
  nckUltComent?: string, codigoRastreio?: string ){
    this.dtCompra = dtCompra;
    this.transacao = transacao;
    this.valor = valor;
    this.nmVendedor = nmVendedor;
    this.nckVendedor = nckVendedor;
    this.eMailVendedor = eMailVendedor;
    this.nmComprador = nmComprador;
    this.nckComprador = nckComprador;
    this.eMailComprador = eMailComprador;
    this.dtPrimeiroComent = dtPrimeiroComent;
    this.dtUltComent = dtUltComent;
    this.nmUltComent = nmUltComent;
    this.nckUltComent = nckUltComent;
    this.codigoRastreio = codigoRastreio;
  }
}

@Injectable({
  providedIn: 'root'
})
export class DisputaService {

  private apiUrl = 'http://localhost:8081/api/read';

  constructor(private http: HttpClient) { }

  getList(): Observable<Disputa[]>{
    return this.http.get<Disputa[]>(this.apiUrl)
  }

  gotoFiltro(filtros: FiltroEstrutura): Observable<Disputa[]> {
    return this.http.post<Disputa[]>(this.apiUrl, filtros);
  }

  getListFiltro(payload: Filtro): Observable<Disputa[]>{
    const filtro = new HttpParams();

    return this.http.post<Disputa[]>(this.apiUrl,  payload)
  //return this.http.post<MusicaRequest>(this.apiUrl+'/personal', payload)
  }

  salvarDisputa(upDisputa: Disputa){
    const payload = {
      ...upDisputa
    };
    console.log(payload);
    return this.http.patch<Disputa>(this.apiUrl+'/'+payload.id, payload).pipe(
      catchError(this.handleError)
    );
  }

  private handleError(error: HttpErrorResponse) {
    let mensagem = 'Ocorreu um erro inesperado';

    if (error.error instanceof ErrorEvent) {
      // Erro no lado do cliente (rede, etc)
      mensagem = `Erro: ${error.error.message}`;
    } else {
      // Erro retornado pelo servidor (404, 500, etc)
      mensagem = `Código: ${error.status}, Mensagem: ${error.message}`;
    }

    //console.error(mensagem);
    return throwError(() => new Error(mensagem));
  }

  excluir(id: number): Observable<void> {
    // Monta a URL no formato: ://sua-api.com
    const urlCompleta = `${this.apiUrl}/${id}`;

    return this.http.delete<void>(urlCompleta).pipe(
      catchError(this.handleError) // Reaproveita sua função de tratamento de erro
    );
  }
}
