export class AuthController {
  constructor(authService) {
    this.authService = authService;
  }

  login = async (req, res, next) => {
    try {
      const data = await this.authService.login(req.body);
      return res.status(200).json({ data });
    } catch (err) {
      return next(err);
    }
  };

  register = async (req, res, next) => {
  try {
    const data = await this.authService.registerUser(req.body);
    return res.status(201).json({ data });
  } catch (err) {
    return next(err);
  }
};

  registerCompany = async (req, res, next) => {
    try {
      const data = await this.authService.registerCompany(req.body);
      return res.status(201).json({ data });
    } catch (err) {
      return next(err);
    }
  };
}