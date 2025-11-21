import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, IonInfiniteScroll } from '@ionic/angular';
import { ClientesService } from 'src/app/services/clientes-service';

@Component({
  selector: 'app-dashboard',
  templateUrl: './dashboard.page.html',
  styleUrls: ['./dashboard.page.scss'],
  standalone: false
})
export class DashboardPage implements OnInit {

  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  constructor(
    private router: Router,
    private alert: AlertController,
    private api: ClientesService
  ) { }

  isAddClienteModalOpen = false;
  isRouteModalOpen = false;
  isAddServicioModalOpen = false;
  showNewDomicilioForm = false;
  userInitials: string = '';

  currentPage = 1;
  pageSize = 150;
  totalPages = 1;

  clienteSeleccionado: any = null;
  tipoServicios: any[] = [];
  estadoServicio: any[] = [];
  estadoServicioProgramado: any[] = [];
  clientes: any[] = [];
  rutas: any[] = [];
  telefono = '';
  serviciosDelClienteSeleccionado: any[] = [];

  counts: any = {
    Registrado: 0,
    Programado: 0,
    Asignado: 0,
    Surtido: 0,
    Cancelado: 0
  };

  clienteData = {
    nombres: '',
    apellidos: '',
    telefono: '',
    calle: '',
    numero: '',
    colonia: '',
    cp: '',
    referencia: ''
  };

  domicilioData = {
    calle: '',
    numero: '',
    colonia: '',
    cp: '',
    referencia: ''
  };

  servicioData = {
    observacion: '',
    nota: '',
    fecha_registrado: '',
    estado_servicio: '',
    domicilio: '',
    tipo_servicio: null
  };

  asignarRuta: any = {};


  async ngOnInit() {
    this.servicioData.fecha_registrado = this.getCurrentLocalISO();
    this.loadInitialData();
  }
  //Infinite scroll
  async loadInitialData() {
    this.getUserInitials();
    this.currentPage = 1;
    this.clientes = [];
    await this.getClientes();
    this.getServicios();
    this.getServicioProgramado();
    this.getTipoServicios();
    this.getRutas();
  }

  loadMoreData(event: any) {

    if (this.currentPage >= this.totalPages) {
      event.target.disabled = true;
      return;
    }

    this.currentPage++;
    this.getClientes(event);
  }

  doRefresh(event: any) {
    this.currentPage = 1;
    this.clientes = [];
    if (this.infiniteScroll) {
      this.infiniteScroll.disabled = false;
    }
    this.loadInitialData();
    setTimeout(() => {
      event.target.complete();
    }, 1000);
  }

