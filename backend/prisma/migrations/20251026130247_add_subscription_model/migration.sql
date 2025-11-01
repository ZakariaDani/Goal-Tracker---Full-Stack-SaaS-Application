-- CreateEnum
CREATE TYPE "deposit_schema"."PlanType" AS ENUM ('FREE', 'PRO');

-- CreateEnum
CREATE TYPE "deposit_schema"."BillingCycle" AS ENUM ('MONTHLY', 'YEARLY');

-- CreateEnum
CREATE TYPE "deposit_schema"."SubscriptionStatus" AS ENUM ('ACTIVE', 'EXPIRED', 'CANCELLED', 'TRIAL');

-- CreateTable
CREATE TABLE "deposit_schema"."subscriptions" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "planType" "deposit_schema"."PlanType" NOT NULL DEFAULT 'FREE',
    "billingCycle" "deposit_schema"."BillingCycle",
    "status" "deposit_schema"."SubscriptionStatus" NOT NULL DEFAULT 'ACTIVE',
    "startDate" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endDate" TIMESTAMP(3),
    "cancelledAt" TIMESTAMP(3),
    "price" DOUBLE PRECISION,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "subscriptions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "subscriptions_userId_idx" ON "deposit_schema"."subscriptions"("userId");

-- CreateIndex
CREATE INDEX "subscriptions_status_idx" ON "deposit_schema"."subscriptions"("status");

-- AddForeignKey
ALTER TABLE "deposit_schema"."subscriptions" ADD CONSTRAINT "subscriptions_userId_fkey" FOREIGN KEY ("userId") REFERENCES "deposit_schema"."users"("id") ON DELETE CASCADE ON UPDATE CASCADE;
