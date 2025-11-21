import { Component, OnInit, ViewChild } from '@angular/core';
import { ClientesService } from 'src/app/services/clientes-service';
import { AlertController, IonInfiniteScroll } from '@ionic/angular';
import { Router } from '@angular/router';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: false
})
export class PedidosPage implements OnInit {

  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  constructor(
    private api: ClientesService,
    private alert: AlertController,
    private router: Router
  ) { }

  // --- VARIABLES DE DATOS ---
  allPedidos: any[] = []; // Aquí guardamos TODOS los datos que traiga la API
  pedidos: any[] = [];    // Aquí solo los que se muestran en pantalla (Paginados)

  estados: any[] = [];
  rutas: any[] = [];

  // --- VARIABLES DE FILTROS ---
  fechaInicio: string = '';
  fechaFin: string = '';
  estadoSeleccionado: string = 'todos';
  rutaSeleccionada: string = 'todas';

  userInitials: string = '';
  isLoading = false;

  // --- CONTROL DEL INFINITE SCROLL ---
  currentIndex = 0;
  itemsPerPage = 20; // Cuántos mostrar cada vez que bajas
  infiniteScrollDisabled = false;

  async ngOnInit() {
    this.initDates();
    await this.getEstados();
    this.getRutas();
    this.getUserInitials();
  }

  // --- FECHAS ---
  initDates() {
    const now = new Date();
    const offset = now.getTimezoneOffset() * 60000;
    const localNow = new Date(now.getTime() - offset);
    this.fechaFin = localNow.toISOString();

    const firstDay = new Date(now.getFullYear(), now.getMonth(), 1);
    const localFirst = new Date(firstDay.getTime() - (firstDay.getTimezoneOffset() * 60000));
    this.fechaInicio = localFirst.toISOString();
  }

  // --- API: BUSCAR (CARGA INICIAL) ---
  async buscarPedidos() {
    this.isLoading = true;
    this.pedidos = [];
    this.allPedidos = [];
    this.currentIndex = 0;
    this.infiniteScrollDisabled = false; // Reactivar scroll

    try {
      // 1. Pedimos TODO al backend
      const res = await this.api.getPedidosFiltrados(
        this.fechaInicio,
        this.fechaFin,
        this.estadoSeleccionado,
        this.rutaSeleccionada
      );

      // 2. Guardamos todo en la lista maestra
      this.allPedidos = res.data.data || [];

      console.log(`Total encontrados: ${this.allPedidos.length}`);

      // 3. Cargamos el primer bloque en la vista
      this.addMoreItems();

    } catch (error) {
      console.error(error);
      this.mostrarAlerta('Error', 'No se pudo cargar el historial.');
    } finally {
      this.isLoading = false;
    }
  }

  // --- API: INFINITE SCROLL (CARGA PROGRESIVA) ---
  loadMoreData(event: any) {
    // Simulamos un pequeño delay para que se vea la animación (opcional)
    setTimeout(() => {
      this.addMoreItems();
      event.target.complete();

      // Si ya mostramos todo, desactivamos el scroll
      if (this.pedidos.length >= this.allPedidos.length) {
        event.target.disabled = true;
        this.infiniteScrollDisabled = true;
      }
    }, 500);
  }

  // Lógica local para mover datos de allPedidos -> pedidos
  addMoreItems() {
    const nextIndex = this.currentIndex + this.itemsPerPage;

    // Cortamos un pedazo del array maestro
    const nextBatch = this.allPedidos.slice(this.currentIndex, nextIndex);

    // Lo agregamos a la vista
    this.pedidos = [...this.pedidos, ...nextBatch];

    // Actualizamos el índice
    this.currentIndex = nextIndex;
  }

  // --- REFRESH ---
  doRefresh(event: any) {
    this.buscarPedidos().then(() => {
      if (this.infiniteScroll) this.infiniteScroll.disabled = false;
      event.target.complete();
    });
  }

  // --- UTILIDADES Y OTROS ---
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
    try {
      const res = await this.api.getRutas();
      this.rutas = res.data.data;
    } catch (error) { console.error("Error rutas", error); }
  }

  async getEstados() {
    this.isLoading = true;
    try {
      const res = await this.api.getServicios();
      this.estados = res.data.data;
    } catch (error) {
      console.error("Error estados", error);
    } finally {
      this.isLoading = false;
    }
  }

  getColorEstado(tipo: string): string {
    switch (tipo) {
      case 'Surtido': return 'success';
      case 'Cancelado': return 'danger';
      case 'Programado': return 'warning';
      case 'Asignado': return 'primary';
      default: return 'medium';
    }
  }

  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigateByUrl('/login');
  }

  async mostrarAlerta(header: string, message: string) {
    const alert = await this.alert.create({
      header, message, buttons: ['OK'], mode: 'ios'
    });
    await alert.present();
  }
}