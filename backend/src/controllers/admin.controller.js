const adminService = require('../services/admin.service');

async function publicSettings(req, res, next) {
  try {
    const data = await adminService.getPublicSettings();
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function overview(req, res, next) {
  try {
    const data = await adminService.getAdminOverview();
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function createCategory(req, res, next) {
  try {
    const data = await adminService.createCategory(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateCategory(req, res, next) {
  try {
    const data = await adminService.updateCategory(req.params.id, req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function deleteCategory(req, res, next) {
  try {
    await adminService.deleteCategory(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function createQuestion(req, res, next) {
  try {
    const data = await adminService.createQuestion(req.body);
    res.status(201).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateQuestion(req, res, next) {
  try {
    const data = await adminService.updateQuestion(req.params.id, req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function approveQuestion(req, res, next) {
  try {
    const data = await adminService.approveLlmQuestion(req.params.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function deleteQuestion(req, res, next) {
  try {
    await adminService.deleteQuestion(req.params.id);
    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const data = await adminService.updateSettings(req.body);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function testLlm(req, res, next) {
  try {
    const data = await adminService.testLlm(req.body?.model);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  publicSettings,
  overview,
  createCategory,
  updateCategory,
  deleteCategory,
  createQuestion,
  updateQuestion,
  approveQuestion,
  deleteQuestion,
  updateSettings,
  testLlm
};
