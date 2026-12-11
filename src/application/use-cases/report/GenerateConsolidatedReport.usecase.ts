import type { CategoryGateway } from "@/domain/gateway/category.gateway.js";
import type { TransactionHistoryGateway } from "@/domain/gateway/transaction.gateway.js";

export interface ConsolidatedReportQuery {
  startDate?: string;
  endDate?: string;
}

export class InvalidReportQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidReportQueryError";
  }
}

function parseDate(
  value: string | undefined,
  endOfDay: boolean,
): Date | undefined {
  if (!value) return undefined;

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(
    dateOnly
      ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
      : value,
  );

  if (Number.isNaN(date.getTime())) {
    throw new InvalidReportQueryError(
      "Informe datas válidas no formato AAAA-MM-DD ou ISO 8601.",
    );
  }

  if (dateOnly && date.toISOString().slice(0, 10) !== value) {
    throw new InvalidReportQueryError("A data informada não existe.");
  }

  return date;
}

export class GenerateConsolidatedReportUseCase {
  constructor(
    private transactionGateway: TransactionHistoryGateway,
    private categoryGateway: CategoryGateway,
  ) {}

  async execute(userId: string, query: ConsolidatedReportQuery) {
    const startDate = parseDate(query.startDate, false);
    const endDate = parseDate(query.endDate, true);

    if (startDate && endDate && startDate > endDate) {
      throw new InvalidReportQueryError(
        "A data inicial deve ser anterior ou igual à data final.",
      );
    }

    const [transactions, categories] = await Promise.all([
      this.transactionGateway.findAllByUserId(userId, { startDate, endDate }),
      this.categoryGateway.findAllByUserIdOrGlobal(userId),
    ]);

    const categoryMap = new Map(categories.map((cat) => [cat.id, cat.name]));

    let totalIncome = 0;
    let totalExpenses = 0;
    let incomeCount = 0;
    let expenseCount = 0;

    const categoryAccumulator = new Map<
      string,
      {
        categoryId: string;
        categoryName: string;
        totalIncome: number;
        totalExpenses: number;
        transactionCount: number;
      }
    >();

    const formattedTransactions = transactions.map((tx) => {
      const json = tx.toJSON();
      const categoryName = categoryMap.get(json.categoryId) ?? "Sem categoria";

      if (json.type === "INCOME") {
        totalIncome += json.amount;
        incomeCount += 1;
      } else {
        totalExpenses += json.amount;
        expenseCount += 1;
      }

      const current = categoryAccumulator.get(json.categoryId) ?? {
        categoryId: json.categoryId,
        categoryName,
        totalIncome: 0,
        totalExpenses: 0,
        transactionCount: 0,
      };

      if (json.type === "INCOME") {
        current.totalIncome += json.amount;
      } else {
        current.totalExpenses += json.amount;
      }
      current.transactionCount += 1;
      categoryAccumulator.set(json.categoryId, current);

      return {
        ...json,
        categoryName,
      };
    });

    const byCategory = Array.from(categoryAccumulator.values())
      .map((item) => ({
        ...item,
        totalIncome: Number(item.totalIncome.toFixed(2)),
        totalExpenses: Number(item.totalExpenses.toFixed(2)),
        balance: Number((item.totalIncome - item.totalExpenses).toFixed(2)),
      }))
      .sort((a, b) => b.totalExpenses - a.totalExpenses);

    return {
      generatedAt: new Date().toISOString(),
      period: {
        startDate: query.startDate ?? null,
        endDate: query.endDate ?? null,
      },
      summary: {
        totalIncome: Number(totalIncome.toFixed(2)),
        totalExpenses: Number(totalExpenses.toFixed(2)),
        balance: Number((totalIncome - totalExpenses).toFixed(2)),
        transactionCount: transactions.length,
        incomeCount,
        expenseCount,
      },
      byCategory,
      transactions: formattedTransactions,
    };
  }
}
