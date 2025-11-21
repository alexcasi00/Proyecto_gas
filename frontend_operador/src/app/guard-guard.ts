import { CanActivateFn } from '@angular/router';
import axios from 'axios';
import { environment } from 'src/environments/environment';

export const guardGuard: CanActivateFn = async (route, state) => {
  const url = environment.apiUrl;
  const token = localStorage.getItem('token');
  if (!token) {
    window.alert('Debes iniciar sesión para continuar.');
    window.location.href = '/login';
    return false;
  }
  else {
    try {
      const user = await axios.get(url + '/users/me?populate=*', {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (user.data.role.type == "callcenter" || user.data.role.type == "admin" || user.data.role.type == "operador") {
        return true;
      }
      else {
        window.alert('No tienes permisos de administrador para acceder a esta sección.');

        window.location.href = '/login';
        return false; 
      }


    } catch (error: any) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      console.log(error);
      window.alert('Debes iniciar sesión para continuar.');
      window.location.href = '/login';
      return false;


    }
  }
  window.location.href = '/login';
  return false;
};
