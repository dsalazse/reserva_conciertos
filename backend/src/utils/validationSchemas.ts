import Joi from 'joi';

export const empresaSchemas = {
  create: Joi.object({
    nombre: Joi.string().required().min(1).max(255).messages({
      'string.empty': 'El nombre de la empresa es requerido',
      'string.min': 'El nombre de la empresa debe tener al menos 1 caracter',
      'string.max': 'El nombre de la empresa no puede exceder 255 caracteres',
      'any.required': 'El nombre de la empresa es requerido'
    })
  }),

  update: Joi.object({
    nombre: Joi.string().optional().min(1).max(255).messages({
      'string.empty': 'El nombre de la empresa no puede estar vacío',
      'string.min': 'El nombre de la empresa debe tener al menos 1 caracter',
      'string.max': 'El nombre de la empresa no puede exceder 255 caracteres'
    })
  }),

  params: Joi.object({
    id: Joi.number().integer().positive().required().messages({
      'number.base': 'El ID debe ser un número',
      'number.integer': 'El ID debe ser un número entero',
      'number.positive': 'El ID debe ser un número positivo',
      'any.required': 'El ID es requerido'
    })
  }),

  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1).messages({
      'number.base': 'La página debe ser un número',
      'number.integer': 'La página debe ser un número entero',
      'number.min': 'La página debe ser mayor o igual a 1'
    }),
    limit: Joi.number().integer().min(1).max(100).optional().default(10).messages({
      'number.base': 'El límite debe ser un número',
      'number.integer': 'El límite debe ser un número entero',
      'number.min': 'El límite debe ser mayor o igual a 1',
      'number.max': 'El límite no puede exceder 100'
    })
  })
};
