import { Transaction } from "../entity/Transaction.js";
import type { TransactionType } from "../entity/Transaction.js";

export interface TransactionHistoryFilters {
  startDate?: Date;
  endDate?: Date;
  categoryId?: string;
  type?: TransactionType;
}

export interface TransactionHistoryGateway {
  findAllByUserId(
    userId: string,
    filters?: TransactionHistoryFilters,
  ): Promise<Transaction[]>;
}

export interface TransactionGateway extends TransactionHistoryGateway {
  create(data: {
    description: string;
    amount: number;
    type: string;
    date: Date;
    categoryId: string;
    userId: string;
  }): Promise<Transaction>;

  findByIdAndUserId(id: string, userId: string): Promise<Transaction | null>;

  update(
    id: string,
    userId: string,
    data: Partial<{
      description: string;
      amount: number;
      type: string;
      date: Date;
      categoryId: string;
    }>,
  ): Promise<Transaction>;

  delete(id: string, userId: string): Promise<number>;
}
