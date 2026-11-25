import type { CategoryGateway } from "@/domain/gateway/category.gateway.js";
import type { TransactionGateway } from "@/domain/gateway/transaction.gateway.js";
import {
  normalizeTransactionInput,
  TransactionApplicationError,
} from "./TransactionInput.js";

export class CreateTransactionUseCase {
  constructor(
    private transactionGateway: TransactionGateway,
    private categoryGateway: CategoryGateway,
  ) {}

  async execute(userId: string, input: unknown) {
    const data = normalizeTransactionInput(input);
    const category = await this.categoryGateway.findByIdAndUserIdOrGlobal(
      data.categoryId,
      userId,
    );
    if (!category) {
      throw new TransactionApplicationError(
        "Categoria não encontrada ou sem acesso.",
        404,
      );
    }

    const transaction = await this.transactionGateway.create({
      ...data,
      userId,
    });
    return transaction.toJSON();
  }
}
