import type { NextFunction, Request, Response } from "express";

type AsyncController<P = unknown, ResBody = unknown, ReqBody = unknown> = (
  req: Request<P, ResBody, ReqBody>,
  res: Response,
  next: NextFunction
) => Promise<void>;

export const asyncHandler =
  <P = unknown, ResBody = unknown, ReqBody = unknown>(
    controller: AsyncController<P, ResBody, ReqBody>
  ) =>
  (req: Request, res: Response, next: NextFunction): void => {
    Promise.resolve(
      controller(req as Request<P, ResBody, ReqBody>, res, next)
    ).catch(next);
  };
