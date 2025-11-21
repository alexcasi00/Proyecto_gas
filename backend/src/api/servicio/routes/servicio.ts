/**
 * servicio router
 */

import { factories } from '@strapi/strapi';

// export default factories.createCoreRouter('api::servicio.servicio');
export default {
    routes: [
        {
            method: 'GET',
            path: '/servicios',
            handler: 'servicio.find'
        },
        {
            method: 'GET',
            path: '/servicios_today',
            handler: 'servicio.findbydate'
        },
        {
            method: 'GET',
            path: '/servicios_programados',
            handler: 'servicio.findbydateprogramados'
        },
        {
            method: 'POST',
            path: '/servicios',
            handler: 'servicio.create'
        },
        {
            method: 'PUT',
            path: '/servicios/:id',
            handler: 'servicio.update'
        },
        {
            method: 'DELETE',
            path: '/servicios/:id',
            handler: 'servicio.delete'
        },
        {
            method: 'GET',
            path: '/pedidos-filtrados',
            handler: 'servicio.getPedidosFiltrados'
        },

    ]
}
