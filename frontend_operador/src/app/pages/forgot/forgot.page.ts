import { Component, OnInit } from '@angular/core';
import { AlertController } from '@ionic/angular';
import { Login } from 'src/app/services/login';


@Component({
  selector: 'app-forgot',
  templateUrl: './forgot.page.html',
  styleUrls: ['./forgot.page.scss'],
  standalone: false

})
export class ForgotPage implements OnInit {
  email: string = ""
  constructor(private api: Login, private alert: AlertController) { }

  ngOnInit() {
  }

  async forgot() {
    try {
      const res = await this.api.forgotPassword(this.email);
      this.presentAlert("Exito", "", "Revisa tu bandeja de entrada")
      console.log(res)

    }
    catch (error: any) {
      console.log(error.code)
      if (error.code == "ERR_BAD_REQUEST") {
        this.presentAlert("Error de validacion", "Correo no registrado", "Revisa tus datos")
        return
      }
      if (error.code == "ERR_NETWORK") {
        this.presentAlert("Error de validacion", "No se conecto con el servidor", "Intentalo más tarde")
        return
      }
    }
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
