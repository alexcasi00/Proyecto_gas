import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController, LoadingController } from '@ionic/angular';
import { ClientesService } from 'src/app/services/clientes-service';

@Component({
  selector: 'app-ruta',
  templateUrl: './ruta.page.html',
  styleUrls: ['./ruta.page.scss'],
  standalone: false
})
export class RutaPage implements OnInit {

  rutas: any[] = [];
  isLoading = false;

  isModalOpen = false;
  isEditMode = false;
  editingRutaId: string | null = null;

  rutaData = {
    nombre: '',
    estado: true,
    personal: null as string | null
  };

  personal: any[] = [];
  userInitials: string = '';


  constructor(
    private api: ClientesService,
    private alertCtrl: AlertController,
    private loadingCtrl: LoadingController,
    private router: Router
  ) { }

  async ngOnInit() {
    this.getRutas();
    this.getPersonal();
    this.getUserInitials();
  }
  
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
    } catch (e) {
      this.userInitials = 'U';
    }
  }

  async getPersonal() {
    this.isLoading = true;
    try {
      const res = await this.api.getPersonal();
      this.personal = res.data.data;
    } catch (error) {
      console.log(error);
      this.presentAlert('Error', 'No se pudieron cargar los personal.');
    } finally {
      this.isLoading = false;
    }
  }

  async getRutas() {
    this.isLoading = true;
    try {
      const res = await this.api.getRutas();
      this.rutas = res.data.data;
    } catch (error) {
      console.error('Error cargando rutas:', error);
      this.presentAlert('Error', 'No se pudieron cargar las rutas.');
    } finally {
      this.isLoading = false;
    }
  }

  async saveRuta() {
    if (!this.rutaData.nombre) {
      this.presentAlert('Faltan datos', 'Ingresa un nombre para la ruta.');
      return;
    }

    const loading = await this.loadingCtrl.create({ message: this.isEditMode ? 'Actualizando...' : 'Guardando...' });
    await loading.present();

    try {
      const data = {
        nombre: this.rutaData.nombre,
        estado: this.rutaData.estado,
        personal: this.rutaData.personal || null
      };

      if (this.isEditMode && this.editingRutaId) {
        await this.api.updateRuta(this.editingRutaId, data);
        this.presentAlert('Éxito', 'Ruta actualizada correctamente.');
      }
      else {
        await this.api.addRuta(data);
        this.presentAlert('Éxito', 'Ruta creada correctamente.');
      }

      this.closeModal();
      this.getRutas();

    } catch (error: any) {
      if (error.response?.data?.error?.message?.includes("unique")) {
        this.presentAlert('Error', 'Ya existe una ruta con ese nombre.');
      } else {
        this.presentAlert('Error', 'No se pudo guardar la ruta.');
        console.error('Error guardando ruta:', error);
      }
    } finally {
      loading.dismiss();
    }
  }

  async alertDesasignar(ruta: any) {
    const alert = await this.alertCtrl.create({
      header: 'Desasignar Personal',
      message: `¿Quieres quitar a ${ruta.personal.nombres} de la ruta "${ruta.nombre}"?`,
      mode: 'ios',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Desasignar',
          cssClass: 'warning',
          handler: () => this.desasignar(ruta)
        }
      ]
    });
    await alert.present();
  }

  async desasignar(ruta: any) {
    const loading = await this.loadingCtrl.create({ message: 'Desasignando...' });
    await loading.present();

    try {
      const data = {
        personal: null
      };
      await this.api.updateRuta(ruta.documentId, data);
      this.presentAlert('Éxito', 'Personal desasignado correctamente.');
      this.getRutas();
    } catch (error) {
      console.error('Error desasignando:', error);
      this.presentAlert('Error', 'No se pudo desasignar el personal.');
    } finally {
      loading.dismiss();
    }
  }

  async confirmDelete(ruta: any) {
    const alert = await this.alertCtrl.create({
      header: 'Eliminar Ruta',
      message: `¿Estás seguro de eliminar la ruta "${ruta.nombre}"?`,
      mode: 'ios',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        { text: 'Eliminar', cssClass: 'danger', handler: () => this.deleteRuta(ruta.documentId) }
      ]
    });
    await alert.present();
  }

  async deleteRuta(documentId: string) {
    const loading = await this.loadingCtrl.create({ message: 'Eliminando...' });
    await loading.present();

    try {
      await this.api.deleteRuta(documentId);
      this.presentAlert('Éxito', 'Ruta eliminada correctamente.');
      this.getRutas();
    } catch (error: any) {
      console.error('Error al eliminar ruta:', error);
      this.presentAlert('Error', 'No se pudo eliminar la ruta.');
    } finally {
      loading.dismiss();
    }
  }


  openModal(rutaToEdit: any = null) {
    if (rutaToEdit) {
      this.isEditMode = true;
      this.editingRutaId = rutaToEdit.documentId;

      this.rutaData = {
        nombre: rutaToEdit.nombre,
        estado: rutaToEdit.estado,
        personal: rutaToEdit.personal ? rutaToEdit.personal.documentId : null
      };
    } else {
      this.isEditMode = false;
      this.editingRutaId = null;
      this.rutaData = { nombre: '', estado: true, personal: null };
    }
    this.isModalOpen = true;
  }

  closeModal() {
    this.isModalOpen = false;
  }
  async logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    console.log('Sesion cerrada')
    this.router.navigateByUrl('/login')
  }


  async presentAlert(header: string, message: string, subHeader: string = '') {
    const alert = await this.alertCtrl.create({
      header: header,
      subHeader: subHeader,
      message: message,
      buttons: ['OK'],
      mode: 'ios'
    });
    await alert.present();
  }
}