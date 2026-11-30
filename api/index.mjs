var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __decorateClass = (decorators, target, key, kind) => {
  var result = kind > 1 ? void 0 : kind ? __getOwnPropDesc(target, key) : target;
  for (var i = decorators.length - 1, decorator; i >= 0; i--)
    if (decorator = decorators[i])
      result = (kind ? decorator(target, key, result) : decorator(result)) || result;
  if (kind && result) __defProp(target, key, result);
  return result;
};
var __decorateParam = (index, decorator) => (target, key) => decorator(target, key, index);

// src/create-app.ts
import { NestFactory } from "@nestjs/core";
import {
  FastifyAdapter
} from "@nestjs/platform-fastify";
import { ValidationPipe as ValidationPipe2 } from "@nestjs/common";
import { DocumentBuilder, SwaggerModule } from "@nestjs/swagger";
import helmet from "@fastify/helmet";

// src/app.module.ts
import { Module as Module12 } from "@nestjs/common";
import { ConfigModule as ConfigModule2, ConfigService as ConfigService2 } from "@nestjs/config";
import { ThrottlerModule, ThrottlerGuard as ThrottlerGuard2 } from "@nestjs/throttler";
import { APP_GUARD, APP_FILTER, APP_INTERCEPTOR } from "@nestjs/core";

// src/config/configuration.ts
var configuration_default = () => ({
  port: parseInt(process.env.PORT || "3000", 10),
  host: process.env.HOST || "0.0.0.0",
  nodeEnv: process.env.NODE_ENV || "development",
  databaseUrl: process.env.DATABASE_URL || "",
  jwtSecret: process.env.JWT_SECRET || "default-insecure-dev-secret-change-in-env",
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || "15m",
  throttleTtl: parseInt(process.env.THROTTLE_TTL || "60000", 10),
  throttleLimit: parseInt(process.env.THROTTLE_LIMIT || "30", 10)
});

// src/app.controller.ts
import { Controller, Get, Res } from "@nestjs/common";
import { ApiExcludeEndpoint } from "@nestjs/swagger";

// src/common/decorators/public.decorator.ts
import { SetMetadata } from "@nestjs/common";
var IS_PUBLIC_KEY = "isPublic";
var Public = () => SetMetadata(IS_PUBLIC_KEY, true);

// src/app.controller.ts
var AppController = class {
  root(res) {
    res.redirect("/api/docs", 302);
  }
};
__decorateClass([
  Public(),
  Get(),
  ApiExcludeEndpoint(),
  __decorateParam(0, Res())
], AppController.prototype, "root", 1);
AppController = __decorateClass([
  Controller()
], AppController);

// src/prisma/prisma.module.ts
import { Global, Module } from "@nestjs/common";

// src/prisma/prisma.service.ts
import { Injectable, Logger } from "@nestjs/common";
import { PrismaClient } from "@prisma/client";
var PrismaService = class extends PrismaClient {
  logger = new Logger(PrismaService.name);
  constructor() {
    super({
      log: process.env.NODE_ENV === "development" ? [
        { emit: "event", level: "query" },
        { emit: "stdout", level: "error" },
        { emit: "stdout", level: "info" },
        { emit: "stdout", level: "warn" }
      ] : [{ emit: "stdout", level: "error" }]
    });
  }
  async onModuleInit() {
    try {
      await this.$connect();
      this.logger.log("[OK] Successfully connected to PostgreSQL (student_education_db)");
    } catch (error) {
      this.logger.warn(
        "PostgreSQL connection could not be established during module init (expected in cloud deployments when local DB tunnel is inactive). Queries will attempt connection on demand."
      );
    }
  }
  async onModuleDestroy() {
    await this.$disconnect();
    this.logger.log("Prisma disconnected gracefully");
  }
};
PrismaService = __decorateClass([
  Injectable()
], PrismaService);

// src/prisma/prisma.module.ts
var PrismaModule = class {
};
PrismaModule = __decorateClass([
  Global(),
  Module({
    providers: [PrismaService],
    exports: [PrismaService]
  })
], PrismaModule);

// src/health/health.module.ts
import { Module as Module2 } from "@nestjs/common";

// src/health/health.controller.ts
import { Controller as Controller2, Get as Get2 } from "@nestjs/common";
import { ApiTags, ApiOperation, ApiResponse } from "@nestjs/swagger";

// src/health/dto/health-response.dto.ts
import { ApiProperty } from "@nestjs/swagger";
var HealthResponseDto = class {
  status;
  service;
  database;
  timestamp;
  environment;
};
__decorateClass([
  ApiProperty({ example: "ok" })
], HealthResponseDto.prototype, "status", 2);
__decorateClass([
  ApiProperty({ example: "student-education-api" })
], HealthResponseDto.prototype, "service", 2);
__decorateClass([
  ApiProperty({ example: "connected" })
], HealthResponseDto.prototype, "database", 2);
__decorateClass([
  ApiProperty({ example: "2026-10-15T05:54:00.000Z" })
], HealthResponseDto.prototype, "timestamp", 2);
__decorateClass([
  ApiProperty({ example: "development" })
], HealthResponseDto.prototype, "environment", 2);

// src/health/health.controller.ts
var HealthController = class {
  constructor(healthService) {
    this.healthService = healthService;
  }
  healthService;
  async getHealth() {
    return this.healthService.check();
  }
};
__decorateClass([
  Public(),
  Get2(),
  ApiOperation({
    summary: "Health check",
    description: "Returns backend service and local database connectivity status."
  }),
  ApiResponse({
    status: 200,
    description: "Service is healthy and connected to local PostgreSQL.",
    type: HealthResponseDto
  })
], HealthController.prototype, "getHealth", 1);
HealthController = __decorateClass([
  ApiTags("Health"),
  Controller2("health")
], HealthController);

// src/health/health.service.ts
import { Injectable as Injectable2, Logger as Logger2 } from "@nestjs/common";
var HealthService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  logger = new Logger2(HealthService.name);
  async check() {
    let databaseStatus = "disconnected";
    try {
      await this.prisma.$queryRaw`SELECT 1`;
      databaseStatus = "connected";
    } catch (err) {
      this.logger.error("Health check failed to query database", err);
      databaseStatus = "error";
    }
    return {
      status: databaseStatus === "connected" ? "ok" : "degraded",
      service: "student-education-api",
      database: databaseStatus,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      environment: process.env.NODE_ENV || "development"
    };
  }
};
HealthService = __decorateClass([
  Injectable2()
], HealthService);

// src/health/health.module.ts
var HealthModule = class {
};
HealthModule = __decorateClass([
  Module2({
    controllers: [HealthController],
    providers: [HealthService],
    exports: [HealthService]
  })
], HealthModule);

// src/auth/auth.module.ts
import { Module as Module4 } from "@nestjs/common";
import { JwtModule } from "@nestjs/jwt";
import { PassportModule } from "@nestjs/passport";
import { ConfigModule, ConfigService } from "@nestjs/config";

// src/auth/auth.service.ts
import { Injectable as Injectable3, UnauthorizedException, Logger as Logger3 } from "@nestjs/common";
import * as bcrypt from "bcryptjs";
var AuthService = class {
  constructor(prisma, jwtService, configService) {
    this.prisma = prisma;
    this.jwtService = jwtService;
    this.configService = configService;
  }
  prisma;
  jwtService;
  configService;
  logger = new Logger3(AuthService.name);
  async login(loginDto) {
    const { email, password } = loginDto;
    const student = await this.prisma.student.findUnique({
      where: { email: email.toLowerCase().trim() }
    });
    const invalidCredentialsMessage = "Invalid email or password";
    if (!student || !student.passwordHash || !student.isActive) {
      this.logger.warn(`Failed login attempt for email: ${email}`);
      throw new UnauthorizedException(invalidCredentialsMessage);
    }
    const isMatch = await bcrypt.compare(password, student.passwordHash);
    if (!isMatch) {
      this.logger.warn(`Password mismatch for student email: ${email}`);
      throw new UnauthorizedException(invalidCredentialsMessage);
    }
    const payload = {
      sub: student.id,
      email: student.email,
      classLevel: student.classLevel,
      academicYear: student.academicYear
    };
    const expiresIn = this.configService.get("JWT_EXPIRES_IN", "15m");
    const accessToken = this.jwtService.sign(payload);
    return {
      accessToken,
      expiresIn,
      student: {
        id: student.id,
        email: student.email,
        fullName: student.fullName,
        classLevel: student.classLevel,
        board: student.board,
        medium: student.medium,
        academicYear: student.academicYear,
        avatarUrl: student.avatarUrl
      }
    };
  }
};
AuthService = __decorateClass([
  Injectable3()
], AuthService);

// src/auth/auth.controller.ts
import {
  Controller as Controller3,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  Get as Get3
} from "@nestjs/common";
import { ApiTags as ApiTags2, ApiOperation as ApiOperation2, ApiResponse as ApiResponse2, ApiBearerAuth } from "@nestjs/swagger";
import { Throttle } from "@nestjs/throttler";

