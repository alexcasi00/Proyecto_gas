import { Injectable } from '@angular/core';
import axios from 'axios';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root',
})
export class Operador {
  private apiUrl = environment.apiUrl

  private header() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  }
  async getServiciosToday(page: number = 1, limit: number = 25) {
    const url = `${this.apiUrl}/servicios_today?pagination[page]=${page}&pagination[pageSize]=${limit}`;
    return await axios.get(url, this.header())
  }
  async updateServicio(id: string, data: any) {
    return await axios.put(`${this.apiUrl}/servicios/${id}`, data, this.header())
  }
  async getServicios() {
    return await axios.get(`${this.apiUrl}/estado-servicios`, this.header())
  }
}
