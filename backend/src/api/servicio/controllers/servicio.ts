/**
 * servicio controller
 */

import { factories } from '@strapi/strapi'
import { Temporal } from '@js-temporal/polyfill';

export default factories.createCoreController('api::servicio.servicio', {
    async getServiciosByRuta(ctx) {

    },
    async find(ctx) {
        console.log("Datos del Usuario", ctx.state.user);
        const user = ctx.state.user;
        if (user.role.type === 'operador') {
            ctx.query = {
                ...ctx.query,
                populate: {
                    domicilio: true,
                },
                filters: {
                    ruta: {
                        personal: {
                            users_permissions_user: {
                                id: {
                                    $eq: user.id
                                }
                            }
                        }
                    }
                }
            }
        } else {
            ctx.query = {
                populate: {
                    domicilio: true,
                    cliente: true,
                    ruta: true
                }
            }
        }
        const result = await super.find(ctx);
        return result;
    },

    async update(ctx) {
        const user = ctx.state.user;
        const documentId = ctx.params.id;
        if (user.role.type == 'operador') {
            const servicio = await strapi.documents('api::servicio.servicio').findOne({
                documentId: documentId,
                filters: {
                    ruta: {
                        personal: {
                            users_permissions_user: {
                                id: {
                                    $eq: user.id
                                }
                            }
                        }
                    }
                }
            })
            console.log("Servicio a modificar", servicio)
            if (!servicio) {
                return ctx.unauthorized(`No tienes permiso para modificar este servicio`);
            }
            ctx.request.body.data = {
                "estado_servicio": ctx.request.body.data.estado_servicio,
                "monto": ctx.request.body.data.monto,
                "nota": ctx.request.body.data.nota,
                "fecha_surtido": ctx.request.body.data.fecha_surtido,
                "observacion":ctx.request.body.data.observacion
            };
        }
        const result = await super.update(ctx);
        return result;

    },


    async delete(ctx) {
        const user = ctx.state.user;
        const documentId = ctx.params.id;
        if (user.role.type == 'operador') {
            const servicio = await strapi.documents('api::servicio.servicio').findOne({
                documentId: documentId,
                filters: {
                    ruta: {
                        personal: {
                            users_permissions_user: {
                                id: {
                                    $eq: user.id
                                }
                            }
                        }
                    }
                }
            })
            console.log("Servicio a modificar", servicio)
            if (!servicio) {
                return ctx.unauthorized(`No tienes permiso para modificar este servicio`);
            }
            ctx.params.documentId = {
                "documentId": ctx.params.documentId
            };
            console.log('Servicio borrado: ', ctx.params.documentId)
        }
        const result = await super.delete(ctx);
        return result;

    },
    async findbydate(ctx) {
        const user = ctx.state.user;

        const today = Temporal.Now.plainDateISO().toString();
        const startOfDay = `${today}T00:00:00.000-06:00`;
        const endOfDay = `${today}T23:59:59.999-06:00`;

        console.log(`Pedidos para: ${today}`);

        const dateFilter = {
            $or: [
                { fecha_programado: { $between: [startOfDay, endOfDay] } },
                {
                    $and: [
                        { fecha_registrado: { $between: [startOfDay, endOfDay] } },
                        { fecha_programado: { $null: true } }
                    ]
                }
            ]
        };

        let userFilter = {};

        if (user.role.type === 'operador') {
            userFilter = {
                ruta: {
                    personal: {
                        users_permissions_user: {
                            id: { $eq: user.id }
                        }
                    }
                }
            };
        }

        ctx.query = {
            ...ctx.query,
            populate: {
                cliente: true,
                domicilio: true,
                estado_servicio: true,
                tipo_servicio: true,
                ruta: true,
            },
            filters: {
                $and: [
                    dateFilter,
                    userFilter
                ]
            },
            // sort: ['createdAt:desc']
        };

        const result = await super.find(ctx);
        return result;
    },

    async findbydateprogramados(ctx) {
        const today = Temporal.Now.plainDateISO().toString().split('T')[0];
        const startOfDay = `${today}T00:00:00.000Z`;
        const endOfDay = `${today}T23:59:59.999Z`;

        ctx.query = {
            ...ctx.query,
            populate: {
                cliente: true,
                domicilio: true,
                estado_servicio: true,
                tipo_servicio: true,
                ruta: {
                    populate: { personal: true }
                }
            },
            filters: {
                $or: [
                    { fecha_programado: { $between: [startOfDay, endOfDay] } },
                    { fecha_registrado: { $between: [startOfDay, endOfDay] } },
                    { fecha_cancelado: { $between: [startOfDay, endOfDay] } },
                    { fecha_surtido: { $between: [startOfDay, endOfDay] } }
                ]
            }
        }

        const result = await super.find(ctx);
        return result
    },

    async getPedidosFiltrados(ctx) {
        try {
            const { fechaInicio, fechaFin, estado, ruta } = ctx.request.query;

            if (!fechaInicio || !fechaFin) {
                return ctx.badRequest('Faltan fechas');
            }

            const start = new Date(String(fechaInicio) + 'T00:00:00');
            start.setHours(0, 0, 0, 0);

            const end = new Date(String(fechaFin) + 'T00:00:00');
            end.setHours(23, 59, 59, 999);

            const startISO = start.toISOString();
            const endISO = end.toISOString();

            console.log(`Buscando entre: ${startISO} y ${endISO}`);

            const dateOrFilter = {
                $or: [
                    { fecha_programado: { $between: [startISO, endISO] as [string, string] } },
                    { fecha_registrado: { $between: [startISO, endISO] as [string, string] } },
                    { fecha_cancelado: { $between: [startISO, endISO] as [string, string] } },
                    { fecha_surtido: { $between: [startISO, endISO] as [string, string] } }
                ]
            };

            const filters: any = { $and: [dateOrFilter] };

            if (estado && estado !== 'todos') {
                filters.$and.push({
                    estado_servicio: {
                        documentId: { $eq: estado }
                    }
                });
            }


            if (ruta && ruta !== 'todas' && ruta !== '') {
                filters.$and.push({
                    ruta: {
                        documentId: { $eq: ruta }
                    }
                });
                console.log(`Filtrando por ruta: ${ruta}`);
            }

            const entries = await strapi.documents('api::servicio.servicio').findMany({
                filters: filters,
                populate: {
                    cliente: true,
                    domicilio: true,
                    estado_servicio: true,
                    tipo_servicio: true,
                    ruta: {
                        populate: { personal: true }
                    }
                },
                sort: 'createdAt:desc'
            });

            return { data: entries };

        } catch (err) {
            console.error(err);
            ctx.body = err;
        }
    }

});