// src/auth/dto/auth-response.dto.ts
import { ApiProperty as ApiProperty2 } from "@nestjs/swagger";
var StudentProfileDto = class {
  id;
  email;
  fullName;
  classLevel;
  board;
  medium;
  academicYear;
  avatarUrl;
};
__decorateClass([
  ApiProperty2({ example: "c1234567-89ab-cdef-0123-456789abcdef" })
], StudentProfileDto.prototype, "id", 2);
__decorateClass([
  ApiProperty2({ example: "student@vidya.local" })
], StudentProfileDto.prototype, "email", 2);
__decorateClass([
  ApiProperty2({ example: "Aditya Varma" })
], StudentProfileDto.prototype, "fullName", 2);
__decorateClass([
  ApiProperty2({ example: 8 })
], StudentProfileDto.prototype, "classLevel", 2);
__decorateClass([
  ApiProperty2({ example: "Andhra Pradesh State Board" })
], StudentProfileDto.prototype, "board", 2);
__decorateClass([
  ApiProperty2({ example: "English" })
], StudentProfileDto.prototype, "medium", 2);
__decorateClass([
  ApiProperty2({ example: "2026-2027" })
], StudentProfileDto.prototype, "academicYear", 2);
__decorateClass([
  ApiProperty2({ example: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150", nullable: true })
], StudentProfileDto.prototype, "avatarUrl", 2);
var AuthResponseDto = class {
  accessToken;
  expiresIn;
  student;
};
__decorateClass([
  ApiProperty2({
    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    description: "Signed JWT Bearer Access Token"
  })
], AuthResponseDto.prototype, "accessToken", 2);
__decorateClass([
  ApiProperty2({
    example: "15m",
    description: "Token expiration window"
  })
], AuthResponseDto.prototype, "expiresIn", 2);
__decorateClass([
  ApiProperty2({
    type: StudentProfileDto,
    description: "Safe authenticated student profile"
  })
], AuthResponseDto.prototype, "student", 2);

// src/common/decorators/current-user.decorator.ts
import { createParamDecorator } from "@nestjs/common";
var CurrentUser = createParamDecorator(
  (data, ctx) => {
    const request = ctx.switchToHttp().getRequest();
    const user = request.user;
    if (!user) {
      return null;
    }
    return data ? user[data] : user;
  }
);

// src/auth/auth.controller.ts
var AuthController = class {
  constructor(authService) {
    this.authService = authService;
  }
  authService;
  async login(loginDto) {
    return this.authService.login(loginDto);
  }
  async getProfile(student) {
    return student;
  }
  async logout() {
    return {
      success: true,
      message: "Logged out successfully"
    };
  }
};
__decorateClass([
  Public(),
  Throttle({ default: { limit: 20, ttl: 6e4 } }),
  Post("login"),
  HttpCode(HttpStatus.OK),
  ApiOperation2({
    summary: "Student login",
    description: "Authenticates student with email and password, returning JWT access token and profile."
  }),
  ApiResponse2({
    status: 200,
    description: "Login successful. Returns access token and student profile.",
    type: AuthResponseDto
  }),
  ApiResponse2({
    status: 400,
    description: "Validation failed (e.g. invalid email format or missing fields)."
  }),
  ApiResponse2({
    status: 401,
    description: "Invalid email or password."
  }),
  ApiResponse2({
    status: 429,
    description: "Too many login attempts. Rate limit exceeded."
  }),
  __decorateParam(0, Body())
], AuthController.prototype, "login", 1);
__decorateClass([
  Get3("me"),
  ApiBearerAuth("JWT-auth"),
  ApiOperation2({
    summary: "Current student profile",
    description: "Returns the authenticated student profile derived from the validated JWT token."
  }),
  ApiResponse2({
    status: 200,
    description: "Current student profile.",
    type: StudentProfileDto
  }),
  ApiResponse2({
    status: 401,
    description: "Unauthorized."
  }),
  __decorateParam(0, CurrentUser())
], AuthController.prototype, "getProfile", 1);
__decorateClass([
  Post("logout"),
  HttpCode(HttpStatus.OK),
  ApiBearerAuth("JWT-auth"),
  ApiOperation2({
    summary: "Student logout",
    description: "Logs out the student. In stateless JWT, the client should discard the stored access token."
  }),
  ApiResponse2({
    status: 200,
    description: "Logged out successfully.",
    schema: {
      type: "object",
      properties: {
        success: { type: "boolean", example: true },
        message: { type: "string", example: "Logged out successfully" }
      }
    }
  })
], AuthController.prototype, "logout", 1);
AuthController = __decorateClass([
  ApiTags2("Authentication"),
  Controller3("auth")
], AuthController);

// src/auth/strategies/jwt.strategy.ts
import { Injectable as Injectable4, UnauthorizedException as UnauthorizedException2 } from "@nestjs/common";
import { PassportStrategy } from "@nestjs/passport";
import { ExtractJwt, Strategy } from "passport-jwt";
var JwtStrategy = class extends PassportStrategy(Strategy) {
  constructor(configService, prisma) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: configService.get("JWT_SECRET", "default-insecure-dev-secret-change-in-env")
    });
    this.configService = configService;
    this.prisma = prisma;
  }
  configService;
  prisma;
  async validate(payload) {
    const student = await this.prisma.student.findUnique({
      where: { id: payload.sub },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        classLevel: true,
        board: true,
        medium: true,
        academicYear: true,
        isActive: true
      }
    });
    if (!student || !student.isActive) {
      throw new UnauthorizedException2("Student account is inactive or not found");
    }
    const { isActive, ...safeProfile } = student;
    return safeProfile;
  }
};
JwtStrategy = __decorateClass([
  Injectable4()
], JwtStrategy);

// src/students/students.module.ts
import { Module as Module3 } from "@nestjs/common";

// src/students/students.service.ts
import { Injectable as Injectable5, NotFoundException } from "@nestjs/common";
var StudentsService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async findById(id) {
    const student = await this.prisma.student.findUnique({
      where: { id },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatarUrl: true,
        classLevel: true,
        board: true,
        medium: true,
        academicYear: true,
        isActive: true
      }
    });
    if (!student || !student.isActive) {
      return null;
    }
    const { isActive, ...safeProfile } = student;
    return safeProfile;
  }
  async getProfile(id) {
    const student = await this.findById(id);
    if (!student) {
      throw new NotFoundException("Student profile not found or inactive");
    }
    return student;
  }
};
StudentsService = __decorateClass([
  Injectable5()
], StudentsService);

// src/students/students.module.ts
var StudentsModule = class {
};
StudentsModule = __decorateClass([
  Module3({
    providers: [StudentsService],
    exports: [StudentsService]
  })
], StudentsModule);

// src/auth/auth.module.ts
var AuthModule = class {
};
AuthModule = __decorateClass([
  Module4({
    imports: [
      PassportModule.register({ defaultStrategy: "jwt" }),
      JwtModule.registerAsync({
        imports: [ConfigModule],
        inject: [ConfigService],
        useFactory: (configService) => ({
          secret: configService.get("JWT_SECRET", "default-insecure-dev-secret-change-in-env"),
          signOptions: {
            expiresIn: configService.get("JWT_EXPIRES_IN", "15m")
          }
        })
      }),
      StudentsModule
    ],
    controllers: [AuthController],
    providers: [AuthService, JwtStrategy],
    exports: [AuthService, JwtStrategy, PassportModule]
  })
], AuthModule);

// src/subjects/subjects.module.ts
import { Module as Module5 } from "@nestjs/common";

// src/subjects/subjects.service.ts
import { Injectable as Injectable6 } from "@nestjs/common";
var SubjectsService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async getSubjectsForStudent(student) {
    const subjects = await this.prisma.subject.findMany({
      where: {
        classLevel: student.classLevel,
        board: student.board,
        academicYear: student.academicYear,
        isActive: true,
        ...student.medium ? { medium: student.medium } : {}
      },
      orderBy: {
        displayOrder: "asc"
      },
      include: {
        learningItems: {
          where: { isPublished: true },
          select: {
            id: true,
            contentType: true,
            studentProgress: {
              where: {
                studentId: student.id,
                completedAt: { not: null }
              },
              select: {
                id: true,
                progressPercent: true
              }
            }
          }
        }
      }
    });
    return subjects.map((sub) => {
      const totalItems = sub.learningItems.length;
      let completedItems = 0;
      for (const item of sub.learningItems) {
        if (item.studentProgress && item.studentProgress.length > 0) {
          completedItems++;
        }
      }
      const progressPercent = totalItems > 0 ? Math.round(completedItems / totalItems * 1e3) / 10 : null;
      return {
        id: sub.id,
        name: sub.name,
        code: sub.code,
        iconKey: sub.iconKey,
        displayOrder: sub.displayOrder,
        classLevel: sub.classLevel,
        board: sub.board,
        medium: sub.medium,
        academicYear: sub.academicYear,
        completedItems,
        totalItems,
        progressPercent
      };
    });
  }
};
SubjectsService = __decorateClass([
  Injectable6()
], SubjectsService);

