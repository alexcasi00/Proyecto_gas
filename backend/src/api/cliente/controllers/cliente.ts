/**
 * cliente controller
 */

import { factories } from '@strapi/strapi'

export default factories.createCoreController('api::cliente.cliente', {
    async findbyPhone(ctx) {
        console.log(ctx.params)
        const cliente = await strapi.documents('api::cliente.cliente').findFirst({
            populate: {
                domicilios: true,
                servicios: {
                    populate: {
                        ruta: true,
                        tipo_servicio: true,
                        estado_servicio: true,
                        domicilio: true
                    }
                }
            },
            filters: {
                telefono: {
                    $eq: ctx.params.id
                }
            },
        })
        if (!cliente) {
            return ctx.throw(404, "Cliente no encontrado")
        }
        console.log('Cliente encontrado: ', cliente)
        return cliente;
    },
    async find(ctx) {
        const user = ctx.state.user;
        if (user.role.type === 'callcenter') {
            ctx.query = {
                ...ctx.query = {
                    populate: {
                        domicilios: true,
                        servicios: {
                            populate: {
                                ruta: true,
                                tipo_servicio: true,
                                estado_servicio: true,
                                domicilio: true
                            }
                        }
                    }
                }
            }
        }
        const res = await super.find(ctx);
        return res;

    }

});


