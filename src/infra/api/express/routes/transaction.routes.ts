import { requireAuthentication } from "@/infra/middlewares/auth.middleware.js";
import { TransactionController } from "@/presentation/controllers/transaction/Transaction.controller.js";
import { Router } from "express";

const transactionRoutes = Router();
const transactionController = new TransactionController();

transactionRoutes.use(requireAuthentication);

/**
 * @swagger
 * tags:
 *   name: Movimentações
 *   description: Consulta do histórico de receitas e despesas
 */

/**
 * @swagger
 * /transactions:
 *   post:
 *     summary: Cadastra uma receita ou despesa e a vincula a uma categoria
 *     tags: [Movimentações]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [description, amount, type, date, categoryId]
 *             properties:
 *               description:
 *                 type: string
 *                 example: Compra no mercado
 *               amount:
 *                 type: number
 *                 example: 85.5
 *               type:
 *                 type: string
 *                 enum: [INCOME, EXPENSE]
 *                 example: EXPENSE
 *               date:
 *                 type: string
 *                 format: date-time
 *                 example: "2026-11-24T12:00:00.000Z"
 *               categoryId:
 *                 type: string
 *                 example: uuid-da-categoria
 *     responses:
 *       201:
 *         description: Movimentação criada
 *       400:
 *         description: Dados inválidos
 *       404:
 *         description: Categoria não encontrada ou sem acesso
 *   get:
 *     summary: Consulta o histórico do usuário autenticado
 *     tags: [Movimentações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Data inicial inclusiva (AAAA-MM-DD)
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *         description: Data final inclusiva (AAAA-MM-DD)
 *       - in: query
 *         name: categoryId
 *         schema:
 *           type: string
 *         description: Identificador da categoria
 *       - in: query
 *         name: type
 *         schema:
 *           type: string
 *           enum: [INCOME, EXPENSE]
 *         description: Tipo da movimentação
 *     responses:
 *       200:
 *         description: Movimentações em ordem cronológica decrescente
 *       400:
 *         description: Filtros inválidos
 * /transactions/{id}:
 *   put:
 *     summary: Atualiza uma movimentação do usuário autenticado
 *     tags: [Movimentações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             properties:
 *               description:
 *                 type: string
 *               amount:
 *                 type: number
 *               type:
 *                 type: string
 *                 enum: [INCOME, EXPENSE]
 *               date:
 *                 type: string
 *                 format: date-time
 *               categoryId:
 *                 type: string
 *     responses:
 *       200:
 *         description: Movimentação atualizada
 *       400:
 *         description: Dados inválidos
 *       404:
 *         description: Movimentação ou categoria não encontrada
 *   delete:
 *     summary: Exclui uma movimentação do usuário autenticado
 *     tags: [Movimentações]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: string
 *     responses:
 *       204:
 *         description: Movimentação excluída
 *       404:
 *         description: Movimentação não encontrada
 */
transactionRoutes.post(
  "/",
  transactionController.create.bind(transactionController),
);
transactionRoutes.get(
  "/",
  transactionController.getHistory.bind(transactionController),
);
transactionRoutes.put(
  "/:id",
  transactionController.update.bind(transactionController),
);
transactionRoutes.delete(
  "/:id",
  transactionController.delete.bind(transactionController),
);

export { transactionRoutes };
