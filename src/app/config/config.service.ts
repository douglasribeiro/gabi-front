import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ConfigService {

  private apiUrl = 'http://localhost:8081/api/read';

  constructor(private http: HttpClient) { }

  getUserJson(): Observable<any>{
    return this.http.get<any>(this.apiUrl+"/usuario-logado")
  }

  getUser(): Observable<string> {
  return this.http.get(this.apiUrl + '/usuario-logado', { responseType: 'text' });
}

}
