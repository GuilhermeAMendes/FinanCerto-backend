import type { TransactionType } from "@/domain/entity/Transaction.js";
import type { Transaction } from "@/domain/entity/Transaction.js";

export class TransactionApplicationError extends Error {
  constructor(
    message: string,
    public readonly statusCode: 400 | 404,
  ) {
    super(message);
    this.name = "TransactionApplicationError";
  }
}

export interface TransactionInput {
  description?: unknown;
  amount?: unknown;
  type?: unknown;
  date?: unknown;
  categoryId?: unknown;
}

export interface NormalizedTransactionInput {
  description: string;
  amount: number;
  type: TransactionType;
  date: Date;
  categoryId: string;
}

export function normalizeTransactionInput(
  input: unknown,
  current?: Transaction,
): NormalizedTransactionInput {
  const body =
    typeof input === "object" && input !== null && !Array.isArray(input)
      ? (input as TransactionInput)
      : {};

  const description =
    body.description === undefined ? current?.description : body.description;
  const amount = body.amount === undefined ? current?.amount : body.amount;
  const type = body.type === undefined ? current?.type : body.type;
  const dateValue = body.date === undefined ? current?.date : body.date;
  const categoryId =
    body.categoryId === undefined ? current?.categoryId : body.categoryId;

  if (typeof description !== "string" || !description.trim()) {
    throw new TransactionApplicationError(
      "A descrição da movimentação é obrigatória.",
      400,
    );
  }
  if (typeof amount !== "number" || !Number.isFinite(amount) || amount <= 0) {
    throw new TransactionApplicationError(
      "O valor deve ser um número maior que zero.",
      400,
    );
  }
  if (typeof type !== "string") {
    throw new TransactionApplicationError(
      "Informe o tipo INCOME (receita) ou EXPENSE (despesa).",
      400,
    );
  }

  const normalizedType = type.trim().toLocaleUpperCase("pt-BR");
  let transactionType: TransactionType;
  if (["INCOME", "RECEITA"].includes(normalizedType)) {
    transactionType = "INCOME";
  } else if (["EXPENSE", "DESPESA", "SAIDA", "SAÍDA"].includes(normalizedType)) {
    transactionType = "EXPENSE";
  } else {
    throw new TransactionApplicationError(
      "O tipo deve ser INCOME (receita) ou EXPENSE (despesa).",
      400,
    );
  }

  const date =
    dateValue instanceof Date
      ? dateValue
      : typeof dateValue === "string"
        ? new Date(dateValue)
        : new Date(Number.NaN);
  if (Number.isNaN(date.getTime())) {
    throw new TransactionApplicationError(
      "Informe uma data válida no formato ISO 8601.",
      400,
    );
  }

  if (typeof categoryId !== "string" || !categoryId.trim()) {
    throw new TransactionApplicationError(
      "A categoria da movimentação é obrigatória.",
      400,
    );
  }

  return {
    description: description.trim(),
    amount,
    type: transactionType,
    date,
    categoryId: categoryId.trim(),
  };
}
