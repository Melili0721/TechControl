// workLogs.controller.js
export class WorkLogsController {
  constructor(workLogsService) {
    this.workLogsService = workLogsService;
  }

  catalogo = async (req, res, next) => {
    try {
      const data = await this.workLogsService.getCatalogo(req.user);
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  };

  list = async (req, res, next) => {
    try {
      const data = await this.workLogsService.list(req.user);
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  };

  create = async (req, res, next) => {
    try {
      const data = await this.workLogsService.create(req.user, req.body);
      return res.status(201).json({ data });
    } catch (err) {
      return next(err);
    }
  };
}