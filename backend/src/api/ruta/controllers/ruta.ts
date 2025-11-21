/**
 * ruta controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::ruta.ruta', {
    async find(ctx) {
        ctx.query = {
            ...ctx.query,
            populate: {
                personal: true,
            }
        }

        const result = await super.find(ctx);//obtener los datos originales
        return result; //retornar los datos
    },
});
