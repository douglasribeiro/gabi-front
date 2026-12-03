export interface Disputa {

  id: number;
  status: string;
  dataCompra: Date;
  transacao: number;
  valor: number;
  nomeVendedor: string;
  nickVendedor: string;
  emailVendedor: string;
  nomeComprador: string;
  nickComprador: string;
  emailComprador: string;
  dataPrimeiroComentario: Date;
  nomePrimeiroComentario: string;
  nickPrimeiroComentario: string;
  dataUltimoComentario: Date;
  nomeUltimoComentario: string;
  nickUltimoComentario: string;
  codigoRastreio: string;
  observacao: string;
  classificacao: string;
  acompanhamento: string;

}
