import { Component, OnInit } from '@angular/core';
import { ActivatedRoute } from '@angular/router';
import { AlertController } from '@ionic/angular';
import { AuthService } from 'src/app/services/auth-service';

@Component({
  selector: 'app-reset',
  templateUrl: './reset.page.html',
  styleUrls: ['./reset.page.scss'],
  standalone: false

})
export class ResetPage implements OnInit {

  constructor(private api: AuthService, private act: ActivatedRoute, private alert: AlertController) {
    this.code = this.act.snapshot.paramMap.get('code') as string;
  }

  code: string = ""
  password: string = ""
  passwordConfirmation: string = ""

  ngOnInit() {
  }
  async resetPassword() {
    try {
      const res = await this.api.resetPassword(this.code, this.password, this.passwordConfirmation)
      console.log(res)

    }
    catch (error: any) {
      if (error.response?.data?.error.message == "Incorrect code provided") {
        this.presentAlert("Error de validacion", "Correo no registrado", "Revisa tus datos")
        return
      }
      if (error.response?.data?.error.message == "code is a required field") {
        this.presentAlert("Error de validacion", "No se conecto con el servidor", "Intentalo más tarde")
        return
      }
      if (error.response?.data?.error.message == "code is a required field") {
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
