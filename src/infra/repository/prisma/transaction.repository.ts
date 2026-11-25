import { Transaction } from "@/domain/entity/Transaction.js";
import type { TransactionType } from "@/domain/entity/Transaction.js";
import type {
  TransactionHistoryFilters,
  TransactionGateway,
} from "@/domain/gateway/transaction.gateway.js";
import { prisma } from "@/infra/repository/prisma/Prisma.js";

const expenseTypeValues = [
  "EXPENSE",
  "expense",
  "DESPESA",
  "despesa",
  "SAIDA",
  "saida",
  "SAÍDA",
  "saída",
  "OUTFLOW",
  "outflow",
];
const incomeTypeValues = ["INCOME", "income", "RECEITA", "receita"];

function normalizeType(type: string): TransactionType {
  const normalized = type.trim().toLocaleUpperCase("pt-BR");
  if (["INCOME", "RECEITA"].includes(normalized)) return "INCOME";
  if (["EXPENSE", "DESPESA", "SAIDA", "SAÍDA", "OUTFLOW"].includes(normalized)) {
    return "EXPENSE";
  }
  throw new Error("A movimentação contém um tipo inválido.");
}

export class TransactionRepository
  implements TransactionGateway
{
  private toEntity(record: {
    id: string;
    description: string;
    amount: number;
    type: string;
    date: Date;
    categoryId: string;
    userId: string;
    createdAt: Date;
  }): Transaction {
    return new Transaction(
      record.id,
      record.description,
      record.amount,
      normalizeType(record.type),
      record.date,
      record.categoryId,
      record.userId,
      record.createdAt,
    );
  }

  async create(data: {
    description: string;
    amount: number;
    type: string;
    date: Date;
    categoryId: string;
    userId: string;
  }): Promise<Transaction> {
    const validated = new Transaction(
      "pending",
      data.description,
      data.amount,
      normalizeType(data.type),
      data.date,
      data.categoryId,
      data.userId,
    );

    const record = await prisma.transaction.create({
      data: {
        description: validated.description,
        amount: validated.amount,
        type: validated.type,
        date: validated.date,
        categoryId: validated.categoryId,
        userId: validated.userId,
      },
    });
    return this.toEntity(record);
  }

  async findByIdAndUserId(
    id: string,
    userId: string,
  ): Promise<Transaction | null> {
    const record = await prisma.transaction.findFirst({
      where: { id, userId },
    });
    return record ? this.toEntity(record) : null;
  }

  async findAllByUserId(
    userId: string,
    filters: TransactionHistoryFilters = {},
  ): Promise<Transaction[]> {
    const types = filters.type
      ? filters.type === "EXPENSE"
        ? expenseTypeValues
        : incomeTypeValues
      : undefined;

    const records = await prisma.transaction.findMany({
      where: {
        userId,
        ...(filters.categoryId ? { categoryId: filters.categoryId } : {}),
        ...(types ? { type: { in: types } } : {}),
        ...(filters.startDate || filters.endDate
          ? {
              date: {
                ...(filters.startDate ? { gte: filters.startDate } : {}),
                ...(filters.endDate ? { lte: filters.endDate } : {}),
              },
            }
          : {}),
      },
      orderBy: [{ date: "desc" }, { createdAt: "desc" }],
    });

    return records.map((record) => this.toEntity(record));
  }

  async update(
    id: string,
    userId: string,
    data: Partial<{
      description: string;
      amount: number;
      type: string;
      date: Date;
      categoryId: string;
    }>,
  ): Promise<Transaction> {
    const current = await this.findByIdAndUserId(id, userId);
    if (!current) throw new Error("Movimentação não encontrada.");

    const validated = new Transaction(
      current.id,
      data.description ?? current.description,
      data.amount ?? current.amount,
      normalizeType(data.type ?? current.type),
      data.date ?? current.date,
      data.categoryId ?? current.categoryId,
      current.userId,
      current.createdAt,
    );

    const result = await prisma.transaction.updateMany({
      where: { id, userId },
      data: {
        description: validated.description,
        amount: validated.amount,
        type: validated.type,
        date: validated.date,
        categoryId: validated.categoryId,
      },
    });
    if (result.count === 0) throw new Error("Movimentação não encontrada.");

    const updated = await this.findByIdAndUserId(id, userId);
    if (!updated) throw new Error("Movimentação não encontrada.");
    return updated;
  }

  async delete(id: string, userId: string): Promise<number> {
    const result = await prisma.transaction.deleteMany({
      where: { id, userId },
    });
    return result.count;
  }
}
