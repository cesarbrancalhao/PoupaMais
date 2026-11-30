import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { DatabaseModule } from './database/database.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ExpenseCategoryModule } from './expense-category/expense-category.module';
import { IncomeSourceModule } from './income-source/income-source.module';
import { ExpensesModule } from './expenses/expenses.module';
import { IncomesModule } from './incomes/incomes.module';
import { GoalsModule } from './goals/goals.module';
import { GoalContributionModule } from './goal-contribution/goal-contribution.module';
import { StatisticsModule } from './statistics/statistics.module';
import { ReportsModule } from './reports/reports.module';
import { WishlistTypeModule } from './wishlist-type/wishlist-type.module';
import { WishlistSagaModule } from './wishlist-saga/wishlist-saga.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { AuditModule } from './common/audit/audit.module';
import { CsrfGuard } from './auth/guards/csrf.guard';
import { DietWeightModule } from './diet-weight/diet-weight.module';
import { DietCircumferenceModule } from './diet-circumference/diet-circumference.module';
import { DietBmrModule } from './diet-bmr/diet-bmr.module';
import { DietMacroModule } from './diet-macro/diet-macro.module';
import { DietWaterModule } from './diet-water/diet-water.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: '.env',
    }),
    ThrottlerModule.forRoot([
      {
        ttl: 60000,
        limit: 100,
      },
    ]),
    AuditModule,
    DatabaseModule,
    AuthModule,
    UsersModule,
    ExpenseCategoryModule,
    IncomeSourceModule,
    ExpensesModule,
    IncomesModule,
    GoalsModule,
    GoalContributionModule,
    StatisticsModule,
    ReportsModule,
    WishlistTypeModule,
    WishlistSagaModule,
    WishlistModule,
    DietWeightModule,
    DietCircumferenceModule,
    DietBmrModule,
    DietMacroModule,
    DietWaterModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
    {
      provide: APP_GUARD,
      useClass: CsrfGuard,
    },
  ],
})
export class AppModule {}
