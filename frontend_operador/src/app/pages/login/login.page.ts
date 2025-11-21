import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { AlertController } from '@ionic/angular';
import axios from 'axios';
import { Login } from 'src/app/services/login';
// import { AuthService } from 'src/app/services/auth-service';

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
  standalone: false
})
export class LoginPage implements OnInit {
  access_token: string = '';
  constructor(private api: Login, private alert: AlertController, private act: ActivatedRoute, private router: Router) {
    // console.log(this.act.snapshot.queryParams)
    this.access_token = this.act.snapshot.queryParams['access_token'];
    // console.log(this.access_token)
  }

  identifier = ""
  password = "";
  ngOnInit() {
    // console.log("Cargando...")
    if (this.access_token) {
      this.loginGoogle()

    }
  }

  async loginGoogle() {
    try {
      const res = await this.api.loginGoogle(this.access_token);
      console.log(res.data)
      this.saveToken(res)
    }
    catch (error: any) {
      console.log(error.code)
    }
  }


  async login() {
    try {
      const res = await this.api.login(this.identifier, this.password);
      console.log(res.data)
      this.saveToken(res)

    }
    catch (error: any) {
      console.log(error.code)
      if (error.code == "ERR_BAD_REQUEST") {
        this.presentAlert("Error de validacion", "Credenciales invalidas", "Revisa tu email / contraseña")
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

  async saveToken(data: any) {
    try {
      localStorage.setItem('token', data.data.jwt)
      localStorage.setItem('user', JSON.stringify(data.data.user))
      console.log('Token guardado')
      this.presentAlert('Exito', 'Sesion iniciada correctamente', 'Puedes continuar ' + data.data.user.username)
      setTimeout(() => {
        this.router.navigateByUrl('/pedidos')
      }, 2000);
    } catch (error) {
      this.presentAlert('Error', 'No se pudo guardar el token', 'Intentalo de nuevo')

    }
  }
}
