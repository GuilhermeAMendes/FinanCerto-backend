import {
  InvalidTransactionHistoryQueryError,
  ListTransactionsUseCase,
} from "@/application/use-cases/transaction/ListTransactions.usecase.js";
import { CreateTransactionUseCase } from "@/application/use-cases/transaction/CreateTransaction.usecase.js";
import { DeleteTransactionUseCase } from "@/application/use-cases/transaction/DeleteTransaction.usecase.js";
import { TransactionApplicationError } from "@/application/use-cases/transaction/TransactionInput.js";
import { UpdateTransactionUseCase } from "@/application/use-cases/transaction/UpdateTransaction.usecase.js";
import { CategoryRepository } from "@/infra/repository/prisma/category.repository.js";
import { TransactionRepository } from "@/infra/repository/prisma/transaction.repository.js";
import { Request, Response } from "express";

function optionalQueryValue(value: unknown): string | undefined {
  if (value === undefined) return undefined;
  if (typeof value !== "string") {
    throw new InvalidTransactionHistoryQueryError(
      "Cada filtro deve ser informado uma única vez.",
    );
  }
  return value;
}

export class TransactionController {
  private handleError(error: unknown, res: Response): Response {
    if (error instanceof TransactionApplicationError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    return res
      .status(500)
      .json({ error: "Não foi possível processar a movimentação." });
  }

  async create(req: Request, res: Response): Promise<Response> {
    try {
      const userId = res.locals.userId as string;
      const useCase = new CreateTransactionUseCase(
        new TransactionRepository(),
        new CategoryRepository(),
      );
      const transaction = await useCase.execute(userId, req.body);
      return res.status(201).json(transaction);
    } catch (error) {
      return this.handleError(error, res);
    }
  }

  async getHistory(req: Request, res: Response): Promise<Response> {
    try {
      const userId = res.locals.userId as string;
      const useCase = new ListTransactionsUseCase(new TransactionRepository());
      const transactions = await useCase.execute(userId, {
        startDate: optionalQueryValue(req.query.startDate),
        endDate: optionalQueryValue(req.query.endDate),
        categoryId: optionalQueryValue(req.query.categoryId),
        type: optionalQueryValue(req.query.type),
      });

      return res.status(200).json(transactions);
    } catch (error) {
      if (error instanceof InvalidTransactionHistoryQueryError) {
        return res.status(400).json({ error: error.message });
      }
      return res
        .status(500)
        .json({ error: "Não foi possível consultar o histórico." });
    }
  }

  async update(req: Request, res: Response): Promise<Response> {
    try {
      const userId = res.locals.userId as string;
      const useCase = new UpdateTransactionUseCase(
        new TransactionRepository(),
        new CategoryRepository(),
      );
      const transaction = await useCase.execute(
        String(req.params.id),
        userId,
        req.body,
      );
      return res.status(200).json(transaction);
    } catch (error) {
      return this.handleError(error, res);
    }
  }

  async delete(req: Request, res: Response): Promise<Response> {
    try {
      const userId = res.locals.userId as string;
      const useCase = new DeleteTransactionUseCase(new TransactionRepository());
      await useCase.execute(String(req.params.id), userId);
      return res.status(204).send();
    } catch (error) {
      return this.handleError(error, res);
    }
  }
}
