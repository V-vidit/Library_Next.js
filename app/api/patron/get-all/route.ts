import { PrismaClient } from "@/app/generated/prisma";
import { NextRequest, NextResponse } from "next/server";
import { getUserFromToken } from "@/app/lib/getUserFromToken";

const prisma = new PrismaClient();

export async function GET(req: NextRequest) {
    try {
        // 1. Authenticate user from token
        const tokenUser = await getUserFromToken(req);
        if (!tokenUser) {
            return NextResponse.json({ message: "Unauthorized: Invalid token" }, { status: 401 });
        }

        // 2. Authorize user
        const user = await prisma.users.findUnique({
            where: { id: tokenUser.id },
            select: {
                user_type: {
                    select: {
                        isAdmin: true,
                        isLibrarian: true,
                    },
                },
            },
        });

        if (!user?.user_type) {
            return NextResponse.json({ message: "Unauthorized: User role not found" }, { status: 401 });
        }

        const { isAdmin, isLibrarian } = user.user_type;
        if (!isAdmin && !isLibrarian) {
            return NextResponse.json({ message: "Forbidden: Insufficient permissions" }, { status: 403 });
        }

        const students = await prisma.patron.findMany({
          orderBy: { patronFirstName: "asc" },
          include: {
            users: {
              select: {
                userName: true,
                userEmail: true,
                user_type: {
                  select: {
                    userTypeName: true,
                    isStudent: true,
                  },
                },
              },
            },
            item_transaction: {
              select: { isAvailable: true },
            },
          },
          where: {
            users: {
              user_type: {
                isStudent: true,
              },
            },
          },
        });
        
        // add computed field
        const studentsWithActiveBorrow = students.map((patron) => ({
          ...patron,
          activeBorrow: patron.item_transaction.filter((tx) => !tx.isAvailable).length,
        }));
        
        return NextResponse.json(studentsWithActiveBorrow);

    } catch (err) {
        console.error("Error fetching students:", err);
        return NextResponse.json({
            message: "Internal Server Error",
            error: err instanceof Error ? err.message : "Unknown error"
        }, { status: 500 });
    } finally {
        await prisma.$disconnect();
    }
}
