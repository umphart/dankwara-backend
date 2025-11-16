const Joi = require('joi');

const phoneSchema = Joi.object({
  model: Joi.string().min(1).max(255).required(),
  imei: Joi.string().min(15).max(255).required(),
  supplierName: Joi.string().min(1).max(255).required(),
  purchasePrice: Joi.number().positive().precision(2).required(),
  dateIn: Joi.date().iso().required()
});

const saleSchema = Joi.object({
  phoneId: Joi.number().integer().positive().required(),
  salePrice: Joi.number().positive().precision(2).required(),
  customerName: Joi.string().min(1).max(255).required(),
  dateOut: Joi.date().iso().required()
});

const validatePhone = (req, res, next) => {
  const { error } = phoneSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

const validateSale = (req, res, next) => {
  const { error } = saleSchema.validate(req.body);
  if (error) {
    return res.status(400).json({
      error: 'Validation failed',
      details: error.details.map(detail => detail.message)
    });
  }
  next();
};

module.exports = {
  validatePhone,
  validateSale
};