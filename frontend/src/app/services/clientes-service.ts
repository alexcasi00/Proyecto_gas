import { Injectable } from '@angular/core';
import axios from 'axios';
import { environment } from 'src/environments/environment';

@Injectable({
  providedIn: 'root'
})
export class ClientesService {

  apiUrl = environment.apiUrl;

  private header() {
    const token = localStorage.getItem('token');
    return {
      headers: {
        Authorization: `Bearer ${token}`
      }
    }
  }
  //Otros

  async getClienteByPhone(telefono: string) {
    return await axios.get(this.apiUrl + '/clientes/telefono/' + telefono, this.header());
  }

  // async getServiciosToday() {
  //   return await axios.get(`${this.apiUrl}/servicios_today`, this.header())
  // }
  getServiciosToday(page: number = 1, pageSize: number = 25) {
    // Agregamos &sort=createdAt:desc para ver lo último que hiciste
    const url = `${this.apiUrl}/servicios_today?populate=*&sort=createdAt:desc&pagination[page]=${page}&pagination[pageSize]=${pageSize}`
    return axios.get(url, this.header());
  }
  async getServicioProgramado() {
    return await axios.get(`${this.apiUrl}/estado-programado`, this.header())
  }

  async getPedidosFiltrados(fechaInicio: string, fechaFin: string, estado: string, ruta: string = '') {
    const start = fechaInicio.split('T')[0];
    const end = fechaFin.split('T')[0];

    // Solo enviamos fechas y filtros. El backend devolverá todo lo que encuentre.
    const url = `${this.apiUrl}/pedidos-filtrados?fechaInicio=${start}&fechaFin=${end}&estado=${estado}&ruta=${ruta}`;

    return axios.get(url, this.header());
  }

  //Ruta
  async getRutas() {
    return await axios.get(`${this.apiUrl}/rutas`, this.header())
  }

  async addRuta(data: any) {
    const body = {
      data: {
        nombre: data.nombre,
        descripcion: data.descripcion, // Si agregaste este campo en Strapi
        estado: data.estado,
        personal: data.personal
      }
    };
    return await axios.post(`${this.apiUrl}/rutas`, body, this.header());
  }

  async updateRuta(documentId: string, data: any) {
    return await axios.put(`${this.apiUrl}/rutas/${documentId}`, {
      data: data
    }, this.header());
  }

  async deleteRuta(documentId: string) {
    return await axios.delete(`${this.apiUrl}/rutas/${documentId}`, this.header());
  }

  //Personal

  async getPersonal() {
    return await axios.get(`${this.apiUrl}/personals`, this.header())
  }

  //Clientes

  async getClientes() {
    return await axios.get(`${this.apiUrl}/clientes`, this.header())
  }

  async addCliente(data: any) {
    const clientedata = {
      data: {
        nombres: data.nombres,
        apellidos: data.apellidos,
        telefono: data.telefono,
        estado: true
      }
    }
    const cliente = await axios.post(`${this.apiUrl}/clientes`, clientedata, this.header());
    const clienteId = cliente.data.data.documentId;

    return cliente
  }

  async updateCliente(data: any) {
    const clienteupdatedata = {
      data: {
        nombres: data.nombres,
        apellidos: data.apellidos,
        telefono: data.telefono,
      }
    }
    return await axios.put(`${this.apiUrl}/clientes/${data.id}`, clienteupdatedata, this.header());
  }

  async deleteCliente(documentId: number) {
    return await axios.delete(`${this.apiUrl}/clientes/${documentId}`, this.header());
  }

  //Servicios

  async getServicios() {
    return await axios.get(`${this.apiUrl}/estado-servicios`, this.header())
  }

  async addServicio(data: any, clienteId: number) {
    const serviciodata = {
      data: {
        cliente: clienteId,
        domicilio: data.domicilio,
        tipo_servicio: data.tipo_servicio,
        fecha_registrado: data.fecha_registrado,
        estado_servicio: data.estado_servicio
      }
    }
    return axios.post(`${this.apiUrl}/servicios`, serviciodata, this.header())
  }

  async updateServicio(documentId: number, data: any) {
    const body = {
      data: data
    };

    return axios.put(`${this.apiUrl}/servicios/${documentId}`, body, this.header());
  }

  //Domicilio
  async addDomicilio(data: any, clienteId: number) {
    const token = localStorage.getItem('token')
    const domiciliodata = {
      data: {
        calle: data.calle,
        numero: data.numero,
        colonia: data.colonia,
        cp: data.cp,
        referencia: data.referencia,
        estado: true,
        cliente: clienteId
      }
    }
    return axios.post(`${this.apiUrl}/domicilios`, domiciliodata, this.header())
  }

  async deleteDomicilio(id: number) {
    return axios.delete(`${this.apiUrl}/domicilios/${id}`, this.header());
  }

  async getTipoServicios() {
    return await axios.get(`${this.apiUrl}/tipo-servicios`, this.header())
  }




}
