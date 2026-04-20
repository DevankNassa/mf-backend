-- CreateTable
CREATE TABLE "Scheme" (
    "id" SERIAL NOT NULL,
    "schemeCode" INTEGER NOT NULL,
    "name" TEXT NOT NULL,

    CONSTRAINT "Scheme_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "NavHistory" (
    "id" SERIAL NOT NULL,
    "schemeCode" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "nav" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "NavHistory_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "LatestNav" (
    "schemeCode" INTEGER NOT NULL,
    "date" TIMESTAMP(3) NOT NULL,
    "nav" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "LatestNav_pkey" PRIMARY KEY ("schemeCode")
);

-- CreateIndex
CREATE UNIQUE INDEX "Scheme_schemeCode_key" ON "Scheme"("schemeCode");

-- CreateIndex
CREATE UNIQUE INDEX "NavHistory_schemeCode_date_key" ON "NavHistory"("schemeCode", "date");

-- AddForeignKey
ALTER TABLE "NavHistory" ADD CONSTRAINT "NavHistory_schemeCode_fkey" FOREIGN KEY ("schemeCode") REFERENCES "Scheme"("schemeCode") ON DELETE RESTRICT ON UPDATE CASCADE;
