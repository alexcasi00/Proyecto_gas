// /**
//  * ruta router
//  */

// import { factories } from '@strapi/strapi';

// export default factories.createCoreRouter('api::ruta.ruta');
export default {
    routes: [
        {
            method: 'GET',
            path: '/rutas',
            handler: 'ruta.find'
        },
        {
            method: 'POST',
            path: '/rutas',
            handler: 'ruta.create'
        },
        {
            method: 'PUT',
            path: '/rutas/:id',
            handler: 'ruta.update'
        },
        {
            method: 'DELETE',
            path: '/rutas/:id',
            handler: 'ruta.delete'
        }

    ]
}