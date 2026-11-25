import "dotenv/config";
import { prisma } from "../src/infra/repository/prisma/Prisma.js";

const defaultCategories = [
  "Alimentação",
  "Transporte",
  "Moradia",
  "Lazer",
  "Salário",
];

async function seedCategories() {
  for (const name of defaultCategories) {
    const existingCategory = await prisma.category.findFirst({
      where: { name, userId: null },
    });

    if (!existingCategory) {
      await prisma.category.create({
        data: { name, isCustom: false, userId: null },
      });
    }
  }
}

seedCategories()
  .then(() => console.log("Categorias predefinidas verificadas."))
  .catch((error) => {
    console.error("Não foi possível carregar as categorias predefinidas.", error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
