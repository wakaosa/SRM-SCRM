import { Request, Response, NextFunction } from 'express';

export const errorHandler = (
  error: Error,
  req: Request,
  res: Response,
  next: NextFunction
) => {
  console.error('Error:', error);

  const statusCode = res.statusCode !== 200 ? res.statusCode : 500;

  res.status(statusCode).json({
    success: false,
    error: error.message || 'サーバーエラーが発生しました',
    stack: process.env.NODE_ENV === 'development' ? error.stack : undefined
  });
};
