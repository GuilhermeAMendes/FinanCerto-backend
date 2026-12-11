import {
  GenerateConsolidatedReportUseCase,
  InvalidReportQueryError,
} from "@/application/use-cases/report/GenerateConsolidatedReport.usecase.js";
import { CategoryRepository } from "@/infra/repository/prisma/category.repository.js";
import { TransactionRepository } from "@/infra/repository/prisma/transaction.repository.js";
import { Request, Response } from "express";

function optionalQueryValue(value: unknown): string | undefined {
  if (value === undefined || value === "") return undefined;
  if (typeof value !== "string") {
    throw new InvalidReportQueryError(
      "Cada filtro de data deve ser informado uma única vez.",
    );
  }
  return value;
}

export class ReportController {
  async getConsolidated(req: Request, res: Response): Promise<Response> {
    try {
      const userId = res.locals.userId as string;
      const useCase = new GenerateConsolidatedReportUseCase(
        new TransactionRepository(),
        new CategoryRepository(),
      );

      const report = await useCase.execute(userId, {
        startDate: optionalQueryValue(req.query.startDate),
        endDate: optionalQueryValue(req.query.endDate),
      });

      return res.status(200).json(report);
    } catch (error) {
      if (error instanceof InvalidReportQueryError) {
        return res.status(400).json({ error: error.message });
      }
      return res
        .status(500)
        .json({ error: "Não foi possível gerar o relatório consolidado." });
    }
  }
}
