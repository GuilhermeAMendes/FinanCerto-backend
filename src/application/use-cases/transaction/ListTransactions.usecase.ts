import type {
  TransactionHistoryFilters,
  TransactionHistoryGateway,
} from "@/domain/gateway/transaction.gateway.js";

export interface TransactionHistoryQuery {
  startDate?: string;
  endDate?: string;
  categoryId?: string;
  type?: string;
}

export class InvalidTransactionHistoryQueryError extends Error {
  constructor(message: string) {
    super(message);
    this.name = "InvalidTransactionHistoryQueryError";
  }
}

function parseDate(value: string | undefined, endOfDay: boolean): Date | undefined {
  if (value === undefined) return undefined;

  const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(value);
  const date = new Date(
    dateOnly
      ? `${value}T${endOfDay ? "23:59:59.999" : "00:00:00.000"}Z`
      : value,
  );

  if (Number.isNaN(date.getTime())) {
    throw new InvalidTransactionHistoryQueryError(
      "Informe datas válidas no formato AAAA-MM-DD ou ISO 8601.",
    );
  }

  if (dateOnly && date.toISOString().slice(0, 10) !== value) {
    throw new InvalidTransactionHistoryQueryError("A data informada não existe.");
  }

  return date;
}

function parseType(value: string | undefined): "INCOME" | "EXPENSE" | undefined {
  if (value === undefined) return undefined;

  const normalized = value.trim().toLocaleUpperCase("pt-BR");
  if (["INCOME", "RECEITA"].includes(normalized)) return "INCOME";
  if (["EXPENSE", "DESPESA", "SAIDA", "SAÍDA"].includes(normalized)) {
    return "EXPENSE";
  }

  throw new InvalidTransactionHistoryQueryError(
    "O tipo deve ser INCOME (receita) ou EXPENSE (despesa).",
  );
}

export class ListTransactionsUseCase {
  constructor(private transactionGateway: TransactionHistoryGateway) {}

  async execute(userId: string, query: TransactionHistoryQuery) {
    const startDate = parseDate(query.startDate, false);
    const endDate = parseDate(query.endDate, true);

    if (startDate && endDate && startDate > endDate) {
      throw new InvalidTransactionHistoryQueryError(
        "A data inicial deve ser anterior ou igual à data final.",
      );
    }

    const filters: TransactionHistoryFilters = {
      startDate,
      endDate,
      categoryId: query.categoryId?.trim() || undefined,
      type: parseType(query.type),
    };

    const transactions = await this.transactionGateway.findAllByUserId(
      userId,
      filters,
    );
    return transactions.map((transaction) => transaction.toJSON());
  }
}
