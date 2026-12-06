
import { prisma } from "../config/database";

interface CreateJunctionInput {
  name: string;
  location?: string;
}

export async function createJunction(data: CreateJunctionInput) {
  return prisma.junction.create({
    data: {
      name: data.name,
      location: data.location,
    },
  });
}

export async function getAllJunctions() {
  return prisma.junction.findMany({
    orderBy: {
      createdAt: "asc",
    },
  });
}

export async function getJunctionById(id: string) {
  return prisma.junction.findUnique({
    where: { id },
  });
}