// src/subjects/subjects.module.ts
var SubjectsModule = class {
};
SubjectsModule = __decorateClass([
  Module5({
    providers: [SubjectsService],
    exports: [SubjectsService]
  })
], SubjectsModule);

// src/tasks/tasks.module.ts
import { Module as Module6 } from "@nestjs/common";

// src/tasks/tasks.service.ts
import { Injectable as Injectable7 } from "@nestjs/common";

// src/tasks/dto/task-query.dto.ts
import { ApiPropertyOptional } from "@nestjs/swagger";
import { IsOptional, IsEnum, IsInt, Min, Max } from "class-validator";
import { Type } from "class-transformer";
var TaskPeriodFilter = /* @__PURE__ */ ((TaskPeriodFilter2) => {
  TaskPeriodFilter2["TODAY"] = "today";
  TaskPeriodFilter2["UPCOMING"] = "upcoming";
  TaskPeriodFilter2["ALL"] = "all";
  return TaskPeriodFilter2;
})(TaskPeriodFilter || {});
var TaskStatusFilter = /* @__PURE__ */ ((TaskStatusFilter3) => {
  TaskStatusFilter3["PENDING"] = "pending";
  TaskStatusFilter3["IN_PROGRESS"] = "in_progress";
  TaskStatusFilter3["COMPLETED"] = "completed";
  TaskStatusFilter3["OVERDUE"] = "overdue";
  return TaskStatusFilter3;
})(TaskStatusFilter || {});
var TaskQueryDto = class {
  period = "all" /* ALL */;
  status;
  limit = 10;
  cursor;
};
__decorateClass([
  ApiPropertyOptional({
    enum: TaskPeriodFilter,
    default: "all" /* ALL */,
    description: "Filter tasks by time period relative to student timezone (UTC default)"
  }),
  IsOptional(),
  IsEnum(TaskPeriodFilter, {
    message: "Period must be one of: today, upcoming, all"
  })
], TaskQueryDto.prototype, "period", 2);
__decorateClass([
  ApiPropertyOptional({
    enum: TaskStatusFilter,
    description: "Filter tasks by completion status"
  }),
  IsOptional(),
  IsEnum(TaskStatusFilter, {
    message: "Status must be one of: pending, in_progress, completed, overdue"
  })
], TaskQueryDto.prototype, "status", 2);
__decorateClass([
  ApiPropertyOptional({
    default: 10,
    minimum: 1,
    maximum: 50,
    description: "Maximum number of tasks to return"
  }),
  IsOptional(),
  Type(() => Number),
  IsInt({ message: "Limit must be an integer" }),
  Min(1, { message: "Limit must be at least 1" }),
  Max(50, { message: "Limit cannot exceed 50" })
], TaskQueryDto.prototype, "limit", 2);
__decorateClass([
  ApiPropertyOptional({
    description: "Pagination cursor (task ID)"
  }),
  IsOptional()
], TaskQueryDto.prototype, "cursor", 2);

// src/tasks/tasks.service.ts
import { TaskPublicationStatus } from "@prisma/client";
var TasksService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async getTasksForStudent(student, query) {
    const now = /* @__PURE__ */ new Date();
    const tasks = await this.prisma.learningTask.findMany({
      where: {
        classLevel: student.classLevel,
        academicYear: student.academicYear,
        status: TaskPublicationStatus.PUBLISHED,
        OR: [
          { availableFrom: null },
          { availableFrom: { lte: now } }
        ]
      },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            iconKey: true
          }
        },
        studentTasks: {
          where: { studentId: student.id },
          select: {
            id: true,
            status: true,
            score: true,
            feedback: true,
            completedAt: true
          }
        }
      },
      orderBy: [
        { dueAt: "asc" },
        { createdAt: "desc" }
      ]
    });
    const startOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 0, 0, 0));
    const endOfToday = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate(), 23, 59, 59, 999));
    const mappedTasks = tasks.map((task) => {
      const studentTask = task.studentTasks[0];
      const rawStatus = studentTask ? studentTask.status : "PENDING";
      const isCompleted = rawStatus === "COMPLETED";
      const isSubmitted = rawStatus === "SUBMITTED";
      const isPastDue = Boolean(task.dueAt && new Date(task.dueAt) < now);
      const isOverdue = isPastDue && !isCompleted && !isSubmitted;
      const effectiveStatus = isOverdue ? "OVERDUE" : rawStatus;
      return {
        id: task.id,
        title: task.title,
        description: task.description,
        taskType: task.taskType,
        subject: {
          id: task.subject.id,
          name: task.subject.name,
          code: task.subject.code,
          iconKey: task.subject.iconKey
        },
        dueAt: task.dueAt ? task.dueAt.toISOString() : null,
        status: effectiveStatus,
        score: studentTask?.score ?? null,
        feedback: studentTask?.feedback ?? null,
        completedAt: studentTask?.completedAt ? studentTask.completedAt.toISOString() : null,
        isOverdue
      };
    });
    let filtered = mappedTasks;
    if (query.period === "today" /* TODAY */) {
      filtered = filtered.filter((t) => {
        if (!t.dueAt) return false;
        const d = new Date(t.dueAt);
        return d >= startOfToday && d <= endOfToday;
      });
    } else if (query.period === "upcoming" /* UPCOMING */) {
      filtered = filtered.filter((t) => {
        if (!t.dueAt) return true;
        const d = new Date(t.dueAt);
        return d > endOfToday;
      });
    }
    if (query.status) {
      const targetStatus = query.status.toUpperCase();
      filtered = filtered.filter((t) => t.status === targetStatus);
    }
    filtered.sort((a, b) => {
      const isDoneA = a.status === "COMPLETED" || a.status === "SUBMITTED";
      const isDoneB = b.status === "COMPLETED" || b.status === "SUBMITTED";
      if (isDoneA !== isDoneB) {
        return isDoneA ? 1 : -1;
      }
      if (a.isOverdue !== b.isOverdue) {
        return a.isOverdue ? -1 : 1;
      }
      if (a.dueAt && b.dueAt) {
        return new Date(a.dueAt).getTime() - new Date(b.dueAt).getTime();
      }
      if (a.dueAt && !b.dueAt) return -1;
      if (!a.dueAt && b.dueAt) return 1;
      return 0;
    });
    let startIndex = 0;
    if (query.cursor) {
      const cursorIdx = filtered.findIndex((t) => t.id === query.cursor);
      if (cursorIdx !== -1) {
        startIndex = cursorIdx + 1;
      }
    }
    const limit = query.limit || 10;
    const paginated = filtered.slice(startIndex, startIndex + limit);
    const nextCursor = startIndex + limit < filtered.length ? paginated[paginated.length - 1]?.id ?? null : null;
    return {
      tasks: paginated,
      total: filtered.length,
      nextCursor
    };
  }
};
TasksService = __decorateClass([
  Injectable7()
], TasksService);

// src/tasks/tasks.module.ts
var TasksModule = class {
};
TasksModule = __decorateClass([
  Module6({
    providers: [TasksService],
    exports: [TasksService]
  })
], TasksModule);

// src/learning/learning.module.ts
import { Module as Module7 } from "@nestjs/common";

// src/learning/learning.service.ts
import { Injectable as Injectable8 } from "@nestjs/common";
var LearningService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async getContinueLearningForStudent(student) {
    const recentProgress = await this.prisma.studentLearningProgress.findFirst({
      where: {
        studentId: student.id,
        progressPercent: { lt: 100 },
        // prioritize incomplete items to continue
        learningItem: {
          isPublished: true,
          subject: {
            classLevel: student.classLevel,
            board: student.board,
            academicYear: student.academicYear,
            isActive: true
          }
        }
      },
      orderBy: {
        lastAccessedAt: "desc"
      },
      include: {
        learningItem: {
          include: {
            subject: {
              select: {
                id: true,
                name: true,
                code: true,
                iconKey: true
              }
            },
            parent: {
              select: {
                id: true,
                title: true
              }
            }
          }
        }
      }
    });
    if (!recentProgress) {
      const anyProgress = await this.prisma.studentLearningProgress.findFirst({
        where: {
          studentId: student.id,
          learningItem: {
            isPublished: true,
            subject: {
              classLevel: student.classLevel,
              board: student.board,
              academicYear: student.academicYear,
              isActive: true
            }
          }
        },
        orderBy: {
          lastAccessedAt: "desc"
        },
        include: {
          learningItem: {
            include: {
              subject: {
                select: {
                  id: true,
                  name: true,
                  code: true,
                  iconKey: true
                }
              },
              parent: {
                select: {
                  id: true,
                  title: true
                }
              }
            }
          }
        }
      });
      if (!anyProgress) {
        return null;
      }
      return {
        learningItemId: anyProgress.learningItemId,
        title: anyProgress.learningItem.title,
        contentType: anyProgress.learningItem.contentType,
        subject: anyProgress.learningItem.subject,
        chapterTitle: anyProgress.learningItem.parent?.title ?? null,
        progressPercent: anyProgress.progressPercent,
        lastPosition: anyProgress.lastPosition,
        lastAccessedAt: anyProgress.lastAccessedAt.toISOString()
      };
    }
    return {
      learningItemId: recentProgress.learningItemId,
      title: recentProgress.learningItem.title,
      contentType: recentProgress.learningItem.contentType,
      subject: recentProgress.learningItem.subject,
      chapterTitle: recentProgress.learningItem.parent?.title ?? null,
      progressPercent: recentProgress.progressPercent,
      lastPosition: recentProgress.lastPosition,
      lastAccessedAt: recentProgress.lastAccessedAt.toISOString()
    };
  }
};
LearningService = __decorateClass([
  Injectable8()
], LearningService);

