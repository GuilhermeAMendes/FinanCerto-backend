import { requireAuthentication } from "@/infra/middlewares/auth.middleware.js";
import { ReportController } from "@/presentation/controllers/report/Report.controller.js";
import { Router } from "express";

const reportRoutes = Router();
const reportController = new ReportController();

reportRoutes.use(requireAuthentication);

/**
 * @swagger
 * tags:
 *   name: Relatórios
 *   description: Geração de relatórios financeiros consolidados
 */

/**
 * @swagger
 * /reports/consolidated:
 *   get:
 *     summary: Gera o relatório consolidado de receitas, despesas e saldo por período
 *     tags: [Relatórios]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: query
 *         name: startDate
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-12-01"
 *         description: Data inicial inclusiva (AAAA-MM-DD). Opcional.
 *       - in: query
 *         name: endDate
 *         schema:
 *           type: string
 *           format: date
 *           example: "2026-12-31"
 *         description: Data final inclusiva (AAAA-MM-DD). Opcional.
 *     responses:
 *       200:
 *         description: Relatório consolidado gerado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 generatedAt:
 *                   type: string
 *                   format: date-time
 *                 period:
 *                   type: object
 *                   properties:
 *                     startDate:
 *                       type: string
 *                       nullable: true
 *                     endDate:
 *                       type: string
 *                       nullable: true
 *                 summary:
 *                   type: object
 *                   properties:
 *                     totalIncome:
 *                       type: number
 *                     totalExpenses:
 *                       type: number
 *                     balance:
 *                       type: number
 *                     transactionCount:
 *                       type: number
 *                     incomeCount:
 *                       type: number
 *                     expenseCount:
 *                       type: number
 *                 byCategory:
 *                   type: array
 *                   items:
 *                     type: object
 *                     properties:
 *                       categoryId:
 *                         type: string
 *                       categoryName:
 *                         type: string
 *                       totalIncome:
 *                         type: number
 *                       totalExpenses:
 *                         type: number
 *                       balance:
 *                         type: number
 *                       transactionCount:
 *                         type: number
 *                 transactions:
 *                   type: array
 *                   items:
 *                     type: object
 *       400:
 *         description: Parâmetros de data inválidos
 *       401:
 *         description: Token de autenticação ausente ou inválido
 */
reportRoutes.get(
  "/consolidated",
  reportController.getConsolidated.bind(reportController),
);

export { reportRoutes };
