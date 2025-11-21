/**
 * estado-servicio router
 */

import { factories } from '@strapi/strapi';

// export default factories.createCoreRouter('api::estado-servicio.estado-servicio');
export default {
    routes: [
        {
            method: 'GET',
            path: '/estado-servicios',
            handler: 'estado-servicio.find'
        },
        {
            method: 'POST',
            path: '/estado-servicios',
            handler: 'estado-servicio.create'
        },
        {
            method: 'PUT',
            path: '/estado-servicios/:id',
            handler: 'estado-servicio.update'
        },
        {
            method: 'DELETE',
            path: '/estado-servicios/:id',
            handler: 'estado-servicio.delete'
        },
        {
            method: 'GET',
            path: '/estado-programado',
            handler: 'estado-servicio.findProgramados'
        },
    ]
}