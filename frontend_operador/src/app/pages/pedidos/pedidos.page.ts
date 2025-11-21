import { Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController, IonInfiniteScroll } from '@ionic/angular';
import { Operador } from 'src/app/services/operador';

@Component({
  selector: 'app-pedidos',
  templateUrl: './pedidos.page.html',
  styleUrls: ['./pedidos.page.scss'],
  standalone: false
})
export class PedidosPage implements OnInit {

  @ViewChild(IonInfiniteScroll) infiniteScroll!: IonInfiniteScroll;

  isLoading = true;
  allPedidos: any[] = [];
  pedidosFiltrados: any[] = [];
  segmentoActual = 'Asignado';

  currentPage = 1;
  pageSize = 25;
  infiniteScrollDisabled = false;

  userInitials: string = '';

  isGestionModalOpen = false;
  pedidoSeleccionado: any = null;
  gestionData = { nota: '', monto: null as number | null, observacion: '' };

  idSurtido: string | null = null;
  conteo = { asignado: 0, programado: 0, surtido: 0, cancelado: 0 };

  constructor(
    private api: Operador,
    private router: Router,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController
  ) { }

  ngOnInit() {
    this.cargarPedidos();
    this.getUserInitials();
    this.obtenerIdSurtido();
  }


  async cargarPedidos(event?: any, isInfinite: boolean = false) {
    if (!event && !isInfinite && this.allPedidos.length === 0) this.isLoading = true;

    try {

      const res = await this.api.getServiciosToday(this.currentPage, this.pageSize);

      const nuevosPedidos = res.data.data || [];

      if (isInfinite) {
        this.allPedidos.push(...nuevosPedidos);
      } else {
        this.allPedidos = nuevosPedidos;
      }

      if (nuevosPedidos.length < this.pageSize) {
        this.infiniteScrollDisabled = true;
      }

      this.calcularConteos();
      this.filtrarPedidos();

    } catch (error) {
      console.error('Error cargando pedidos', error);
    } finally {
      this.isLoading = false;
      if (event) event.target.complete();
    }
  }

  loadMoreData(event: any) {
    this.currentPage++;
    this.cargarPedidos(event, true);
  }

  doRefresh(event: any) {
    this.currentPage = 1;
    this.infiniteScrollDisabled = false;
    this.cargarPedidos(event, false);
  }


  async obtenerIdSurtido() {
    try {
      const res = await this.api.getServicios();
      const estado = res.data.data.find((e: any) => e.tipo.toLowerCase() === 'surtido');
      if (estado) this.idSurtido = estado.documentId;
    } catch (error) {
      console.error('Error al obtener estados', error);
    }
  }

  getUserInitials() {
    const userJson = localStorage.getItem('user');
    if (!userJson) return;
    try {
      const parsed = JSON.parse(userJson);
      const user = parsed.user || parsed;
      if (user.nombres && user.apellidos) {
        this.userInitials = (user.nombres[0] + user.apellidos[0]).toUpperCase();
      } else if (user.username) {
        this.userInitials = user.username.substring(0, 2).toUpperCase();
      } else {
        this.userInitials = 'OP';
      }
    } catch {
      this.userInitials = 'U';
    }
  }


  calcularConteos() {
    this.conteo.asignado = this.allPedidos.filter(p => p.estado_servicio?.tipo === 'Asignado').length;
    this.conteo.programado = this.allPedidos.filter(p => p.estado_servicio?.tipo === 'Programado').length;
    this.conteo.surtido = this.allPedidos.filter(p => p.estado_servicio?.tipo === 'Surtido').length;
    this.conteo.cancelado = this.allPedidos.filter(p => p.estado_servicio?.tipo === 'Cancelado').length;
  }

  segmentChanged() {
    this.filtrarPedidos();
  }

  filtrarPedidos() {
    this.pedidosFiltrados = this.allPedidos.filter(p => p.estado_servicio?.tipo === this.segmentoActual);
  }


  verDetalle(pedido: any) {
    if (!pedido.domicilio) return;
    const d = pedido.domicilio;
    const query = encodeURIComponent(`${d.calle || ''} ${d.numero || ''}, ${d.colonia || ''}`);
    window.open(`https://www.google.com/maps/search/?api=1&query=${query}`, '_system');
  }

  gestionarPedido(pedido: any) {
    this.pedidoSeleccionado = pedido;
    this.gestionData = { nota: '', monto: null, observacion: '' };
    this.isGestionModalOpen = true;
  }

  closeGestionModal() {
    this.isGestionModalOpen = false;
    this.pedidoSeleccionado = null;
  }

  async confirmarGestion() {
    if (!this.gestionData.nota || !this.gestionData.monto) {
      this.presentAlert('Faltan datos', 'Ingresa Folio y Monto.');
      return;
    }
    if (!this.idSurtido) {
      this.presentAlert('Error', 'No se pudo identificar el estado Surtido.');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: 'Finalizando...' });
    await loading.present();

    try {
      const data = {
        nota: this.gestionData.nota,
        monto: Number(this.gestionData.monto),
        observacion: this.gestionData.observacion,
        estado_servicio: this.idSurtido,
        fecha_surtido: new Date().toISOString()
      };

      await this.api.updateServicio(this.pedidoSeleccionado.documentId, { data });

      this.doRefresh(null);

      this.closeGestionModal();

      const toast = await this.alertCtrl.create({
        header: '¡Listo!',
        message: 'Servicio surtido correctamente.',
        buttons: ['OK'],
        mode: 'ios'
      });
      await toast.present();

    } catch (error: any) {
      const msg = error.response?.data?.error?.message || 'Error al actualizar.';
      this.presentAlert('Error', msg);
    } finally {
      loading.dismiss();
    }
  }

  async logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    this.router.navigateByUrl('/login');
  }

  private async presentAlert(header: string, message: string) {
    const alert = await this.alertCtrl.create({ header, message, buttons: ['OK'], mode: 'ios' });
    await alert.present();
  }
}