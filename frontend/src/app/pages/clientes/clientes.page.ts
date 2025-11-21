import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { ClientesService } from 'src/app/services/clientes-service';

@Component({
  selector: 'app-clientes',
  templateUrl: './clientes.page.html',
  styleUrls: ['./clientes.page.scss'],
  standalone: false
})
export class ClientesPage implements OnInit {

  constructor(private api: ClientesService, private alert: AlertController, private router: Router) { }
  isLoading = true;

  clientes: any[] = [];
  clienteSeleccionado: any = null;
  //Modal
  isAddClienteModalOpen = false;
  isUpdateClienteModalOpen = false;

  isAddDomicilioModalOpen = false;
  isDomiciliosModalOpen = false;

  isServiciosModalOpen = false;

  userInitials: string = '';




  //Agregar Cliente Nuevo
  ClienteData = {
    nombres: '',
    apellidos: '',
    telefono: '',
    calle: '',
    numero: '',
    colonia: '',
    cp: '',
    referencia: ''
  };

  //Editar Cliente
  ClienteUpdateData = {
    id: null,
    nombres: '',
    apellidos: '',
    telefono: ''
  }

  //Agregar domicilio
  domicilioData = {
    calle: '',
    numero: '',
    colonia: '',
    cp: '',
    referencia: ''
  };

