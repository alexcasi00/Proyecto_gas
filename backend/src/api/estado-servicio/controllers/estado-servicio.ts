/**
 * estado-servicio controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::estado-servicio.estado-servicio', {
    async findProgramados(ctx) {
        ctx.query = {
            ...ctx.query, // mantener los filtros originales
            filters: {
                tipo: { $eq: 'Registrado' }

            }

        }



        const result = await super.find(ctx);
        return result;
    },

});