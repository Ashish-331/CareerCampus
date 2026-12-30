const attemptService = require('../services/attempt.service');

async function list(req, res, next) {
  try {
    const attempts = await attemptService.listAttempts(req.user.id);
    res.status(200).json({ success: true, data: attempts });
  } catch (err) {
    next(err);
  }
}

async function start(req, res, next) {
  try {
    const result = await attemptService.start(req.user.id);
    res.status(201).json({
      success: true,
      message: 'Assessment started',
      data: result
    });
  } catch (err) {
    next(err);
  }
}

async function getOne(req, res, next) {
  try {
    const data = await attemptService.getAttempt(req.params.attemptId, req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function responses(req, res, next) {
  try {
    const result = await attemptService.response(req.params.attemptId, req.body.answers, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Responses saved',
      data: result
    });
  } catch (err) {
    next(err);
  }
}

async function advance(req, res, next) {
  try {
    const data = await attemptService.advanceStage(req.params.attemptId, req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function submit(req, res, next) {
  try {
    const reportData = await attemptService.submit(req.params.attemptId, req.user.id);
    res.status(200).json({
      success: true,
      message: 'Assessment submitted',
      data: reportData
    });
  } catch (err) {
    next(err);
  }
}

async function report(req, res, next) {
  try {
    const reportData = await attemptService.getReport(req.params.attemptId, req.user.id);
    res.status(200).json({ success: true, data: reportData });
  } catch (err) {
    next(err);
  }
}

async function remove(req, res, next) {
  try {
    const data = await attemptService.deleteAttempt(req.params.attemptId, req.user.id);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

async function updateChecklist(req, res, next) {
  try {
    const checklistDone = await attemptService.toggleChecklist(
      req.params.attemptId,
      req.user.id,
      req.body.checklistDone
    );
    res.status(200).json({ success: true, data: { checklistDone } });
  } catch (err) {
    next(err);
  }
}

async function share(req, res, next) {
  try {
    const token = await attemptService.createShareToken(req.params.attemptId, req.user.id);
    res.status(200).json({ success: true, data: { shareToken: token } });
  } catch (err) {
    next(err);
  }
}

async function unshare(req, res, next) {
  try {
    await attemptService.revokeShareToken(req.params.attemptId, req.user.id);
    res.status(200).json({ success: true });
  } catch (err) {
    next(err);
  }
}

async function sharedReport(req, res, next) {
  try {
    const data = await attemptService.getSharedReport(req.params.token);
    res.status(200).json({ success: true, data });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  list,
  start,
  getOne,
  responses,
  advance,
  submit,
  report,
  remove,
  updateChecklist,
  share,
  unshare,
  sharedReport
};