// src/learning/learning.module.ts
var LearningModule = class {
};
LearningModule = __decorateClass([
  Module7({
    providers: [LearningService],
    exports: [LearningService]
  })
], LearningModule);

// src/progress/progress.module.ts
import { Module as Module8 } from "@nestjs/common";

// src/progress/progress.service.ts
import { Injectable as Injectable9 } from "@nestjs/common";
import { TaskType, StudentTaskStatus, ContentType } from "@prisma/client";
var ProgressService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async getProgressForStudent(student) {
    const completedLessons = await this.prisma.studentLearningProgress.count({
      where: {
        studentId: student.id,
        completedAt: { not: null },
        learningItem: {
          isPublished: true,
          contentType: ContentType.LESSON,
          subject: {
            classLevel: student.classLevel,
            board: student.board,
            academicYear: student.academicYear,
            isActive: true
          }
        }
      }
    });
    const completedTasks = await this.prisma.studentTask.count({
      where: {
        studentId: student.id,
        status: StudentTaskStatus.COMPLETED,
        task: {
          classLevel: student.classLevel,
          academicYear: student.academicYear
        }
      }
    });
    const scoredQuizzes = await this.prisma.studentTask.findMany({
      where: {
        studentId: student.id,
        score: { not: null },
        task: {
          taskType: TaskType.QUIZ,
          classLevel: student.classLevel,
          academicYear: student.academicYear
        }
      },
      select: {
        score: true
      }
    });
    let averageQuizScore = null;
    if (scoredQuizzes.length > 0) {
      const sum = scoredQuizzes.reduce((acc, curr) => acc + (curr.score ?? 0), 0);
      averageQuizScore = Math.round(sum / scoredQuizzes.length * 10) / 10;
    }
    const weeklyActivity = [];
    const now = /* @__PURE__ */ new Date();
    const dayNames = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    for (let i = 6; i >= 0; i--) {
      const targetDate = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i));
      const startOfDay = new Date(Date.UTC(targetDate.getUTCFullYear(), targetDate.getUTCMonth(), targetDate.getUTCDate(), 0, 0, 0));
      const endOfDay = new Date(Date.UTC(targetDate.getUTCFullYear(), targetDate.getUTCMonth(), targetDate.getUTCDate(), 23, 59, 59, 999));
      const [completedLessonsDay, completedTasksDay] = await Promise.all([
        this.prisma.studentLearningProgress.count({
          where: {
            studentId: student.id,
            completedAt: {
              gte: startOfDay,
              lte: endOfDay
            }
          }
        }),
        this.prisma.studentTask.count({
          where: {
            studentId: student.id,
            status: StudentTaskStatus.COMPLETED,
            completedAt: {
              gte: startOfDay,
              lte: endOfDay
            }
          }
        })
      ]);
      const dateStr = startOfDay.toISOString().split("T")[0];
      const dayName = dayNames[startOfDay.getUTCDay()];
      weeklyActivity.push({
        day: dayName,
        date: dateStr,
        count: completedLessonsDay + completedTasksDay
      });
    }
    const subjects = await this.prisma.subject.findMany({
      where: {
        classLevel: student.classLevel,
        board: student.board,
        academicYear: student.academicYear,
        isActive: true,
        ...student.medium ? { medium: student.medium } : {}
      },
      orderBy: {
        displayOrder: "asc"
      },
      include: {
        learningItems: {
          where: { isPublished: true },
          select: {
            id: true,
            studentProgress: {
              where: {
                studentId: student.id,
                completedAt: { not: null }
              },
              select: { id: true }
            }
          }
        }
      }
    });
    const subjectWiseProgress = subjects.map((sub) => {
      const totalItems = sub.learningItems.length;
      let completedItems = 0;
      for (const item of sub.learningItems) {
        if (item.studentProgress && item.studentProgress.length > 0) {
          completedItems++;
        }
      }
      const progressPercent = totalItems > 0 ? Math.round(completedItems / totalItems * 1e3) / 10 : null;
      return {
        subjectId: sub.id,
        subjectName: sub.name,
        subjectCode: sub.code,
        iconKey: sub.iconKey,
        completedItems,
        totalItems,
        progressPercent
      };
    });
    return {
      completedLessons,
      completedTasks,
      averageQuizScore,
      weeklyActivity,
      subjectWiseProgress
    };
  }
};
ProgressService = __decorateClass([
  Injectable9()
], ProgressService);

// src/progress/progress.module.ts
var ProgressModule = class {
};
ProgressModule = __decorateClass([
  Module8({
    providers: [ProgressService],
    exports: [ProgressService]
  })
], ProgressModule);

// src/announcements/announcements.module.ts
import { Module as Module9 } from "@nestjs/common";

// src/announcements/announcements.service.ts
import { Injectable as Injectable10, NotFoundException as NotFoundException2 } from "@nestjs/common";
import { AudienceType } from "@prisma/client";
var AnnouncementsService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async getAnnouncementsForStudent(student, limit = 10) {
    const now = /* @__PURE__ */ new Date();
    const announcements = await this.prisma.announcement.findMany({
      where: {
        academicYear: student.academicYear,
        isPublished: true,
        OR: [
          { audienceType: AudienceType.ALL_STUDENTS },
          { audienceType: AudienceType.CLASS, classLevel: student.classLevel }
        ],
        AND: [
          {
            OR: [
              { expiresAt: null },
              { expiresAt: { gt: now } }
            ]
          }
        ]
      },
      orderBy: {
        publishedAt: "desc"
      },
      take: Math.min(limit, 50),
      include: {
        reads: {
          where: { studentId: student.id },
          select: { readAt: true }
        }
      }
    });
    return announcements.map((ann) => {
      const readRecord = ann.reads[0];
      return {
        id: ann.id,
        title: ann.title,
        message: ann.message,
        audienceType: ann.audienceType,
        classLevel: ann.classLevel,
        academicYear: ann.academicYear,
        publishedAt: ann.publishedAt.toISOString(),
        expiresAt: ann.expiresAt ? ann.expiresAt.toISOString() : null,
        isRead: Boolean(readRecord),
        readAt: readRecord?.readAt ? readRecord.readAt.toISOString() : null
      };
    });
  }
  async markAsRead(announcementId, student) {
    const announcement = await this.prisma.announcement.findUnique({
      where: { id: announcementId }
    });
    if (!announcement || !announcement.isPublished) {
      throw new NotFoundException2("Announcement not found or not published");
    }
    const readRecord = await this.prisma.announcementRead.upsert({
      where: {
        announcementId_studentId: {
          announcementId,
          studentId: student.id
        }
      },
      update: {},
      create: {
        announcementId,
        studentId: student.id
      }
    });
    return {
      success: true,
      announcementId,
      readAt: readRecord.readAt.toISOString()
    };
  }
};
AnnouncementsService = __decorateClass([
  Injectable10()
], AnnouncementsService);

// src/announcements/announcements.controller.ts
import { Controller as Controller4, Patch, Param } from "@nestjs/common";
import { ApiTags as ApiTags3, ApiOperation as ApiOperation3, ApiResponse as ApiResponse3, ApiBearerAuth as ApiBearerAuth2, ApiParam } from "@nestjs/swagger";

