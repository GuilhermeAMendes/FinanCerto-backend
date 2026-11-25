import type { TransactionGateway } from "@/domain/gateway/transaction.gateway.js";
import { TransactionApplicationError } from "./TransactionInput.js";

export class DeleteTransactionUseCase {
  constructor(private transactionGateway: TransactionGateway) {}

  async execute(id: string, userId: string): Promise<void> {
    const deletedCount = await this.transactionGateway.delete(id, userId);
    if (deletedCount === 0) {
      throw new TransactionApplicationError(
        "Movimentação não encontrada.",
        404,
      );
    }
  }
}
