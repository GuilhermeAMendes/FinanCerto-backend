import type { CategoryGateway } from "@/domain/gateway/category.gateway.js";
import type { TransactionGateway } from "@/domain/gateway/transaction.gateway.js";
import {
  normalizeTransactionInput,
  TransactionApplicationError,
} from "./TransactionInput.js";

export class UpdateTransactionUseCase {
  constructor(
    private transactionGateway: TransactionGateway,
    private categoryGateway: CategoryGateway,
  ) {}

  async execute(id: string, userId: string, input: unknown) {
    const editableFields = ["description", "amount", "type", "date", "categoryId"];
    const hasEditableField =
      typeof input === "object" &&
      input !== null &&
      !Array.isArray(input) &&
      editableFields.some((field) => Object.hasOwn(input, field));
    if (!hasEditableField) {
      throw new TransactionApplicationError(
        "Informe ao menos um campo para atualizar.",
        400,
      );
    }

    const current = await this.transactionGateway.findByIdAndUserId(id, userId);
    if (!current) {
      throw new TransactionApplicationError(
        "Movimentação não encontrada.",
        404,
      );
    }

    const data = normalizeTransactionInput(input, current);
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

    const transaction = await this.transactionGateway.update(id, userId, data);
    return transaction.toJSON();
  }
}