// src/announcements/dto/announcement-response.dto.ts
import { ApiProperty as ApiProperty3 } from "@nestjs/swagger";
var AnnouncementItemDto = class {
  id;
  title;
  message;
  audienceType;
  classLevel;
  academicYear;
  publishedAt;
  expiresAt;
  isRead;
  readAt;
};
__decorateClass([
  ApiProperty3({ example: "20000000-0000-0000-0000-000000000001" })
], AnnouncementItemDto.prototype, "id", 2);
__decorateClass([
  ApiProperty3({ example: "SCERT Andhra Pradesh Academic Calendar 2026-2027 Released" })
], AnnouncementItemDto.prototype, "title", 2);
__decorateClass([
  ApiProperty3({ example: "The annual curriculum planner is now available." })
], AnnouncementItemDto.prototype, "message", 2);
__decorateClass([
  ApiProperty3({ example: "ALL_STUDENTS", enum: ["ALL_STUDENTS", "CLASS"] })
], AnnouncementItemDto.prototype, "audienceType", 2);
__decorateClass([
  ApiProperty3({ example: null, nullable: true })
], AnnouncementItemDto.prototype, "classLevel", 2);
__decorateClass([
  ApiProperty3({ example: "2026-2027" })
], AnnouncementItemDto.prototype, "academicYear", 2);
__decorateClass([
  ApiProperty3({ example: "2026-10-14T08:00:00.000Z" })
], AnnouncementItemDto.prototype, "publishedAt", 2);
__decorateClass([
  ApiProperty3({ example: null, nullable: true })
], AnnouncementItemDto.prototype, "expiresAt", 2);
__decorateClass([
  ApiProperty3({ example: true, description: "Whether the authenticated student has read this announcement" })
], AnnouncementItemDto.prototype, "isRead", 2);
__decorateClass([
  ApiProperty3({ example: "2026-10-14T10:15:00.000Z", nullable: true })
], AnnouncementItemDto.prototype, "readAt", 2);
var MarkAnnouncementReadResponseDto = class {
  success;
  announcementId;
  readAt;
};
__decorateClass([
  ApiProperty3({ example: true })
], MarkAnnouncementReadResponseDto.prototype, "success", 2);
__decorateClass([
  ApiProperty3({ example: "20000000-0000-0000-0000-000000000002" })
], MarkAnnouncementReadResponseDto.prototype, "announcementId", 2);
__decorateClass([
  ApiProperty3({ example: "2026-10-15T11:00:00.000Z" })
], MarkAnnouncementReadResponseDto.prototype, "readAt", 2);

// src/announcements/announcements.controller.ts
var AnnouncementsController = class {
  constructor(announcementsService) {
    this.announcementsService = announcementsService;
  }
  announcementsService;
  async markRead(id, student) {
    return this.announcementsService.markAsRead(id, student);
  }
};
__decorateClass([
  Patch(":id/read"),
  ApiOperation3({
    summary: "Mark announcement as read",
    description: "Marks an announcement as read for the authenticated student. Idempotent operation."
  }),
  ApiParam({ name: "id", description: "Announcement UUID", type: "string" }),
  ApiResponse3({
    status: 200,
    description: "Announcement successfully marked as read.",
    type: MarkAnnouncementReadResponseDto
  }),
  ApiResponse3({
    status: 401,
    description: "Unauthorized."
  }),
  ApiResponse3({
    status: 404,
    description: "Announcement not found."
  }),
  __decorateParam(0, Param("id")),
  __decorateParam(1, CurrentUser())
], AnnouncementsController.prototype, "markRead", 1);
AnnouncementsController = __decorateClass([
  ApiTags3("Announcements"),
  ApiBearerAuth2("JWT-auth"),
  Controller4("announcements")
], AnnouncementsController);

// src/announcements/announcements.module.ts
var AnnouncementsModule = class {
};
AnnouncementsModule = __decorateClass([
  Module9({
    controllers: [AnnouncementsController],
    providers: [AnnouncementsService],
    exports: [AnnouncementsService]
  })
], AnnouncementsModule);

// src/bookmarks/bookmarks.module.ts
import { Module as Module10 } from "@nestjs/common";

// src/bookmarks/bookmarks.service.ts
import { Injectable as Injectable11 } from "@nestjs/common";
var BookmarksService = class {
  constructor(prisma) {
    this.prisma = prisma;
  }
  prisma;
  async getBookmarksCountForStudent(studentId) {
    return this.prisma.bookmark.count({
      where: { studentId }
    });
  }
  async getBookmarksForStudent(student, query) {
    const totalCount = await this.prisma.bookmark.count({
      where: { studentId: student.id }
    });
    const limit = query.limit || 10;
    const bookmarks = await this.prisma.bookmark.findMany({
      where: {
        studentId: student.id,
        learningItem: {
          isPublished: true
        }
      },
      include: {
        learningItem: {
          include: {
            subject: {
              select: {
                name: true,
                iconKey: true
              }
            }
          }
        }
      },
      orderBy: {
        createdAt: "desc"
      },
      take: limit + 1,
      ...query.cursor ? {
        cursor: { id: query.cursor },
        skip: 1
      } : {}
    });
    const hasNext = bookmarks.length > limit;
    const items = hasNext ? bookmarks.slice(0, limit) : bookmarks;
    const nextCursor = hasNext ? items[items.length - 1].id : null;
    const mapped = items.map((b) => ({
      id: b.id,
      learningItemId: b.learningItemId,
      title: b.learningItem.title,
      contentType: b.learningItem.contentType,
      subjectName: b.learningItem.subject.name,
      iconKey: b.learningItem.subject.iconKey,
      createdAt: b.createdAt.toISOString()
    }));
    return {
      totalCount,
      bookmarks: mapped,
      nextCursor
    };
  }
};
BookmarksService = __decorateClass([
  Injectable11()
], BookmarksService);

// src/bookmarks/bookmarks.module.ts
var BookmarksModule = class {
};
BookmarksModule = __decorateClass([
  Module10({
    providers: [BookmarksService],
    exports: [BookmarksService]
  })
], BookmarksModule);

// src/dashboard/dashboard.module.ts
import { Module as Module11 } from "@nestjs/common";

// src/dashboard/dashboard.controller.ts
import {
  Controller as Controller5,
  Get as Get4,
  Query
} from "@nestjs/common";
import {
  ApiTags as ApiTags4,
  ApiOperation as ApiOperation4,
  ApiResponse as ApiResponse4,
  ApiBearerAuth as ApiBearerAuth3,
  ApiQuery
} from "@nestjs/swagger";

// src/dashboard/dto/dashboard-response.dto.ts
import { ApiProperty as ApiProperty8 } from "@nestjs/swagger";

// src/tasks/dto/task-response.dto.ts
import { ApiProperty as ApiProperty4 } from "@nestjs/swagger";
var TaskSubjectSummaryDto = class {
  id;
  name;
  code;
  iconKey;
};
__decorateClass([
  ApiProperty4({ example: "b0000000-0000-0000-0000-000000000001" })
], TaskSubjectSummaryDto.prototype, "id", 2);
__decorateClass([
  ApiProperty4({ example: "Mathematics" })
], TaskSubjectSummaryDto.prototype, "name", 2);
__decorateClass([
  ApiProperty4({ example: "MATH08" })
], TaskSubjectSummaryDto.prototype, "code", 2);
__decorateClass([
  ApiProperty4({ example: "calculator", nullable: true })
], TaskSubjectSummaryDto.prototype, "iconKey", 2);
var TaskItemDto = class {
  id;
  title;
  description;
  taskType;
  subject;
  dueAt;
  status;
  score;
  feedback;
  completedAt;
  isOverdue;
};
__decorateClass([
  ApiProperty4({ example: "10000000-0000-0000-0000-000000000001" })
], TaskItemDto.prototype, "id", 2);
__decorateClass([
  ApiProperty4({ example: "Rational Numbers Diagnostic Quiz" })
], TaskItemDto.prototype, "title", 2);
__decorateClass([
  ApiProperty4({ example: "10 multiple-choice questions assessing closure properties.", nullable: true })
], TaskItemDto.prototype, "description", 2);
__decorateClass([
  ApiProperty4({ example: "QUIZ", enum: ["QUIZ", "ASSIGNMENT", "HOMEWORK", "EXAM"] })
], TaskItemDto.prototype, "taskType", 2);
__decorateClass([
  ApiProperty4({ type: TaskSubjectSummaryDto })
], TaskItemDto.prototype, "subject", 2);
__decorateClass([
  ApiProperty4({ example: "2026-10-16T18:30:00.000Z", nullable: true })
], TaskItemDto.prototype, "dueAt", 2);
__decorateClass([
  ApiProperty4({
    example: "PENDING",
    enum: ["PENDING", "IN_PROGRESS", "SUBMITTED", "COMPLETED", "OVERDUE"],
    description: "Current student task status with dynamic overdue evaluation"
  })
], TaskItemDto.prototype, "status", 2);
__decorateClass([
  ApiProperty4({ example: 92.5, nullable: true })
], TaskItemDto.prototype, "score", 2);
__decorateClass([
  ApiProperty4({ example: "Great performance!", nullable: true })
], TaskItemDto.prototype, "feedback", 2);
__decorateClass([
  ApiProperty4({ example: "2026-10-15T10:00:00.000Z", nullable: true })
], TaskItemDto.prototype, "completedAt", 2);
__decorateClass([
  ApiProperty4({ example: false, description: "True if task due date has passed without completion" })
], TaskItemDto.prototype, "isOverdue", 2);
var TaskListResponseDto = class {
  tasks;
  total;
  nextCursor;
};
__decorateClass([
  ApiProperty4({ type: [TaskItemDto] })
], TaskListResponseDto.prototype, "tasks", 2);
__decorateClass([
  ApiProperty4({ example: 5 })
], TaskListResponseDto.prototype, "total", 2);
__decorateClass([
  ApiProperty4({ example: null, nullable: true })
], TaskListResponseDto.prototype, "nextCursor", 2);