  ngOnInit() {
    this.getClientes()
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

  async getClientes() {
    const res = await this.api.getClientes();
    this.clientes = res.data.data
    console.log("Clientes guardados: ", this.clientes)
  }
  async confirmDeleteDomicilio(domicilio: any) {
    const alert = await this.alert.create({
      header: 'Eliminar Domicilio',
      message: `¿Estás seguro? Esta acción no se puede deshacer.`,
      mode: 'ios',
      buttons: [
        { text: 'Cancelar', role: 'cancel' },
        {
          text: 'Eliminar',
          cssClass: 'danger', // Para que se vea rojo
          handler: () => { this.deleteDomicilio(domicilio.documentId); }
        }
      ]
    });
    await alert.present();
  }

  async deleteDomicilio(id: any) {
    try {
      await this.api.deleteDomicilio(id);

      if (this.clienteSeleccionado) {
        this.clienteSeleccionado.domicilios = this.clienteSeleccionado.domicilios.filter(
          (d: any) => d.documentId !== id
        );
      }

      this.presentAlert('Éxito', 'Domicilio eliminado', '');
      this.getClientes();
    } catch (error) {
      console.error(error);
      this.presentAlert('Error', 'No se pudo eliminar', 'Intenta de nuevo.');
    }
  }

  //Modal Agregar Cliente
  openAddClienteModal() {
    this.ClienteData = {
      nombres: '',
      apellidos: '',
      telefono: '',
      calle: '',
      numero: '',
      colonia: '',
      cp: '',
      referencia: ''
    }
    this.isAddClienteModalOpen = true;
  }

  async addCliente() {
    try {
      const cliente = await this.api.addCliente(this.ClienteData);
      const clienteId = cliente.data.data.documentId;
      const domicilio = await this.api.addDomicilio(this.ClienteData, clienteId);
      const domicilioId = domicilio.data.data.documentId;
      this.isAddClienteModalOpen = false;
      this.presentAlert("Exito", "Cliente agregado correctamente", "Puedes continuar")
      await this.getClientes()
    }
    catch (error: any) {
      if (error.response.data.error.message == "This attribute must be unique") {
        this.presentAlert("Teléfono Duplicado", "Error", "El número de teléfono ya pertenece a otro cliente.")
      }
    }
  }

  //Modal Actualizar Cliente
  openUpdateClienteModal(cliente: any) {
    this.ClienteUpdateData = {
      id: cliente.documentId,
      nombres: cliente.nombres,
      apellidos: cliente.apellidos,
      telefono: cliente.telefono
    },
      this.isUpdateClienteModalOpen = true;
  }

  async updateCliente() {
    try {
      await this.api.updateCliente(this.ClienteUpdateData);
      this.closeUpdateClienteModal();
      this.presentAlert("Exito", "Cliente actualizado correctamente", "Puedes continuar")
      this.getClientes();
    } catch (error: any) {
      if (error.response.data.error.message == "This attribute must be unique") {
        this.presentAlert("Teléfono Duplicado", "Error", "El número de teléfono ya pertenece a otro cliente.")
      }
    }
  }

  //Eliminar Cliente
  async confirmDelete(cliente: any) {
    const alert = await this.alert.create({
      header: 'Confirmar Eliminación',
      subHeader: `${cliente.nombres} ${cliente.apellidos}`,
      message: `Se eliminarán también sus ${cliente.domicilios?.length || 0}`,
      buttons: [
        {
          text: 'Cancelar',
          role: 'cancel',
        }, {
          text: 'Eliminar',
          cssClass: 'danger',
          handler: () => {
            this.deleteCliente(cliente);
          }
        }
      ],
      mode: 'ios'
    });
    await alert.present();
  }

  async deleteCliente(cliente: any) {
    const loading = await this.alert.create({ header: 'Eliminando...', backdropDismiss: false });

    try {
      console.log("Iniciando borrado en cascada para:", cliente.nombres);


      if (cliente.domicilios && cliente.domicilios.length > 0) {
        const promesasDomicilios = cliente.domicilios.map((domicilio: any) =>
          this.api.deleteDomicilio(domicilio.documentId)
        );
        await Promise.all(promesasDomicilios);
        console.log("Domicilios eliminados");
      }

      await this.api.deleteCliente(cliente.documentId);
      console.log("Cliente eliminado");

      this.presentAlert('Éxito', 'Cliente y sus datos eliminados correctamente', '');
      this.getClientes();

    } catch (error) {
      console.error(error);
      this.presentAlert('Error', 'Hubo un problema al eliminar los datos asociados.', 'Inténtalo de nuevo.');
    }
  }


  //Modal Agregar Domicilio
  openAddDomicilioModal() {
    this.domicilioData = {
      calle: '',
      numero: '',
      colonia: '',
      cp: '',
      referencia: ''
    };
    this.isDomiciliosModalOpen = false;
    this.isAddDomicilioModalOpen = true;
  }

  async addDomicilio() {
    await this.api.addDomicilio(this.domicilioData, this.clienteSeleccionado.id);
    this.isAddDomicilioModalOpen = false;
    this.presentAlert("Exito", "Domicilio agregado correctamente", "Puedes continuar")
    await this.getClientes()
  }

  //Modal Domicilio
  openDomiciliosModal(cliente: any) {
    this.clienteSeleccionado = cliente;
    this.isDomiciliosModalOpen = true;
  }

  //Modal Servicio
  openServiciosModal(cliente: any) {
    this.clienteSeleccionado = cliente;
    this.isServiciosModalOpen = true;
  }

  addServicio() {

  }

  //Cerrar Modales
  closeModal() {
    this.isAddClienteModalOpen = false;
    this.isDomiciliosModalOpen = false;
    this.isServiciosModalOpen = false;
  }

  closeModalAddDomicilio() {
    this.isAddDomicilioModalOpen = false;
    this.domicilioData = {
      calle: '',
      numero: '',
      colonia: '',
      cp: '',
      referencia: ''
    },
      this.clienteSeleccionado = null;
  }

  closeAddClienteModal() {
    this.isAddClienteModalOpen = false;
    this.ClienteData = {
      nombres: '',
      apellidos: '',
      telefono: '',
      calle: '',
      numero: '',
      colonia: '',
      cp: '',
      referencia: ''
    },
      this.clienteSeleccionado = null;
  }

  closeUpdateClienteModal() {
    this.isUpdateClienteModalOpen = false;
    this.ClienteUpdateData = {
      id: null,
      nombres: '',
      apellidos: '',
      telefono: ''
    }
  }

  async logout() {
    localStorage.removeItem('token')
    localStorage.removeItem('user')
    console.log('Sesion cerrada')
    this.router.navigateByUrl('/login')
  }

  async presentAlert(header: string, subHeader: string, message: string) {
    const alert = await this.alert.create({
      header: header,
      subHeader: subHeader,
      message: message,
      buttons: ['Ok'],
      mode: 'ios'
    });

    await alert.present();
  }
}
