-- trigram extension for fuzzy company name search:
CREATE EXTENSION IF NOT EXISTS pg_trgm;

-- CreateTable
CREATE TABLE "Sponsor" (
    "id" TEXT NOT NULL,
    "organisationName" TEXT NOT NULL,
    "normalisedName" TEXT NOT NULL,
    "townCity" TEXT,
    "county" TEXT,
    "typeRating" TEXT,
    "route" TEXT,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Sponsor_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Occupation" (
    "socCode" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "relatedTitles" TEXT[],
    "eligible" BOOLEAN NOT NULL,
    "goingRate" INTEGER NOT NULL,
    "newEntrantRate" INTEGER,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "sourceUrl" TEXT NOT NULL,

    CONSTRAINT "Occupation_pkey" PRIMARY KEY ("socCode")
);

-- CreateTable
CREATE TABLE "Threshold" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "amount" INTEGER NOT NULL,
    "effectiveFrom" TIMESTAMP(3) NOT NULL,
    "sourceUrl" TEXT NOT NULL,

    CONSTRAINT "Threshold_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Import" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "rowsImported" INTEGER NOT NULL,
    "importedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Import_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "Sponsor_normalisedName_idx" ON "Sponsor"("normalisedName");

-- CreateIndex
CREATE INDEX "Threshold_name_effectiveFrom_idx" ON "Threshold"("name", "effectiveFrom");

-- trigram index so similarity searches on sponsor names stay fast:
CREATE INDEX "Sponsor_normalisedName_trgm_idx" ON "Sponsor" USING GIN ("normalisedName" gin_trgm_ops);