// src/learning/dto/continue-learning-response.dto.ts
import { ApiProperty as ApiProperty5 } from "@nestjs/swagger";
var ContinueLearningDto = class {
  learningItemId;
  title;
  contentType;
  subject;
  chapterTitle;
  progressPercent;
  lastPosition;
  lastAccessedAt;
};
__decorateClass([
  ApiProperty5({ example: "00000000-0000-0000-0000-000000000003" })
], ContinueLearningDto.prototype, "learningItemId", 2);
__decorateClass([
  ApiProperty5({ example: "1.2 Representation on Number Line" })
], ContinueLearningDto.prototype, "title", 2);
__decorateClass([
  ApiProperty5({ example: "LESSON", enum: ["LESSON", "CHAPTER", "SECTION"] })
], ContinueLearningDto.prototype, "contentType", 2);
__decorateClass([
  ApiProperty5({ type: TaskSubjectSummaryDto })
], ContinueLearningDto.prototype, "subject", 2);
__decorateClass([
  ApiProperty5({ example: "Chapter 1: Rational Numbers", nullable: true })
], ContinueLearningDto.prototype, "chapterTitle", 2);
__decorateClass([
  ApiProperty5({ example: 65, description: "Percentage completed so far (0 - 100)" })
], ContinueLearningDto.prototype, "progressPercent", 2);
__decorateClass([
  ApiProperty5({ example: "section-2-number-line", nullable: true })
], ContinueLearningDto.prototype, "lastPosition", 2);
__decorateClass([
  ApiProperty5({ example: "2026-10-15T09:30:00.000Z" })
], ContinueLearningDto.prototype, "lastAccessedAt", 2);

// src/subjects/dto/subject-response.dto.ts
import { ApiProperty as ApiProperty6 } from "@nestjs/swagger";
var SubjectItemDto = class {
  id;
  name;
  code;
  iconKey;
  displayOrder;
  classLevel;
  board;
  medium;
  academicYear;
  completedItems;
  totalItems;
  progressPercent;
};
__decorateClass([
  ApiProperty6({ example: "b0000000-0000-0000-0000-000000000001" })
], SubjectItemDto.prototype, "id", 2);
__decorateClass([
  ApiProperty6({ example: "Mathematics" })
], SubjectItemDto.prototype, "name", 2);
__decorateClass([
  ApiProperty6({ example: "MATH08" })
], SubjectItemDto.prototype, "code", 2);
__decorateClass([
  ApiProperty6({ example: "calculator", nullable: true })
], SubjectItemDto.prototype, "iconKey", 2);
__decorateClass([
  ApiProperty6({ example: 1 })
], SubjectItemDto.prototype, "displayOrder", 2);
__decorateClass([
  ApiProperty6({ example: 8 })
], SubjectItemDto.prototype, "classLevel", 2);
__decorateClass([
  ApiProperty6({ example: "Andhra Pradesh State Board" })
], SubjectItemDto.prototype, "board", 2);
__decorateClass([
  ApiProperty6({ example: "English", nullable: true })
], SubjectItemDto.prototype, "medium", 2);
__decorateClass([
  ApiProperty6({ example: "2026-2027" })
], SubjectItemDto.prototype, "academicYear", 2);
__decorateClass([
  ApiProperty6({ example: 1, description: "Number of completed published learning items" })
], SubjectItemDto.prototype, "completedItems", 2);
__decorateClass([
  ApiProperty6({ example: 2, description: "Total published learning items for this subject" })
], SubjectItemDto.prototype, "totalItems", 2);
__decorateClass([
  ApiProperty6({
    example: 50,
    nullable: true,
    description: "Completion percentage or null when no learning items exist"
  })
], SubjectItemDto.prototype, "progressPercent", 2);

// src/progress/dto/progress-response.dto.ts
import { ApiProperty as ApiProperty7 } from "@nestjs/swagger";
var DailyActivityDto = class {
  day;
  date;
  count;
};
__decorateClass([
  ApiProperty7({ example: "Mon" })
], DailyActivityDto.prototype, "day", 2);
__decorateClass([
  ApiProperty7({ example: "2026-10-12" })
], DailyActivityDto.prototype, "date", 2);
__decorateClass([
  ApiProperty7({ example: 2, description: "Number of learning items or tasks completed on this day" })
], DailyActivityDto.prototype, "count", 2);
var SubjectProgressSummaryDto = class {
  subjectId;
  subjectName;
  subjectCode;
  iconKey;
  completedItems;
  totalItems;
  progressPercent;
};
__decorateClass([
  ApiProperty7({ example: "b0000000-0000-0000-0000-000000000001" })
], SubjectProgressSummaryDto.prototype, "subjectId", 2);
__decorateClass([
  ApiProperty7({ example: "Mathematics" })
], SubjectProgressSummaryDto.prototype, "subjectName", 2);
__decorateClass([
  ApiProperty7({ example: "MATH08" })
], SubjectProgressSummaryDto.prototype, "subjectCode", 2);
__decorateClass([
  ApiProperty7({ example: "calculator", nullable: true })
], SubjectProgressSummaryDto.prototype, "iconKey", 2);
__decorateClass([
  ApiProperty7({ example: 1 })
], SubjectProgressSummaryDto.prototype, "completedItems", 2);
__decorateClass([
  ApiProperty7({ example: 2 })
], SubjectProgressSummaryDto.prototype, "totalItems", 2);
__decorateClass([
  ApiProperty7({ example: 50, nullable: true })
], SubjectProgressSummaryDto.prototype, "progressPercent", 2);
var ProgressResponseDto = class {
  completedLessons;
  completedTasks;
  averageQuizScore;
  weeklyActivity;
  subjectWiseProgress;
};
__decorateClass([
  ApiProperty7({ example: 3, description: "Total published lessons marked completed" })
], ProgressResponseDto.prototype, "completedLessons", 2);
__decorateClass([
  ApiProperty7({ example: 2, description: "Total tasks marked completed" })
], ProgressResponseDto.prototype, "completedTasks", 2);
__decorateClass([
  ApiProperty7({
    example: 91.5,
    nullable: true,
    description: "Average score across completed QUIZ tasks, or null if no quizzes scored yet"
  })
], ProgressResponseDto.prototype, "averageQuizScore", 2);
__decorateClass([
  ApiProperty7({ type: [DailyActivityDto], description: "Activity counts over the trailing 7 days" })
], ProgressResponseDto.prototype, "weeklyActivity", 2);
__decorateClass([
  ApiProperty7({ type: [SubjectProgressSummaryDto] })
], ProgressResponseDto.prototype, "subjectWiseProgress", 2);

// src/dashboard/dto/dashboard-response.dto.ts
var QuickActionsDto = class {
  bookmarksCount;
};
__decorateClass([
  ApiProperty8({ example: 3, description: "Number of active bookmarks saved by the student" })
], QuickActionsDto.prototype, "bookmarksCount", 2);
var DashboardSummaryDto = class {
  student;
  tasks;
  continueLearning;
  subjects;
  progress;
  announcements;
  quickActions;
};
__decorateClass([
  ApiProperty8({ type: StudentProfileDto })
], DashboardSummaryDto.prototype, "student", 2);
__decorateClass([
  ApiProperty8({ type: [TaskItemDto], description: "Today and urgent upcoming tasks" })
], DashboardSummaryDto.prototype, "tasks", 2);
__decorateClass([
  ApiProperty8({
    type: ContinueLearningDto,
    nullable: true,
    description: "Most recently accessed eligible learning item, or null if none started"
  })
], DashboardSummaryDto.prototype, "continueLearning", 2);
__decorateClass([
  ApiProperty8({ type: [SubjectItemDto], description: "Curriculum subjects with progress percentages" })
], DashboardSummaryDto.prototype, "subjects", 2);
__decorateClass([
  ApiProperty8({ type: ProgressResponseDto, description: "Aggregated student progress metrics" })
], DashboardSummaryDto.prototype, "progress", 2);
__decorateClass([
  ApiProperty8({ type: [AnnouncementItemDto], description: "Relevant published announcements" })
], DashboardSummaryDto.prototype, "announcements", 2);
__decorateClass([
  ApiProperty8({ type: QuickActionsDto })
], DashboardSummaryDto.prototype, "quickActions", 2);

