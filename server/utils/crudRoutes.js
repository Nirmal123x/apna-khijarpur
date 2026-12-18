const mongoose = require("mongoose");

function validId(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(400).json({ error: "Invalid record ID." });
    return false;
  }
  return true;
}

function registerCrudRoutes(router, model, path) {
  router.get(path, async (_req, res, next) => {
    try {
      return res.json({ items: await model.find().sort({ createdAt: -1 }) });
    } catch (error) {
      return next(error);
    }
  });

  router.post(path, async (req, res, next) => {
    try {
      return res.status(201).json({ item: await model.create(req.body) });
    } catch (error) {
      return next(error);
    }
  });

  router.put(`${path}/:id`, async (req, res, next) => {
    if (!validId(req, res)) return;
    try {
      const item = await model.findByIdAndUpdate(req.params.id, req.body, {
        new: true,
        runValidators: true,
      });
      if (!item) return res.status(404).json({ error: "Record not found." });
      return res.json({ item });
    } catch (error) {
      return next(error);
    }
  });

  router.delete(`${path}/:id`, async (req, res, next) => {
    if (!validId(req, res)) return;
    try {
      const item = await model.findByIdAndDelete(req.params.id);
      if (!item) return res.status(404).json({ error: "Record not found." });
      return res.json({ success: true });
    } catch (error) {
      return next(error);
    }
  });
}

module.exports = { validId, registerCrudRoutes };