  //Solucion de la hora
  getCurrentLocalISO() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - offset).toISOString().slice(0, -1);
  }

  //Trae las iniciales del usuario
  getUserInitials() {
    const userJson = localStorage.getItem('user');
    if (!userJson) return;
    try {
      const userData = JSON.parse(userJson);
      const user = userData.user || userData;
      if (user.nombres && user.apellidos) {
        this.userInitials = (user.nombres[0] + user.apellidos[0]).toUpperCase();
      } else if (user.username) {
        this.userInitials = user.username.substring(0, 2).toUpperCase();
      } else {
        this.userInitials = 'Yo';
      }
    } catch (e) { this.userInitials = 'U'; }
  }


  async getRutas() {
    const res = await this.api.getRutas();
    this.rutas = res.data.data;
  }

  //Funcion para los clientes del dia
  async getClientes(event?: any) {
    try {
      const res = await this.api.getServiciosToday(this.currentPage, this.pageSize);

      const nuevosClientes = res.data.data || [];
      const meta = res.data.meta;

      console.log('Datos recibidos:', nuevosClientes);

      if (this.currentPage === 1) {
        this.clientes = nuevosClientes;
      } else {
        this.clientes = [...this.clientes, ...nuevosClientes];
      }

      this.calculateCounts();
      console.log('Contadores:', this.counts);

      if (meta && meta.pagination) {
        this.totalPages = meta.pagination.pageCount;
      }

    } catch (error) {
      console.log(error);
    } finally {
      if (event) {
        event.target.complete();
      }
    }
  }

  //Función para calcular totales
  calculateCounts() {
    this.counts = { Registrado: 0, Programado: 0, Asignado: 0, Surtido: 0, Cancelado: 0 };

    this.clientes.forEach((item: any) => {
      const tipo = item.estado_servicio?.tipo;
      if (tipo && this.counts.hasOwnProperty(tipo)) {
        this.counts[tipo]++;
      } else if (tipo) {
        console.warn('Estado desconocido encontrado:', tipo);
      }
    });
  }

  getStatusColor(tipo: string): string {
    switch (tipo) {
      case 'Registrado': return 'medium';
      case 'Programado': return 'tertiary';
      case 'Asignado': return 'warning';
      case 'Surtido': return 'success';
      case 'Cancelado': return 'danger';
      default: return 'primary';
    }
  }


  async getServicios() {
    try {
      const res = await this.api.getServicios();
      this.estadoServicio = res.data.data;
    } catch (error) { console.log(error); }
  }

  async getServicioProgramado() {
    try {
      const res = await this.api.getServicioProgramado();
      this.estadoServicioProgramado = res.data.data;
    } catch (error) { console.log(error); }
  }

  async getTipoServicios() {
    try {
      const res = await this.api.getTipoServicios();
      this.tipoServicios = res.data.data;
    } catch (error) { console.log(error); }
  }


  async getClienteByPhone(telefono: string) {
    if (!telefono || telefono.trim() === '') {
      return this.presentAlert('Búsqueda vacía', '', 'Ingresa un teléfono.');
    }
    if (telefono.length < 10) {
      return this.presentAlert('Teléfono no válido', '', 'Debe tener 10 dígitos.');
    }

    this.serviciosDelClienteSeleccionado = this.clientes.filter(s => s.cliente.telefono === telefono);

    try {
      const res = await this.api.getClienteByPhone(telefono);
      this.clienteSeleccionado = res.data;

      this.clienteData.nombres = res.data.nombres + ' ' + res.data.apellidos;
      this.clienteData.telefono = res.data.telefono;

      const estadoRegistrado = this.estadoServicio.find(e => e.tipo === 'Registrado');
      if (estadoRegistrado) this.servicioData.estado_servicio = estadoRegistrado.documentId;

      this.isAddServicioModalOpen = true;

    } catch (error: any) {
      if (error.response?.data?.error?.message === "Cliente no encontrado") {
        this.resetForm();
        this.clienteData.telefono = telefono;
        this.isAddClienteModalOpen = true;
      }
    }
  }

  async addCliente() {
    try {
      await this.api.addCliente(this.clienteData);
      this.presentAlert("Éxito", "Cliente agregado", "Puedes continuar");
    } catch (error: any) {
      if (error.response?.data?.error?.message === "This attribute must be unique") {
        this.presentAlert("Error", "Teléfono Duplicado", "Este número ya existe.");
      }
    }
  }


  async addServicioNuevo() {
    try {
      const clienteRes = await this.api.addCliente(this.clienteData);
      const clienteId = clienteRes.data.data.documentId;

      const domRes = await this.api.addDomicilio(this.domicilioData, clienteId);
      this.servicioData.domicilio = domRes.data.data.documentId;

      this.servicioData.fecha_registrado = new Date(this.servicioData.fecha_registrado).toISOString();
      await this.api.addServicio(this.servicioData, clienteId);

      this.presentAlert("Éxito", "Servicio creado", "");
      this.closeAddServicioModal();
      this.doRefresh({ target: { complete: () => { } } });
    } catch (error) {
      console.log(error);
      this.presentAlert("Error", "No se pudo guardar", "Revisa los datos.");
    }
  }

  async addServicioExistente() {
    try {
      const clienteId = this.clienteSeleccionado.documentId;
      let domicilioId = this.servicioData.domicilio;

      if (this.showNewDomicilioForm) {
        if (!this.domicilioData.calle || !this.domicilioData.colonia) {
          return this.presentAlert("Faltan datos", "", "Calle y Colonia obligatorios.");
        }
        const domRes = await this.api.addDomicilio(this.domicilioData, clienteId);
        domicilioId = domRes.data?.data?.documentId || domRes.data?.documentId;
        this.servicioData.domicilio = domicilioId;
      }

      if (!domicilioId) {
        return this.presentAlert("Error", "", "Selecciona o crea un domicilio.");
      }

      this.servicioData.fecha_registrado = new Date(this.servicioData.fecha_registrado).toISOString();
      await this.api.addServicio(this.servicioData, clienteId);

      this.presentAlert("Éxito", "Servicio agregado", "");
      this.closeAddServicioModal();
      this.doRefresh({ target: { complete: () => { } } });
      this.telefono = '';

    } catch (error) {
      console.log(error);
      this.presentAlert("Error", "No se pudo guardar", "");
    }
  }


  async confirmarCancelacion(cliente: any) {
    const alert = await this.alert.create({
      header: 'Cancelar Servicio',
      message: `¿Cancelar servicio de ${cliente.cliente.nombres}?`,
      mode: 'ios',
      buttons: [
        { text: 'No', role: 'cancel' },
        { text: 'Sí, Cancelar', handler: () => this.ejecutarCancelacion(cliente) }
      ]
    });
    await alert.present();
  }

  async ejecutarCancelacion(cliente: any) {
    try {
      const estadoCanc = this.estadoServicio.find(e => e.tipo === 'Cancelado');
      if (!estadoCanc) return this.presentAlert('Error', 'Configuración', 'Falta estado Cancelado.');

      await this.api.updateServicio(cliente.documentId, {
        estado_servicio: estadoCanc.documentId,
        fecha_cancelado: new Date().toISOString()
      });

      this.presentAlert('Cancelado', '', 'Servicio cancelado.');
      if (this.telefono) this.getClienteByPhone(this.telefono);
      this.doRefresh({ target: { complete: () => { } } });
    } catch (error) {
      this.presentAlert('Error', 'Falló la cancelación', '');
    }
  }


  openRouteModal(servicio: any) {
    this.asignarRuta = servicio;
    this.asignarRuta.nombres = servicio.cliente.nombres + ' ' + servicio.cliente.apellidos;

    if (servicio.fecha_programado) {
      this.asignarRuta.fecha_programado = servicio.fecha_programado;
    } else {
      this.asignarRuta.fecha_programado = this.getCurrentLocalISO();
    }

    this.isRouteModalOpen = true;
  }

  async asignar() {
    try {
      if (!this.asignarRuta.ruta_id) {
        return this.presentAlert('Falta ruta', '', 'Selecciona una ruta.');
      }

      const serviceId = this.asignarRuta.documentId;
      let fechaFinal = null;
      let esParaHoy = false;

      if (this.asignarRuta.fecha_programado) {
        const fechaInput = new Date(this.asignarRuta.fecha_programado);
        const hoy = new Date();
        const esMismoDia = fechaInput.toLocaleDateString() === hoy.toLocaleDateString();
        esParaHoy = esMismoDia;
        fechaFinal = fechaInput.toISOString();
      }

      const tipoEstado = esParaHoy ? 'Asignado' : 'Programado';
      const estadoDestino = this.estadoServicio.find(e => e.tipo === tipoEstado);

      await this.api.updateServicio(serviceId, {
        estado_servicio: estadoDestino?.documentId,
        fecha_programado: fechaFinal,
        ruta: this.asignarRuta.ruta_id,
        cliente: this.asignarRuta.cliente.documentId,
      });

      const msg = esParaHoy ? 'Ruta Asignada (Hoy)' : 'Servicio Programado';
      this.presentAlert('Éxito', msg, '');
      this.closeRouteModal();
      if (this.telefono) this.getClienteByPhone(this.telefono);
      this.doRefresh({ target: { complete: () => { } } });

    } catch (error) {
      console.log(error);
      this.presentAlert('Error', 'No se pudo asignar', '');
    }
  }



  toggleDomicilioForm() {
    this.showNewDomicilioForm = !this.showNewDomicilioForm;
    if (this.showNewDomicilioForm) {
      this.domicilioData = { calle: '', numero: '', colonia: '', cp: '', referencia: '' };
      this.servicioData.domicilio = '';
    } else {
      if (this.clienteSeleccionado?.domicilios?.length > 0) {
        this.servicioData.domicilio = this.clienteSeleccionado.domicilios[0].documentId;
      }
    }
  }

  openAddClienteModal() { this.isAddClienteModalOpen = true; }
  openAddServicioModal() { this.isAddServicioModalOpen = true; }
  closeRouteModal() { this.isRouteModalOpen = false; }
  closeAddClienteModal() { this.isAddClienteModalOpen = false; this.resetForm(); }

  closeAddServicioModal() {
    this.isAddServicioModalOpen = false;
    this.resetForm();
    this.serviciosDelClienteSeleccionado = [];
    this.telefono = '';
  }

  resetForm() {
    this.clienteData = { nombres: '', apellidos: '', telefono: '', calle: '', numero: '', colonia: '', cp: '', referencia: '' };
    this.domicilioData = { calle: '', numero: '', colonia: '', cp: '', referencia: '' };

    const estadoReg = this.estadoServicio.find(e => e.tipo === 'Registrado');
    this.servicioData = {
      observacion: '', nota: '',
      fecha_registrado: this.getCurrentLocalISO(),
      estado_servicio: estadoReg ? estadoReg.documentId : '',
      domicilio: '', tipo_servicio: null
    };
    this.showNewDomicilioForm = false;
  }


  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigateByUrl('/login');
  }

  async presentAlert(header: string, subHeader: string, message: string) {
    const alert = await this.alert.create({
      header, subHeader, message, buttons: ['OK'], mode: 'ios'
    });
    await alert.present();
  }
}