// src/bookmarks/dto/bookmark-response.dto.ts
import { ApiProperty as ApiProperty9, ApiPropertyOptional as ApiPropertyOptional2 } from "@nestjs/swagger";
import { IsOptional as IsOptional2, IsInt as IsInt2, Min as Min2, Max as Max2 } from "class-validator";
import { Type as Type2 } from "class-transformer";
var BookmarkQueryDto = class {
  limit = 10;
  cursor;
};
__decorateClass([
  ApiPropertyOptional2({
    default: 10,
    minimum: 1,
    maximum: 50,
    description: "Maximum number of bookmarks to return"
  }),
  IsOptional2(),
  Type2(() => Number),
  IsInt2({ message: "Limit must be an integer" }),
  Min2(1, { message: "Limit must be at least 1" }),
  Max2(50, { message: "Limit cannot exceed 50" })
], BookmarkQueryDto.prototype, "limit", 2);
__decorateClass([
  ApiPropertyOptional2({
    description: "Pagination cursor (bookmark ID)"
  }),
  IsOptional2()
], BookmarkQueryDto.prototype, "cursor", 2);
var BookmarkItemDto = class {
  id;
  learningItemId;
  title;
  contentType;
  subjectName;
  iconKey;
  createdAt;
};
__decorateClass([
  ApiProperty9({ example: "30000000-0000-0000-0000-000000000001" })
], BookmarkItemDto.prototype, "id", 2);
__decorateClass([
  ApiProperty9({ example: "00000000-0000-0000-0000-000000000002" })
], BookmarkItemDto.prototype, "learningItemId", 2);
__decorateClass([
  ApiProperty9({ example: "1.1 Properties of Rational Numbers" })
], BookmarkItemDto.prototype, "title", 2);
__decorateClass([
  ApiProperty9({ example: "LESSON" })
], BookmarkItemDto.prototype, "contentType", 2);
__decorateClass([
  ApiProperty9({ example: "Mathematics" })
], BookmarkItemDto.prototype, "subjectName", 2);
__decorateClass([
  ApiProperty9({ example: "calculator", nullable: true })
], BookmarkItemDto.prototype, "iconKey", 2);
__decorateClass([
  ApiProperty9({ example: "2026-10-15T09:00:00.000Z" })
], BookmarkItemDto.prototype, "createdAt", 2);
var BookmarkPreviewResponseDto = class {
  totalCount;
  bookmarks;
  nextCursor;
};
__decorateClass([
  ApiProperty9({ example: 1 })
], BookmarkPreviewResponseDto.prototype, "totalCount", 2);
__decorateClass([
  ApiProperty9({ type: [BookmarkItemDto] })
], BookmarkPreviewResponseDto.prototype, "bookmarks", 2);
__decorateClass([
  ApiProperty9({ example: null, nullable: true })
], BookmarkPreviewResponseDto.prototype, "nextCursor", 2);

// src/dashboard/dashboard.controller.ts
var DashboardController = class {
  constructor(dashboardService, tasksService, subjectsService, learningService, progressService, announcementsService, bookmarksService) {
    this.dashboardService = dashboardService;
    this.tasksService = tasksService;
    this.subjectsService = subjectsService;
    this.learningService = learningService;
    this.progressService = progressService;
    this.announcementsService = announcementsService;
    this.bookmarksService = bookmarksService;
  }
  dashboardService;
  tasksService;
  subjectsService;
  learningService;
  progressService;
  announcementsService;
  bookmarksService;
  async getDashboardSummary(student) {
    return this.dashboardService.getDashboardSummary(student);
  }
  async getTasks(student, query) {
    return this.tasksService.getTasksForStudent(student, query);
  }
  async getSubjects(student) {
    return this.subjectsService.getSubjectsForStudent(student);
  }
  async getContinueLearning(student) {
    return this.learningService.getContinueLearningForStudent(student);
  }
  async getProgress(student) {
    return this.progressService.getProgressForStudent(student);
  }
  async getAnnouncements(student, limit) {
    const parsedLimit = limit ? Math.min(Math.max(1, Number(limit)), 50) : 10;
    return this.announcementsService.getAnnouncementsForStudent(student, parsedLimit);
  }
  async getBookmarks(student, query) {
    return this.bookmarksService.getBookmarksForStudent(student, query);
  }
};
__decorateClass([
  Get4(),
  ApiOperation4({
    summary: "Aggregated Student Dashboard",
    description: "Returns a single aggregated payload containing student profile, urgent tasks, continue-learning item, available subjects, progress summary, recent announcements, and quick-actions."
  }),
  ApiResponse4({
    status: 200,
    description: "Aggregated dashboard summary.",
    type: DashboardSummaryDto
  }),
  ApiResponse4({ status: 401, description: "Missing, invalid, or expired authentication token." }),
  __decorateParam(0, CurrentUser())
], DashboardController.prototype, "getDashboardSummary", 1);
__decorateClass([
  Get4("tasks"),
  ApiOperation4({
    summary: "Today and Upcoming Learning Tasks",
    description: "Returns learning tasks for the authenticated student with period filtering (today, upcoming, all) and status filtering."
  }),
  ApiResponse4({
    status: 200,
    description: "List of student learning tasks.",
    type: TaskListResponseDto
  }),
  ApiResponse4({ status: 400, description: "Invalid query parameters." }),
  ApiResponse4({ status: 401, description: "Unauthorized." }),
  __decorateParam(0, CurrentUser()),
  __decorateParam(1, Query())
], DashboardController.prototype, "getTasks", 1);
__decorateClass([
  Get4("subjects"),
  ApiOperation4({
    summary: "Curriculum Subjects & Progress",
    description: "Returns subjects configured for the authenticated student class level, board, and academic year with progress percentages."
  }),
  ApiResponse4({
    status: 200,
    description: "List of subjects with progress metrics.",
    type: [SubjectItemDto]
  }),
  ApiResponse4({ status: 401, description: "Unauthorized." }),
  __decorateParam(0, CurrentUser())
], DashboardController.prototype, "getSubjects", 1);
__decorateClass([
  Get4("continue-learning"),
  ApiOperation4({
    summary: "Continue Learning Item",
    description: "Returns the most recently accessed eligible learning item to allow resuming study from where the student left off."
  }),
  ApiResponse4({
    status: 200,
    description: "Most recently accessed learning item, or null if no eligible progress exists.",
    type: ContinueLearningDto
  }),
  ApiResponse4({ status: 401, description: "Unauthorized." }),
  __decorateParam(0, CurrentUser())
], DashboardController.prototype, "getContinueLearning", 1);
__decorateClass([
  Get4("progress"),
  ApiOperation4({
    summary: "Learning Progress & Analytics",
    description: "Returns overall metrics, completed lessons, completed tasks, quiz performance average, and weekly activity."
  }),
  ApiResponse4({
    status: 200,
    description: "Progress and activity metrics.",
    type: ProgressResponseDto
  }),
  ApiResponse4({ status: 401, description: "Unauthorized." }),
  __decorateParam(0, CurrentUser())
], DashboardController.prototype, "getProgress", 1);
__decorateClass([
  Get4("announcements"),
  ApiOperation4({
    summary: "Recent Announcements",
    description: "Returns recent published announcements applicable to the student class and academic year with read/unread flags."
  }),
  ApiQuery({
    name: "limit",
    required: false,
    type: Number,
    description: "Number of announcements to retrieve (default: 10, max: 50)"
  }),
  ApiResponse4({
    status: 200,
    description: "List of announcements.",
    type: [AnnouncementItemDto]
  }),
  ApiResponse4({ status: 401, description: "Unauthorized." }),
  __decorateParam(0, CurrentUser()),
  __decorateParam(1, Query("limit"))
], DashboardController.prototype, "getAnnouncements", 1);
__decorateClass([
  Get4("bookmarks"),
  ApiOperation4({
    summary: "Bookmarks Preview",
    description: "Returns a preview list and total count of bookmarks saved by the authenticated student."
  }),
  ApiResponse4({
    status: 200,
    description: "Bookmarks preview and total count.",
    type: BookmarkPreviewResponseDto
  }),
  ApiResponse4({ status: 401, description: "Unauthorized." }),
  __decorateParam(0, CurrentUser()),
  __decorateParam(1, Query())
], DashboardController.prototype, "getBookmarks", 1);
DashboardController = __decorateClass([
  ApiTags4("Student Dashboard"),
  ApiBearerAuth3("JWT-auth"),
  Controller5("dashboard")
], DashboardController);

