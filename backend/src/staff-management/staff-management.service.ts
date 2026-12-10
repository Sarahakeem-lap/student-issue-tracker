import {
  Injectable,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

import { CreateStaffDto } from './dto/create-staff.dto.js';
import { UpdateStaffDto } from './dto/update-staff.dto.js';
import { PrismaService } from '../prisma/prisma.service.js';

import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';

@Injectable()
export class StaffManagementService {
  constructor(private readonly prisma: PrismaService) {}

  // Get all staff members
  async findAll() {
    return this.prisma.user.findMany({
      where: {
        role: 'STAFF',
      },
      select: {
        id: true,
        name: true,
        email: true,
        isActive: true,
        createdAt: true,
        staffProfile: {
          select: {
            department: true,
            permissions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  // Create a new staff member
  async create(dto: CreateStaffDto) {
    const existingUser = await this.prisma.user.findUnique({
      where: {
        email: dto.email,
      },
    });

    if (existingUser) {
      throw new ConflictException('Email is already registered');
    }

    const temporaryPassword = randomBytes(4).toString('hex');

    const passwordHash = await bcrypt.hash(temporaryPassword, 10);

    const staff = await this.prisma.user.create({
      data: {
        name: dto.name,
        email: dto.email,
        passwordHash,
        role: 'STAFF',
        isActive: dto.isActive,
        staffProfile: {
          create: {
            department: dto.department,
            permissions: dto.permissions,
          },
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        staffProfile: {
          select: {
            department: true,
            permissions: true,
          },
        },
      },
    });

    return {
      message: 'Staff account created successfully',
      temporaryPassword,
      staff,
    };
  }



  // Update an existing staff member
  async update(id: number, dto: UpdateStaffDto) {
    const existingStaff = await this.prisma.user.findFirst({
      where: {
        id,
        role: 'STAFF',
      },
      include: {
        staffProfile: true,
      },
    });

    if (!existingStaff || !existingStaff.staffProfile) {
      throw new NotFoundException('Staff member not found');
    }

    // Check if the new email is already registered
    if (dto.email !== undefined && dto.email !== existingStaff.email) {
      const emailOwner = await this.prisma.user.findUnique({
        where: {
          email: dto.email,
        },
      });

      if (emailOwner) {
        throw new ConflictException('Email is already registered');
      }
    }

    // Update staff information
    const updatedStaff = await this.prisma.user.update({
      where: {
        id,
      },
      data: {
        ...(dto.name !== undefined && { name: dto.name }),
        ...(dto.email !== undefined && { email: dto.email }),
        ...(dto.isActive !== undefined && { isActive: dto.isActive }),

        ...(dto.department !== undefined || dto.permissions !== undefined
          ? {
              staffProfile: {
                update: {
                  ...(dto.department !== undefined && {
                    department: dto.department,
                  }),
                  ...(dto.permissions !== undefined && {
                    permissions: dto.permissions,
                  }),
                },
              },
            }
          : {}),
      },
      select: {
        id: true,
        name: true,
        email: true,
        role: true,
        isActive: true,
        staffProfile: {
          select: {
            department: true,
            permissions: true,
          },
        },
      },
    });

    return {
      message: 'Staff member updated successfully',
      staff: updatedStaff,
    };
  }
}