// src/dashboard/dashboard.service.ts
import { Injectable as Injectable12, Logger as Logger4 } from "@nestjs/common";
var DashboardService = class {
  constructor(subjectsService, tasksService, learningService, progressService, announcementsService, bookmarksService) {
    this.subjectsService = subjectsService;
    this.tasksService = tasksService;
    this.learningService = learningService;
    this.progressService = progressService;
    this.announcementsService = announcementsService;
    this.bookmarksService = bookmarksService;
  }
  subjectsService;
  tasksService;
  learningService;
  progressService;
  announcementsService;
  bookmarksService;
  logger = new Logger4(DashboardService.name);
  async getDashboardSummary(student) {
    try {
      const taskQuery = {
        period: "all" /* ALL */,
        limit: 5
        // Top urgent/upcoming tasks for dashboard card
      };
      const [
        tasksResponse,
        continueLearning,
        subjects,
        progress,
        announcements,
        bookmarksCount
      ] = await Promise.all([
        this.tasksService.getTasksForStudent(student, taskQuery),
        this.learningService.getContinueLearningForStudent(student),
        this.subjectsService.getSubjectsForStudent(student),
        this.progressService.getProgressForStudent(student),
        this.announcementsService.getAnnouncementsForStudent(student, 5),
        this.bookmarksService.getBookmarksCountForStudent(student.id)
      ]);
      return {
        student: {
          id: student.id,
          email: student.email,
          fullName: student.fullName,
          classLevel: student.classLevel,
          board: student.board,
          medium: student.medium,
          academicYear: student.academicYear,
          avatarUrl: student.avatarUrl
        },
        tasks: tasksResponse.tasks,
        continueLearning,
        subjects,
        progress,
        announcements,
        quickActions: {
          bookmarksCount
        }
      };
    } catch (error) {
      this.logger.error(`Failed to assemble dashboard summary for student ${student.id}`, error);
      throw error;
    }
  }
};
DashboardService = __decorateClass([
  Injectable12()
], DashboardService);

// src/dashboard/dashboard.module.ts
var DashboardModule = class {
};
DashboardModule = __decorateClass([
  Module11({
    imports: [
      SubjectsModule,
      TasksModule,
      LearningModule,
      ProgressModule,
      AnnouncementsModule,
      BookmarksModule
    ],
    controllers: [DashboardController],
    providers: [DashboardService]
  })
], DashboardModule);

// src/common/guards/jwt-auth.guard.ts
import { Injectable as Injectable13, UnauthorizedException as UnauthorizedException3 } from "@nestjs/common";
import { AuthGuard } from "@nestjs/passport";
var JwtAuthGuard = class extends AuthGuard("jwt") {
  constructor(reflector) {
    super();
    this.reflector = reflector;
  }
  reflector;
  canActivate(context) {
    const isPublic = this.reflector.getAllAndOverride(IS_PUBLIC_KEY, [
      context.getHandler(),
      context.getClass()
    ]);
    if (isPublic) {
      return true;
    }
    return super.canActivate(context);
  }
  handleRequest(err, user, info) {
    if (err || !user) {
      throw err || new UnauthorizedException3("Authentication token is missing, invalid, or expired");
    }
    return user;
  }
};
JwtAuthGuard = __decorateClass([
  Injectable13()
], JwtAuthGuard);

// src/common/filters/http-exception.filter.ts
import {
  Catch,
  HttpException,
  HttpStatus as HttpStatus2,
  Logger as Logger5
} from "@nestjs/common";
var HttpExceptionFilter = class {
  logger = new Logger5(HttpExceptionFilter.name);
  catch(exception, host) {
    const ctx = host.switchToHttp();
    const response = ctx.getResponse();
    const request = ctx.getRequest();
    let status = HttpStatus2.INTERNAL_SERVER_ERROR;
    let message = "Internal server error";
    let error = "Internal Server Error";
    if (exception instanceof HttpException) {
      status = exception.getStatus();
      const res = exception.getResponse();
      if (typeof res === "string") {
        message = res;
      } else if (typeof res === "object" && res !== null) {
        const resObj = res;
        message = resObj.message || exception.message;
        error = resObj.error || exception.name;
      }
    } else if (exception instanceof Error) {
      this.logger.error(`Unhandled Exception: ${exception.message}`, exception.stack);
      if (process.env.NODE_ENV === "development") {
        error = exception.name;
        if (exception.message.includes("Prisma") || exception.message.includes("database")) {
          message = "A database error occurred. Please verify database connectivity.";
        } else {
          message = exception.message;
        }
      }
    }
    const errorResponse = {
      statusCode: status,
      error,
      message,
      timestamp: (/* @__PURE__ */ new Date()).toISOString(),
      path: request.url
    };
    response.status(status).send(errorResponse);
  }
};
HttpExceptionFilter = __decorateClass([
  Catch()
], HttpExceptionFilter);

// src/common/interceptors/logging.interceptor.ts
import {
  Injectable as Injectable14,
  Logger as Logger6
} from "@nestjs/common";
import { tap } from "rxjs/operators";
var LoggingInterceptor = class {
  logger = new Logger6("HTTP");
  intercept(context, next) {
    const httpCtx = context.switchToHttp();
    const req = httpCtx.getRequest();
    const res = httpCtx.getResponse();
    const { method, url } = req;
    const now = Date.now();
    return next.handle().pipe(
      tap({
        next: () => {
          const duration = Date.now() - now;
          const statusCode = res.statusCode;
          this.logger.log(`[${method}] ${url} -> ${statusCode} (${duration}ms)`);
        },
        error: (err) => {
          const duration = Date.now() - now;
          const status = err.status || 500;
          this.logger.warn(`[${method}] ${url} -> ${status} (${duration}ms) - ${err.message}`);
        }
      })
    );
  }
};
LoggingInterceptor = __decorateClass([
  Injectable14()
], LoggingInterceptor);

// src/app.module.ts
var AppModule = class {
};
AppModule = __decorateClass([
  Module12({
    imports: [
      // Configuration
      ConfigModule2.forRoot({
        isGlobal: true,
        load: [configuration_default],
        envFilePath: [".env"]
      }),
      // Rate Limiting (Throttler)
      ThrottlerModule.forRootAsync({
        imports: [ConfigModule2],
        inject: [ConfigService2],
        useFactory: (configService) => [
          {
            ttl: configService.get("throttleTtl", 6e4),
            limit: configService.get("throttleLimit", 30)
          }
        ]
      }),
      // Database
      PrismaModule,
      // Feature Modules
      HealthModule,
      AuthModule,
      StudentsModule,
      SubjectsModule,
      TasksModule,
      LearningModule,
      ProgressModule,
      AnnouncementsModule,
      BookmarksModule,
      DashboardModule
    ],
    controllers: [AppController],
    providers: [
      // Global JWT authentication guard (requires Bearer token unless route is decorated with @Public())
      {
        provide: APP_GUARD,
        useClass: JwtAuthGuard
      },
      // Global Rate limiting guard
      {
        provide: APP_GUARD,
        useClass: ThrottlerGuard2
      },
      // Global Exception Filter
      {
        provide: APP_FILTER,
        useClass: HttpExceptionFilter
      },
      // Global Request Logging Interceptor
      {
        provide: APP_INTERCEPTOR,
        useClass: LoggingInterceptor
      }
    ]
  })
], AppModule);

// src/create-app.ts
async function createApp() {
  const fastifyAdapter = new FastifyAdapter({
    logger: false,
    bodyLimit: 1048576
  });
  const app = await NestFactory.create(
    AppModule,
    fastifyAdapter
  );
  await app.register(helmet, {
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
  });
  app.enableCors({
    origin: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "Accept"],
    credentials: true
  });
  app.setGlobalPrefix("api/v1", {
    exclude: ["/"]
  });
  app.useGlobalPipes(
    new ValidationPipe2({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true
      }
    })
  );
  const swaggerConfig = new DocumentBuilder().setTitle("Student Education Mobile App - Dashboard API").setDescription(
    "REST API for Andhra Pradesh State Board (SCERT AP) Classes 6\u201310 Student Dashboard, Academic Year 2026\u20132027."
  ).setVersion("1.0").addBearerAuth(
    {
      type: "http",
      scheme: "bearer",
      bearerFormat: "JWT",
      name: "Authorization",
      description: "Enter JWT access token with Bearer prefix: Bearer <token>",
      in: "header"
    },
    "JWT-auth"
  ).addTag("Health", "System health and database connectivity").addTag("Authentication", "Student authentication and token management").addTag(
    "Student Dashboard",
    "Aggregated dashboard and individual card endpoints"
  ).addTag("Announcements", "Student announcements and read management").build();
  const document = SwaggerModule.createDocument(app, swaggerConfig);
  SwaggerModule.setup("api/docs", app, document, {
    customCssUrl: "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui.min.css",
    customJs: [
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-bundle.js",
      "https://cdnjs.cloudflare.com/ajax/libs/swagger-ui/5.11.0/swagger-ui-standalone-preset.js"
    ],
    swaggerOptions: {
      persistAuthorization: true,
      docExpansion: "list"
    }
  });
  return app;
}

// src/vercel-entry.ts
var appPromise;
async function getApp() {
  if (!appPromise) {
    appPromise = (async () => {
      const app = await createApp();
      await app.init();
      await app.getHttpAdapter().getInstance().ready();
      return app;
    })();
  }
  return appPromise;
}
async function handler(req, res) {
  const app = await getApp();
  const fastify = app.getHttpAdapter().getInstance();
  fastify.server.emit("request", req, res);
}
export {
  handler as default
};
//# sourceMappingURL=index.mjs.map
